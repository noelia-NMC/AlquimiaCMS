import { useState } from "react"
import {
    createEmptyVariantPayload,
    createProductVariant,
    deleteProductVariant,
    getProductVariants,
    type ProductVariantPayload,
    type ProductVariantRecord,
    updateProductVariant,
} from "../services/productVariantService"
import { createProductVariantSku } from "../utils/productHelpers"

interface UseProductVariantsManagementParams {
    productSku: string
    onRefreshProducts: () => Promise<void>
    onNotice: (type: "success" | "error", message: string) => void
    getErrorMessage: (error: unknown) => string
}

export function useProductVariantsManagement({
    productSku,
    onRefreshProducts,
    onNotice,
    getErrorMessage,
}: UseProductVariantsManagementParams) {
    const [variants, setVariants] = useState<ProductVariantRecord[]>([])
    const [variantDraft, setVariantDraft] = useState<ProductVariantPayload>(() =>
        createEmptyVariantPayload(),
    )
    const [editingVariantId, setEditingVariantId] = useState<string | null>(null)

    function resetVariantForm() {
        setVariantDraft(createEmptyVariantPayload())
        setEditingVariantId(null)
    }

    async function loadVariants(productId: string) {
        try {
            const response = await getProductVariants(productId)
            setVariants(response)
        } catch {
            setVariants([])
        }
    }

    function clearVariants() {
        setVariants([])
        resetVariantForm()
    }

    function handleVariantChange(
        field: keyof ProductVariantPayload,
        value: ProductVariantPayload[keyof ProductVariantPayload],
    ) {
        setVariantDraft((currentDraft) => {
            const nextDraft = {
                ...currentDraft,
                [field]: value,
            }

            if (!editingVariantId) {
                nextDraft.sku = createProductVariantSku(
                    productSku,
                    field === "name" ? String(value) : nextDraft.name,
                    nextDraft.optionValues.size || "",
                    nextDraft.optionValues.format || "",
                )
            }

            return nextDraft
        })
    }

    function handleVariantOptionChange(field: string, value: string) {
        setVariantDraft((currentDraft) => {
            const nextOptionValues = {
                ...currentDraft.optionValues,
                [field]: value,
            }

            const nextDraft = {
                ...currentDraft,
                optionValues: nextOptionValues,
            }

            if (!editingVariantId) {
                nextDraft.sku = createProductVariantSku(
                    productSku,
                    nextDraft.name,
                    nextOptionValues.size || "",
                    nextOptionValues.format || "",
                )
            }

            return nextDraft
        })
    }

    function handleEditVariant(variant: ProductVariantRecord) {
        setEditingVariantId(variant.id)
        setVariantDraft({
            sku: variant.sku,
            name: variant.name,
            optionValues: {
                size: variant.optionValues.size || "",
                format: variant.optionValues.format || "",
            },
            regularPrice: variant.regularPrice,
            compareAtPrice: variant.compareAtPrice,
            currencyCode: variant.currencyCode || "BOB",
            trackInventory: variant.trackInventory,
            inventoryQuantity: variant.inventoryQuantity,
            allowBackorder: variant.allowBackorder,
            isDefault: variant.isDefault,
            isActive: variant.isActive,
            displayOrder: variant.displayOrder,
        })
    }

    async function handleSaveVariant(productId: string | null) {
        if (!productId) {
            return
        }

        if (!variantDraft.sku.trim()) {
            onNotice("error", "El código de la presentación (SKU) es obligatorio.")
            return
        }

        if (!variantDraft.name.trim()) {
            onNotice("error", "El nombre de la presentación es obligatorio.")
            return
        }

        try {
            if (editingVariantId) {
                await updateProductVariant(productId, editingVariantId, variantDraft)
                onNotice("success", "Presentación modificada correctamente.")
            } else {
                await createProductVariant(productId, variantDraft)
                onNotice("success", "Presentación agregada correctamente.")
            }

            resetVariantForm()
            await loadVariants(productId)
            await onRefreshProducts()
        } catch (error) {
            onNotice("error", getErrorMessage(error))
        }
    }

    async function handleDeleteVariant(productId: string | null, variantId: string) {
        if (!productId) {
            return
        }

        try {
            await deleteProductVariant(productId, variantId)
            await loadVariants(productId)
            await onRefreshProducts()
            onNotice("success", "Presentación eliminada correctamente.")
        } catch (error) {
            onNotice("error", getErrorMessage(error))
        }
    }

    return {
        variants,
        variantDraft,
        editingVariantId,
        setVariants,
        loadVariants,
        clearVariants,
        resetVariantForm,
        handleVariantChange,
        handleVariantOptionChange,
        handleEditVariant,
        handleSaveVariant,
        handleDeleteVariant,
    }
}