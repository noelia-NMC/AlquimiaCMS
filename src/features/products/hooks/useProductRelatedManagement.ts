import { useState } from "react"
import type {
    ProductRelatedRequest,
    ProductRelatedResponse,
    ProductRelatedSummaryResponse,
} from "../types/product.types"
import {
    createProductRelatedProduct,
    deleteProductRelatedProduct,
    getProductRelatedProduct,
    getProductRelatedProducts,
    normalizeProductRelatedRequest,
    updateProductRelatedProduct,
} from "../services/productRelatedService"

interface UseProductRelatedManagementParams {
    onRefreshProduct?: () => Promise<void> | void
    onNotice: (type: "success" | "error", message: string) => void
    getErrorMessage: (error: unknown) => string
}

function createEmptyRelatedDraft(displayOrder = 0): ProductRelatedRequest {
    return {
        relatedProductId: "",
        relationType: "RELATED",
        displayOrder,
        isActive: true,
    }
}

function getNextDisplayOrder(items: ProductRelatedSummaryResponse[]) {
    if (items.length === 0) {
        return 0
    }

    return Math.max(...items.map((item) => item.displayOrder)) + 1
}

export function useProductRelatedManagement({
    onRefreshProduct,
    onNotice,
    getErrorMessage,
}: UseProductRelatedManagementParams) {
    const [relatedProducts, setRelatedProducts] = useState<
        ProductRelatedSummaryResponse[]
    >([])
    const [relatedDraft, setRelatedDraft] = useState<ProductRelatedRequest>(() =>
        createEmptyRelatedDraft(),
    )
    const [editingRelatedId, setEditingRelatedId] = useState<string | null>(null)
    const [isLoadingRelatedProducts, setIsLoadingRelatedProducts] = useState(false)
    const [isLoadingRelatedDetail, setIsLoadingRelatedDetail] = useState(false)
    const [isSavingRelatedProduct, setIsSavingRelatedProduct] = useState(false)
    const [deletingRelatedId, setDeletingRelatedId] = useState<string | null>(null)

    function resetRelatedForm(displayOrder = getNextDisplayOrder(relatedProducts)) {
        setRelatedDraft(createEmptyRelatedDraft(displayOrder))
        setEditingRelatedId(null)
    }

    async function loadRelatedProducts(productId: string) {
        setIsLoadingRelatedProducts(true)

        try {
            const response = await getProductRelatedProducts(productId)
            setRelatedProducts(response)
            return response
        } catch (error) {
            setRelatedProducts([])
            onNotice("error", getErrorMessage(error))
            return []
        } finally {
            setIsLoadingRelatedProducts(false)
        }
    }

    function clearRelatedProducts() {
        setRelatedProducts([])
        setIsLoadingRelatedProducts(false)
        setIsLoadingRelatedDetail(false)
        setIsSavingRelatedProduct(false)
        setDeletingRelatedId(null)
        setRelatedDraft(createEmptyRelatedDraft())
        setEditingRelatedId(null)
    }

    function handleRelatedChange<K extends keyof ProductRelatedRequest>(
        field: K,
        value: ProductRelatedRequest[K],
    ) {
        setRelatedDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    async function handleEditRelatedProduct(
        productId: string | null,
        relatedProduct: ProductRelatedSummaryResponse | ProductRelatedResponse,
    ) {
        if (!productId || isLoadingRelatedDetail) {
            return false
        }

        setIsLoadingRelatedDetail(true)

        try {
            const detail = await getProductRelatedProduct(productId, relatedProduct.id)

            setEditingRelatedId(detail.id)
            setRelatedDraft({
                relatedProductId: detail.relatedProductId,
                relationType: detail.relationType,
                displayOrder: detail.displayOrder,
                isActive: detail.isActive,
            })
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsLoadingRelatedDetail(false)
        }
    }

    function validateRelatedProduct(productId: string) {
        const draft = normalizeProductRelatedRequest(relatedDraft)

        if (!draft.relatedProductId) {
            return "Selecciona el producto que deseas relacionar."
        }

        if (draft.relatedProductId === productId) {
            return "Un producto no puede relacionarse consigo mismo."
        }

        if (
            !Number.isInteger(relatedDraft.displayOrder) ||
            Number(relatedDraft.displayOrder) < 0
        ) {
            return "El orden de aparición debe ser un número entero mayor o igual a 0."
        }

        const isDuplicated = relatedProducts.some(
            (item) =>
                item.id !== editingRelatedId &&
                item.relatedProductId === draft.relatedProductId,
        )

        if (isDuplicated) {
            return "Este producto ya está agregado como una relación."
        }

        return ""
    }

    async function handleSaveRelatedProduct(productId: string | null) {
        if (!productId || isSavingRelatedProduct) {
            return false
        }

        const validationMessage = validateRelatedProduct(productId)

        if (validationMessage) {
            onNotice("error", validationMessage)
            return false
        }

        setIsSavingRelatedProduct(true)

        try {
            if (editingRelatedId) {
                await updateProductRelatedProduct(
                    productId,
                    editingRelatedId,
                    relatedDraft,
                )
            } else {
                await createProductRelatedProduct(productId, relatedDraft)
            }

            const refreshedItems = await loadRelatedProducts(productId)
            resetRelatedForm(getNextDisplayOrder(refreshedItems))

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice(
                "success",
                editingRelatedId
                    ? "Producto relacionado actualizado correctamente."
                    : "Producto relacionado agregado correctamente.",
            )
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsSavingRelatedProduct(false)
        }
    }

    async function handleDeleteRelatedProduct(
        productId: string | null,
        relatedId: string,
    ) {
        if (!productId || deletingRelatedId) {
            return false
        }

        setDeletingRelatedId(relatedId)

        try {
            await deleteProductRelatedProduct(productId, relatedId)

            const refreshedItems = await loadRelatedProducts(productId)

            if (editingRelatedId === relatedId) {
                resetRelatedForm(getNextDisplayOrder(refreshedItems))
            } else if (!editingRelatedId) {
                setRelatedDraft(
                    createEmptyRelatedDraft(getNextDisplayOrder(refreshedItems)),
                )
            }

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice("success", "Producto relacionado eliminado correctamente.")
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setDeletingRelatedId(null)
        }
    }

    return {
        relatedProducts,
        relatedDraft,
        editingRelatedId,
        isLoadingRelatedProducts,
        isLoadingRelatedDetail,
        isSavingRelatedProduct,
        deletingRelatedId,
        setRelatedProducts,
        setRelatedDraft,
        loadRelatedProducts,
        clearRelatedProducts,
        resetRelatedForm,
        handleRelatedChange,
        handleEditRelatedProduct,
        handleSaveRelatedProduct,
        handleDeleteRelatedProduct,
    }
}
