import { useState } from "react"
import {
    createProductRelatedProduct,
    deleteProductRelatedProduct,
    getProductRelatedProducts,
    type ProductRelatedRecord,
    updateProductRelatedProduct,
} from "../services/productRelatedService"

type ProductRelationType = "RELATED" | "UPSELL" | "CROSS_SELL"

interface UseProductRelatedManagementParams {
    onNotice: (type: "success" | "error", message: string) => void
    getErrorMessage: (error: unknown) => string
}

export function useProductRelatedManagement({
    onNotice,
    getErrorMessage,
}: UseProductRelatedManagementParams) {
    const [relatedProducts, setRelatedProducts] = useState<ProductRelatedRecord[]>([])
    const [relatedProductId, setRelatedProductId] = useState("")
    const [relationType, setRelationType] = useState<ProductRelationType>("RELATED")
    const [editingRelatedId, setEditingRelatedId] = useState<string | null>(null)

    function resetRelatedForm() {
        setRelatedProductId("")
        setRelationType("RELATED")
        setEditingRelatedId(null)
    }

    async function loadRelatedProducts(productId: string) {
        try {
            const response = await getProductRelatedProducts(productId)
            setRelatedProducts(response)
        } catch {
            setRelatedProducts([])
        }
    }

    function clearRelatedProducts() {
        setRelatedProducts([])
        resetRelatedForm()
    }

    function handleEditRelatedProduct(relatedProduct: ProductRelatedRecord) {
        setEditingRelatedId(relatedProduct.id)
        setRelatedProductId(relatedProduct.relatedProductId)
        setRelationType(relatedProduct.relationType)
    }

    async function handleCreateRelatedProduct(productId: string | null) {
        if (!productId || !relatedProductId) {
            return
        }

        try {
            if (editingRelatedId) {
                const currentRelated = relatedProducts.find(
                    (relatedProduct) => relatedProduct.id === editingRelatedId,
                )

                await updateProductRelatedProduct(productId, editingRelatedId, {
                    relatedProductId,
                    relationType,
                    displayOrder: currentRelated?.displayOrder ?? 0,
                    isActive: currentRelated?.isActive ?? true,
                })

                resetRelatedForm()
                await loadRelatedProducts(productId)
                onNotice("success", "Producto recomendado actualizado correctamente.")
                return
            }

            await createProductRelatedProduct(productId, {
                relatedProductId,
                relationType,
                displayOrder: relatedProducts.length,
                isActive: true,
            })

            resetRelatedForm()
            await loadRelatedProducts(productId)
            onNotice("success", "Producto recomendado agregado correctamente.")
        } catch (error) {
            onNotice("error", getErrorMessage(error))
        }
    }

    async function handleDeleteRelatedProduct(productId: string | null, relatedId: string) {
        if (!productId) {
            return
        }

        try {
            await deleteProductRelatedProduct(productId, relatedId)
            await loadRelatedProducts(productId)

            if (editingRelatedId === relatedId) {
                resetRelatedForm()
            }

            onNotice("success", "Producto recomendado eliminado correctamente.")
        } catch (error) {
            onNotice("error", getErrorMessage(error))
        }
    }

    return {
        relatedProducts,
        relatedProductId,
        relationType,
        editingRelatedId,
        setRelatedProducts,
        setRelatedProductId,
        setRelationType,
        resetRelatedForm,
        loadRelatedProducts,
        clearRelatedProducts,
        handleEditRelatedProduct,
        handleCreateRelatedProduct,
        handleDeleteRelatedProduct,
    }
}