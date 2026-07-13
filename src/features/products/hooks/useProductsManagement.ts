import { useEffect, useMemo, useState } from "react"
import {
    archiveProduct,
    createProduct,
    deleteProduct,
    getProductById,
    getProductCategories,
    getProductProducers,
    getProducts,
    mapProductToPayload,
    publishProduct,
    unpublishProduct,
    updateProduct,
    removeProductMedia,
} from "../services/productsService"
import {
    createEmptyAttributePayload,
    createProductAttribute,
    deleteProductAttribute,
    getProductAttributes,
    type ProductAttributePayload,
    type ProductAttributeRecord,
    updateProductAttribute,
} from "../services/productAttributeService"
import type { ProductOfferRecord } from "../services/productOfferService"
import {
    type ProductCategoryOption,
    type ProductLanguage,
    type ProductPayload,
    type ProductProducerOption,
    type ProductRecord,
    type ProductStatus,
} from "../types/product.types"
import {
    createEmptyProductPayload,
    createImageFromFile,
    createProductSku,
    createProductSlug,
    normalizeProductPayload,
    syncProductLanguageFields,
} from "../utils/productHelpers"
import { validateProductPayload } from "../utils/productValidation"
import { useProductOffersManagement } from "./useProductOffersManagement"
import { useProductRelatedManagement } from "./useProductRelatedManagement"
import { useProductVariantsManagement } from "./useProductVariantsManagement"

type ProductsViewMode = "list" | "detail"
type ProductNoticeType = "success" | "error"

export interface ProductNotice {
    type: ProductNoticeType
    message: string
}

function getErrorMessage(error: unknown) {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = error.response as {
            data?: {
                message?: string
            }
            status?: number
        }

        if (response.data?.message) {
            return response.data.message
        }

        if (response.status === 401) {
            return "Tu sesión venció o no estás autenticada."
        }

        if (response.status === 403) {
            return "No tienes permisos para administrar productos."
        }

        if (response.status === 409) {
            return "Ya existe un registro con esos datos."
        }
    }

    if (error instanceof Error) {
        return error.message
    }

    return "Ocurrió un error inesperado."
}

