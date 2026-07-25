import { useState } from "react"
import type {
    JsonValue,
    ProductVariantPayload,
    ProductVariantResponse,
} from "../types/product.types"
import { createProductVariantSku } from "../utils/productHelpers"
import {
    createEmptyVariantPayload,
    createProductVariant,
    createProductVariantTranslationRequest,
    deleteProductVariant,
    getProductVariants,
    hasProductVariantTranslation,
    mapProductVariantToPayload,
    normalizeProductVariantPayload,
    updateProductVariant,
    upsertProductVariantTranslation,
} from "../services/productVariantService"

interface UseProductVariantsManagementParams {
    productSku: string
    onRefreshProducts?: () => Promise<void> | void
    onRefreshProduct?: () => Promise<void> | void
    onNotice: (type: "success" | "error", message: string) => void
    getErrorMessage: (error: unknown) => string
}

function isNonNegativeNumber(value: string) {
    if (!value.trim()) {
        return true
    }

    const numericValue = Number(value)
    return Number.isFinite(numericValue) && numericValue >= 0
}

function isNonNegativeInteger(value: string) {
    if (!value.trim()) {
        return true
    }

    const numericValue = Number(value)
    return Number.isInteger(numericValue) && numericValue >= 0
}

export function useProductVariantsManagement({
    productSku,
    onRefreshProducts,
    onRefreshProduct,
    onNotice,
    getErrorMessage,
}: UseProductVariantsManagementParams) {
    const [variants, setVariants] = useState<ProductVariantResponse[]>([])
    const [variantDraft, setVariantDraft] = useState<ProductVariantPayload>(() =>
        createEmptyVariantPayload(),
    )
    const [editingVariantId, setEditingVariantId] = useState<string | null>(null)
    const [editingVariantHadSpanishTranslation, setEditingVariantHadSpanishTranslation] =
        useState(false)
    const [isLoadingVariants, setIsLoadingVariants] = useState(false)
    const [isSavingVariant, setIsSavingVariant] = useState(false)
    const [deletingVariantId, setDeletingVariantId] = useState<string | null>(null)

    async function refreshParentData() {
        if (onRefreshProduct) {
            await onRefreshProduct()
        }

        if (onRefreshProducts) {
            await onRefreshProducts()
        }
    }

    function resetVariantForm() {
        setVariantDraft(createEmptyVariantPayload())
        setEditingVariantId(null)
        setEditingVariantHadSpanishTranslation(false)
    }

    async function loadVariants(productId: string) {
        setIsLoadingVariants(true)

        try {
            const response = await getProductVariants(productId)
            setVariants(response)
            return response
        } catch (error) {
            setVariants([])
            onNotice("error", getErrorMessage(error))
            return []
        } finally {
            setIsLoadingVariants(false)
        }
    }

    function clearVariants() {
        setVariants([])
        setIsLoadingVariants(false)
        setIsSavingVariant(false)
        setDeletingVariantId(null)
        resetVariantForm()
    }

    function handleVariantChange<K extends keyof ProductVariantPayload>(
        field: K,
        value: ProductVariantPayload[K],
    ) {
        setVariantDraft((currentDraft) => {
            const nextDraft: ProductVariantPayload = {
                ...currentDraft,
                [field]: value,
            }

            if (!editingVariantId && field !== "sku") {
                nextDraft.sku = createProductVariantSku(
                    productSku,
                    nextDraft.name.en,
                    nextDraft.optionValues,
                )
            }

            return nextDraft
        })
    }

    function handleVariantNameChange(language: "en" | "es", value: string) {
        setVariantDraft((currentDraft) => {
            const nextDraft: ProductVariantPayload = {
                ...currentDraft,
                name: {
                    ...currentDraft.name,
                    [language]: value,
                },
            }

            if (!editingVariantId && language === "en") {
                nextDraft.sku = createProductVariantSku(
                    productSku,
                    nextDraft.name.en,
                    nextDraft.optionValues,
                )
            }

            return nextDraft
        })
    }

    function handleVariantOptionChange(field: string, value: JsonValue) {
        const cleanField = field.trim()

        if (!cleanField) {
            return
        }

        setVariantDraft((currentDraft) => {
            const nextOptionValues = {
                ...currentDraft.optionValues,
                [cleanField]: value,
            }
            const nextDraft: ProductVariantPayload = {
                ...currentDraft,
                optionValues: nextOptionValues,
            }

            if (!editingVariantId) {
                nextDraft.sku = createProductVariantSku(
                    productSku,
                    nextDraft.name.en,
                    nextOptionValues,
                )
            }

            return nextDraft
        })
    }

    function handleRemoveVariantOption(field: string) {
        setVariantDraft((currentDraft) => {
            const nextOptionValues = { ...currentDraft.optionValues }
            delete nextOptionValues[field]

            const nextDraft: ProductVariantPayload = {
                ...currentDraft,
                optionValues: nextOptionValues,
            }

            if (!editingVariantId) {
                nextDraft.sku = createProductVariantSku(
                    productSku,
                    nextDraft.name.en,
                    nextOptionValues,
                )
            }

            return nextDraft
        })
    }

    function handleEditVariant(variant: ProductVariantResponse) {
        setEditingVariantId(variant.id)
        setEditingVariantHadSpanishTranslation(
            (variant.translations ?? []).some(
                (translation) => translation.languageCode.toLowerCase() === "es",
            ),
        )
        setVariantDraft(mapProductVariantToPayload(variant))
    }

    function validateVariant() {
        const draft = normalizeProductVariantPayload(variantDraft)

        if (!draft.name.en) {
            return "El nombre en inglés de la presentación es obligatorio."
        }

        if (draft.name.en.length > 200 || draft.name.es.length > 200) {
            return "El nombre de la presentación no puede superar 200 caracteres."
        }

        if (draft.sku.length > 100) {
            return "El SKU de la presentación no puede superar 100 caracteres."
        }

        if (draft.currencyCode.length !== 3) {
            return "La moneda debe tener exactamente 3 letras, por ejemplo BOB."
        }

        if (!isNonNegativeNumber(draft.regularPrice)) {
            return "El precio de venta debe ser un número mayor o igual a 0."
        }

        if (!isNonNegativeNumber(draft.compareAtPrice)) {
            return "El precio comparativo debe ser un número mayor o igual a 0."
        }

        if (!isNonNegativeInteger(draft.inventoryQuantity)) {
            return "La cantidad disponible debe ser un número entero mayor o igual a 0."
        }

        if (!isNonNegativeInteger(draft.displayOrder)) {
            return "El orden de aparición debe ser un número entero mayor o igual a 0."
        }

        return ""
    }

    async function handleSaveVariant(productId: string | null) {
        if (!productId || isSavingVariant) {
            return false
        }

        const validationMessage = validateVariant()

        if (validationMessage) {
            onNotice("error", validationMessage)
            return false
        }

        setIsSavingVariant(true)

        try {
            const savedVariant = editingVariantId
                ? await updateProductVariant(productId, editingVariantId, variantDraft)
                : await createProductVariant(productId, variantDraft)

            const shouldSaveSpanishTranslation = editingVariantId
                ? editingVariantHadSpanishTranslation ||
                  hasProductVariantTranslation(variantDraft)
                : hasProductVariantTranslation(variantDraft)

            if (shouldSaveSpanishTranslation) {
                try {
                    await upsertProductVariantTranslation(
                        productId,
                        savedVariant.id,
                        "es",
                        createProductVariantTranslationRequest(variantDraft),
                    )
                } catch (translationError) {
                    await loadVariants(productId)
                    await refreshParentData()
                    onNotice(
                        "error",
                        `La presentación se guardó, pero falló su traducción en español: ${getErrorMessage(
                            translationError,
                        )}`,
                    )
                    return false
                }
            }

            resetVariantForm()
            await loadVariants(productId)
            await refreshParentData()
            onNotice(
                "success",
                editingVariantId
                    ? "Presentación actualizada correctamente."
                    : "Presentación agregada correctamente.",
            )
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsSavingVariant(false)
        }
    }

    async function handleDeleteVariant(productId: string | null, variantId: string) {
        if (!productId || deletingVariantId) {
            return false
        }

        setDeletingVariantId(variantId)

        try {
            await deleteProductVariant(productId, variantId)

            if (editingVariantId === variantId) {
                resetVariantForm()
            }

            await loadVariants(productId)
            await refreshParentData()
            onNotice("success", "Presentación eliminada correctamente.")
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setDeletingVariantId(null)
        }
    }

    return {
        variants,
        variantDraft,
        editingVariantId,
        isLoadingVariants,
        isSavingVariant,
        deletingVariantId,
        setVariants,
        setVariantDraft,
        loadVariants,
        clearVariants,
        resetVariantForm,
        handleVariantChange,
        handleVariantNameChange,
        handleVariantOptionChange,
        handleRemoveVariantOption,
        handleEditVariant,
        handleSaveVariant,
        handleDeleteVariant,
    }
}