export function useProductsManagement() {
    const [products, setProducts] = useState<ProductRecord[]>([])
    const [categories, setCategories] = useState<ProductCategoryOption[]>([])
    const [producers, setProducers] = useState<ProductProducerOption[]>([])
    const [attributes, setAttributes] = useState<ProductAttributeRecord[]>([])

    const [attributeDraft, setAttributeDraft] = useState<ProductAttributePayload>(() =>
        createEmptyAttributePayload(),
    )
    const [editingAttributeId, setEditingAttributeId] = useState<string | null>(null)
    const [mediaIdsToRemove, setMediaIdsToRemove] = useState<string[]>([])
    const [query, setQuery] = useState("")
    const [language, setLanguage] = useState<ProductLanguage>("es")
    const [viewMode, setViewMode] = useState<ProductsViewMode>("list")
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
    const [draft, setDraft] = useState<ProductPayload>(() => createEmptyProductPayload())
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [formError, setFormError] = useState("")
    const [formSuccess, setFormSuccess] = useState("")
    const [notice, setNotice] = useState<ProductNotice | null>(null)

    function showNotice(type: ProductNoticeType, message: string) {
        setNotice({ type, message })

        if (type === "success") {
            setFormError("")
            setFormSuccess(message)
        } else {
            setFormSuccess("")
            setFormError(message)
        }
    }

    async function loadProducts() {
        setIsLoading(true)

        try {
            const response = await getProducts()
            setProducts(response)
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsLoading(false)
        }
    }

    const variantsManagement = useProductVariantsManagement({
        productSku: draft.sku,
        onRefreshProducts: loadProducts,
        onNotice: showNotice,
        getErrorMessage,
    })

    const offersManagement = useProductOffersManagement({
        onNotice: showNotice,
        getErrorMessage,
    })

    const relatedManagement = useProductRelatedManagement({
        onNotice: showNotice,
        getErrorMessage,
    })

    async function loadOptions() {
        try {
            const [categoriesResponse, producersResponse] = await Promise.all([
                getProductCategories(),
                getProductProducers(),
            ])

            setCategories(categoriesResponse)
            setProducers(producersResponse)
        } catch {
            setCategories([])
            setProducers([])
        }
    }

    function clearMessages() {
        setFormError("")
        setFormSuccess("")
    }

    function setSuccessMessage(message: string) {
        showNotice("success", message)
    }

    async function loadAttributes(productId: string) {
        try {
            const response = await getProductAttributes(productId)
            setAttributes(response)
        } catch {
            setAttributes([])
        }
    }

    useEffect(() => {
        void loadProducts()
        void loadOptions()
    }, [])

    const filteredProducts = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return products
        }

        return products.filter((product) => {
            return (
                product.name.es.toLowerCase().includes(cleanQuery) ||
                product.name.en.toLowerCase().includes(cleanQuery) ||
                product.category.toLowerCase().includes(cleanQuery) ||
                product.producer.toLowerCase().includes(cleanQuery) ||
                product.status.toLowerCase().includes(cleanQuery) ||
                product.sku.toLowerCase().includes(cleanQuery)
            )
        })
    }, [products, query])

    const availableRelatedProducts = useMemo(() => {
        return products.filter((product) => product.id !== selectedProductId)
    }, [products, selectedProductId])

    function closeMenus() {
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
    }

    function resetAttributeForm() {
        setAttributeDraft(createEmptyAttributePayload())
        setEditingAttributeId(null)
    }

    function resetProductWorkspace() {
        setSelectedProductId(null)
        relatedManagement.clearRelatedProducts()
        variantsManagement.clearVariants()
        offersManagement.clearOffers()
        setAttributes([])
        resetAttributeForm()
        setIsCreating(false)
        closeMenus()
        setDraft(createEmptyProductPayload())
        setMediaIdsToRemove([])
    }

    function handleCreate() {
        resetProductWorkspace()
        setIsCreating(true)
        setFormError("")
        setFormSuccess("")
        setNotice(null)
        setViewMode("detail")
    }

    async function handleSelect(product: ProductRecord) {
        setIsLoading(true)
        setFormError("")
        setFormSuccess("")
        closeMenus()

        try {
            const detail = await getProductById(product.id)
            setDraft(mapProductToPayload(detail))
            setSelectedProductId(detail.id)
            setIsCreating(false)
            setViewMode("detail")
            relatedManagement.resetRelatedForm()
            variantsManagement.resetVariantForm()
            offersManagement.resetOfferForm()
            resetAttributeForm()

            await Promise.all([
                relatedManagement.loadRelatedProducts(detail.id),
                variantsManagement.loadVariants(detail.id),
                loadAttributes(detail.id),
                offersManagement.loadOffers(detail.id),
            ])
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsLoading(false)
        }
    }

    function handleBack() {
        setViewMode("list")
        resetProductWorkspace()
        setFormError("")
        setFormSuccess("")
    }

    function handleDraftChange(
        field: keyof ProductPayload,
        value: ProductPayload[keyof ProductPayload],
    ) {
        setFormError("")
        setFormSuccess("")

        setDraft((currentDraft) => {
            if (field === "primaryCategoryId") {
                const selectedCategory = categories.find((category) => category.id === value)

                return {
                    ...currentDraft,
                    primaryCategoryId: String(value),
                    category: selectedCategory?.name || "",
                }
            }

            if (field === "producerId") {
                const selectedProducer = producers.find((producer) => producer.id === value)

                return {
                    ...currentDraft,
                    producerId: String(value),
                    producer: selectedProducer?.name || "",
                }
            }

            return {
                ...currentDraft,
                [field]: value,
            }
        })
    }

    function handleLocalizedChange(
        field: "name" | "slug" | "shortDescription" | "description" | "content",
        value: string,
    ) {
        setFormError("")
        setFormSuccess("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: {
                ...currentDraft[field],
                [language]: field === "slug" ? createProductSlug(value) : value,
            },
        }))
    }

    function handleNameChange(value: string) {
        setFormError("")
        setFormSuccess("")

        setDraft((currentDraft) => {
            const nextSlug = createProductSlug(value)
            const shouldGenerateSku = !currentDraft.sku.trim() || isCreating

            return {
                ...currentDraft,
                name: {
                    ...currentDraft.name,
                    [language]: value,
                },
                slug: {
                    ...currentDraft.slug,
                    [language]: nextSlug,
                },
                sku: shouldGenerateSku ? createProductSku(value) : currentDraft.sku,
            }
        })
    }

    function handleLanguageSelect(selectedLanguage: ProductLanguage) {
        setDraft((currentDraft) => syncProductLanguageFields(currentDraft, selectedLanguage))
        setLanguage(selectedLanguage)
        closeMenus()
    }

    function handleMainImageChange(file: File | null) {
        setDraft((currentDraft) => {
            if (currentDraft.mainImage?.id) {
                setMediaIdsToRemove((currentValue) => [
                    ...new Set([...currentValue, currentDraft.mainImage?.id as string]),
                ])
            }

            return {
                ...currentDraft,
                mainImage: file ? createImageFromFile(file) : null,
            }
        })
    }

    function handleHoverImageChange(file: File | null) {
        setDraft((currentDraft) => {
            if (currentDraft.hoverImage?.id) {
                setMediaIdsToRemove((currentValue) => [
                    ...new Set([...currentValue, currentDraft.hoverImage?.id as string]),
                ])
            }

            return {
                ...currentDraft,
                hoverImage: file ? createImageFromFile(file) : null,
            }
        })
    }

    function handleAttributeChange(
        field: keyof ProductAttributePayload,
        value: ProductAttributePayload[keyof ProductAttributePayload],
    ) {
        setFormError("")
        setAttributeDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleEditAttribute(attribute: ProductAttributeRecord) {
        setEditingAttributeId(attribute.id)
        setAttributeDraft({
            code: attribute.code,
            label: attribute.label,
            groupCode: attribute.groupCode,
            inputType: attribute.inputType,
            valueText: attribute.inputType === "TEXT" ? attribute.value : "",
            valueNumber: attribute.inputType === "NUMBER" ? Number(attribute.value) : null,
            valueBoolean: attribute.inputType === "BOOLEAN" ? attribute.value === "true" : false,
            valueDate: attribute.inputType === "DATE" ? attribute.value : "",
            valueJson: attribute.inputType === "JSON" ? attribute.value : "",
            unit: attribute.unit,
            isVisible: attribute.isVisible,
            isFilterable: attribute.isFilterable,
            displayOrder: attribute.displayOrder,
        })
    }

    async function handleSave() {
        const currentDraft = {
            ...draft,
            sku: draft.sku.trim() || createProductSku(draft.name.es || draft.name.en),
        }

        const validation = validateProductPayload(currentDraft)

        if (validation) {
            if (validation.language) {
                setLanguage(validation.language)
            }

            showNotice("error", validation.message)
            return
        }

        setIsSaving(true)
        setFormError("")
        setFormSuccess("")
        closeMenus()

        try {
            const payload = normalizeProductPayload(currentDraft)

            if (isCreating) {
                await createProduct(payload)
                await loadProducts()
                resetProductWorkspace()
                setViewMode("list")
                showNotice("success", "Producto guardado correctamente.")
                return
            }

            if (selectedProductId) {
                await Promise.all(
                    mediaIdsToRemove.map((mediaId) =>
                        removeProductMedia(selectedProductId, mediaId),
                    ),
                )

                await updateProduct(selectedProductId, payload)
                await loadProducts()
                setMediaIdsToRemove([])
                resetProductWorkspace()
                setViewMode("list")
                showNotice("success", "Producto modificado correctamente.")
            }
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete() {
        if (!selectedProductId) {
            return
        }

        setIsSaving(true)
        setFormError("")
        setFormSuccess("")
        closeMenus()

        try {
            await deleteProduct(selectedProductId)
            await loadProducts()
            resetProductWorkspace()
            setViewMode("list")
            showNotice("success", "Producto eliminado correctamente.")
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteFromList(product: ProductRecord) {
        setIsSaving(true)
        setFormError("")
        setFormSuccess("")
        closeMenus()

        try {
            await deleteProduct(product.id)
            await loadProducts()
            resetProductWorkspace()
            setViewMode("list")
            showNotice("success", "Producto eliminado correctamente.")
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSetStatus(status: ProductStatus) {
        closeMenus()

        if (isCreating || !selectedProductId) {
            setDraft((currentDraft) => ({
                ...currentDraft,
                status,
            }))

            showNotice(
                "success",
                status === "published"
                    ? "Producto marcado para publicar."
                    : status === "archived"
                        ? "Producto marcado para archivar."
                        : "Producto marcado como borrador.",
            )

            return
        }

        setIsSaving(true)
        setFormError("")
        setFormSuccess("")

        try {
            const updatedProduct =
                status === "published"
                    ? await publishProduct(selectedProductId)
                    : status === "archived"
                        ? await archiveProduct(selectedProductId)
                        : await unpublishProduct(selectedProductId)

            await loadProducts()
            setDraft(mapProductToPayload(updatedProduct))
            showNotice(
                "success",
                status === "published"
                    ? "Producto publicado correctamente."
                    : status === "archived"
                        ? "Producto archivado correctamente."
                        : "Producto despublicado correctamente.",
            )
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleCreateRelatedProduct() {
        setIsSaving(true)
        setFormError("")

        try {
            await relatedManagement.handleCreateRelatedProduct(selectedProductId)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteRelatedProduct(relatedId: string) {
        setIsSaving(true)
        setFormError("")

        try {
            await relatedManagement.handleDeleteRelatedProduct(selectedProductId, relatedId)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSaveVariant() {
        setIsSaving(true)
        setFormError("")

        try {
            await variantsManagement.handleSaveVariant(selectedProductId)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteVariant(variantId: string) {
        setIsSaving(true)
        setFormError("")

        try {
            await variantsManagement.handleDeleteVariant(selectedProductId, variantId)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleEditOffer(offer: ProductOfferRecord) {
        setIsSaving(true)
        setFormError("")

        try {
            await offersManagement.handleEditOffer(selectedProductId, offer)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSaveOffer() {
        setIsSaving(true)
        setFormError("")

        try {
            await offersManagement.handleSaveOffer(selectedProductId)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteOffer(offerId: string) {
        setIsSaving(true)
        setFormError("")

        try {
            await offersManagement.handleDeleteOffer(selectedProductId, offerId)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSaveAttribute() {
        if (!selectedProductId) {
            return
        }

        if (!attributeDraft.code.trim()) {
            showNotice("error", "El código del atributo es obligatorio.")
            return
        }

        if (!attributeDraft.label.trim()) {
            showNotice("error", "La etiqueta del atributo es obligatoria.")
            return
        }

        setIsSaving(true)
        clearMessages()

        try {
            if (editingAttributeId) {
                await updateProductAttribute(
                    selectedProductId,
                    editingAttributeId,
                    attributeDraft,
                )

                setSuccessMessage("Atributo actualizado correctamente.")
            } else {
                await createProductAttribute(selectedProductId, attributeDraft)
                setSuccessMessage("Atributo agregado correctamente.")
            }

            resetAttributeForm()
            await loadAttributes(selectedProductId)
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteAttribute(attributeId: string) {
        if (!selectedProductId) {
            return
        }

        setIsSaving(true)
        setFormError("")

        try {
            await deleteProductAttribute(selectedProductId, attributeId)
            await loadAttributes(selectedProductId)
            showNotice("success", "Atributo eliminado correctamente.")
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleOpenRelatedProduct(productId: string) {
        const product = products.find((item) => item.id === productId)

        if (product) {
            await handleSelect(product)
            return
        }

        setIsLoading(true)
        setFormError("")
        setFormSuccess("")
        closeMenus()

        try {
            const detail = await getProductById(productId)

            setDraft(mapProductToPayload(detail))
            setSelectedProductId(detail.id)
            setIsCreating(false)
            setViewMode("detail")
            relatedManagement.resetRelatedForm()
            variantsManagement.resetVariantForm()
            offersManagement.resetOfferForm()
            resetAttributeForm()

            await Promise.all([
                relatedManagement.loadRelatedProducts(detail.id),
                variantsManagement.loadVariants(detail.id),
                loadAttributes(detail.id),
                offersManagement.loadOffers(detail.id),
            ])
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsLoading(false)
        }
    }

    return {
        products: filteredProducts,
        totalCount: products.length,
        categories,
        producers,
        relatedProducts: relatedManagement.relatedProducts,
        availableRelatedProducts,
        variants: variantsManagement.variants,
        variantDraft: variantsManagement.variantDraft,
        editingVariantId: variantsManagement.editingVariantId,
        attributes,
        attributeDraft,
        editingAttributeId,
        offers: offersManagement.offers,
        offerDraft: offersManagement.offerDraft,
        editingOfferId: offersManagement.editingOfferId,
        relatedProductId: relatedManagement.relatedProductId,
        relationType: relatedManagement.relationType,
        editingRelatedId: relatedManagement.editingRelatedId,
        query,
        language,
        viewMode,
        draft,
        isCreating,
        isLoading,
        isSaving,
        isActionsOpen,
        isLanguageOpen,
        formError,
        formSuccess,
        notice,
        handleCreateRelatedProduct,
        handleDeleteRelatedProduct,
        removeProductMedia,
        setQuery,
        setIsActionsOpen,
        setIsLanguageOpen,
        setNotice,
        handleEditRelatedProduct: relatedManagement.handleEditRelatedProduct,
        setRelatedProductId: relatedManagement.setRelatedProductId,
        setRelationType: relatedManagement.setRelationType,
        resetRelatedForm: relatedManagement.resetRelatedForm,
        handleCreate,
        handleSelect,
        handleBack,
        handleDraftChange,
        handleLocalizedChange,
        handleNameChange,
        handleLanguageSelect,
        handleMainImageChange,
        handleHoverImageChange,
        handleVariantChange: variantsManagement.handleVariantChange,
        handleVariantOptionChange: variantsManagement.handleVariantOptionChange,
        handleEditVariant: variantsManagement.handleEditVariant,
        handleAttributeChange,
        handleEditAttribute,
        handleOfferChange: offersManagement.handleOfferChange,
        handleEditOffer,
        handleSave,
        handleDelete,
        handleDeleteFromList,
        handleSetStatus,
        handleSaveVariant,
        handleDeleteVariant,
        handleSaveAttribute,
        handleDeleteAttribute,
        handleSaveOffer,
        handleDeleteOffer,
        handleOpenRelatedProduct,
        resetVariantForm: variantsManagement.resetVariantForm,
        resetAttributeForm,
        resetOfferForm: offersManagement.resetOfferForm,
    }
}