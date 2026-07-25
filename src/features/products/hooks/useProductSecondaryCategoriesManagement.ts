import { useState } from "react"
import type {
    ProductCategoryAssignmentRequest,
    ProductCategoryAssignmentResponse,
} from "../types/product.types"
import {
    createProductSecondaryCategory,
    deleteProductSecondaryCategory,
    getProductSecondaryCategories,
    normalizeProductCategoryAssignmentRequest,
    updateProductSecondaryCategory,
} from "../services/productSecondaryCategoryService"

interface UseProductSecondaryCategoriesManagementParams {
    onRefreshProduct?: () => Promise<void> | void
    onNotice: (type: "success" | "error", message: string) => void
    getErrorMessage: (error: unknown) => string
}

function createEmptyCategoryDraft(
    displayOrder = 0,
): ProductCategoryAssignmentRequest {
    return {
        categoryId: "",
        displayOrder,
    }
}

function getNextDisplayOrder(items: ProductCategoryAssignmentResponse[]) {
    if (items.length === 0) {
        return 0
    }

    return Math.max(...items.map((item) => item.displayOrder)) + 1
}

export function useProductSecondaryCategoriesManagement({
    onRefreshProduct,
    onNotice,
    getErrorMessage,
}: UseProductSecondaryCategoriesManagementParams) {
    const [secondaryCategories, setSecondaryCategories] = useState<
        ProductCategoryAssignmentResponse[]
    >([])
    const [secondaryCategoryDraft, setSecondaryCategoryDraft] =
        useState<ProductCategoryAssignmentRequest>(() =>
            createEmptyCategoryDraft(),
        )
    const [editingSecondaryCategoryId, setEditingSecondaryCategoryId] = useState<
        string | null
    >(null)
    const [isLoadingSecondaryCategories, setIsLoadingSecondaryCategories] =
        useState(false)
    const [isSavingSecondaryCategory, setIsSavingSecondaryCategory] =
        useState(false)
    const [deletingSecondaryCategoryId, setDeletingSecondaryCategoryId] =
        useState<string | null>(null)

    function resetSecondaryCategoryForm(
        displayOrder = getNextDisplayOrder(secondaryCategories),
    ) {
        setSecondaryCategoryDraft(createEmptyCategoryDraft(displayOrder))
        setEditingSecondaryCategoryId(null)
    }

    async function loadSecondaryCategories(productId: string) {
        setIsLoadingSecondaryCategories(true)

        try {
            const response = await getProductSecondaryCategories(productId)
            setSecondaryCategories(response)
            return response
        } catch (error) {
            setSecondaryCategories([])
            onNotice("error", getErrorMessage(error))
            return []
        } finally {
            setIsLoadingSecondaryCategories(false)
        }
    }

    function clearSecondaryCategories() {
        setSecondaryCategories([])
        setIsLoadingSecondaryCategories(false)
        setIsSavingSecondaryCategory(false)
        setDeletingSecondaryCategoryId(null)
        setSecondaryCategoryDraft(createEmptyCategoryDraft())
        setEditingSecondaryCategoryId(null)
    }

    function handleSecondaryCategoryChange<
        K extends keyof ProductCategoryAssignmentRequest,
    >(field: K, value: ProductCategoryAssignmentRequest[K]) {
        setSecondaryCategoryDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleEditSecondaryCategory(
        category: ProductCategoryAssignmentResponse,
    ) {
        if (isSavingSecondaryCategory || deletingSecondaryCategoryId) {
            return false
        }

        setEditingSecondaryCategoryId(category.categoryId)
        setSecondaryCategoryDraft({
            categoryId: category.categoryId,
            displayOrder: category.displayOrder,
        })
        return true
    }

    function validateSecondaryCategory(primaryCategoryId: string | null) {
        const draft = normalizeProductCategoryAssignmentRequest(
            secondaryCategoryDraft,
        )

        if (!draft.categoryId) {
            return "Selecciona una categoría secundaria."
        }

        if (draft.categoryId === primaryCategoryId) {
            return "La categoría principal no puede agregarse también como secundaria."
        }

        if (
            !Number.isInteger(secondaryCategoryDraft.displayOrder) ||
            Number(secondaryCategoryDraft.displayOrder) < 0
        ) {
            return "El orden de aparición debe ser un número entero mayor o igual a 0."
        }

        const isDuplicated = secondaryCategories.some(
            (category) =>
                category.categoryId !== editingSecondaryCategoryId &&
                category.categoryId === draft.categoryId,
        )

        if (isDuplicated) {
            return "Esta categoría ya está agregada como secundaria."
        }

        return ""
    }

    async function handleSaveSecondaryCategory(
        productId: string | null,
        primaryCategoryId: string | null,
    ) {
        if (!productId || isSavingSecondaryCategory) {
            return false
        }

        const validationMessage = validateSecondaryCategory(primaryCategoryId)

        if (validationMessage) {
            onNotice("error", validationMessage)
            return false
        }

        setIsSavingSecondaryCategory(true)

        try {
            if (editingSecondaryCategoryId) {
                await updateProductSecondaryCategory(
                    productId,
                    editingSecondaryCategoryId,
                    secondaryCategoryDraft,
                )
            } else {
                await createProductSecondaryCategory(
                    productId,
                    secondaryCategoryDraft,
                )
            }

            const refreshedItems = await loadSecondaryCategories(productId)
            resetSecondaryCategoryForm(getNextDisplayOrder(refreshedItems))

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice(
                "success",
                editingSecondaryCategoryId
                    ? "Categoría secundaria actualizada correctamente."
                    : "Categoría secundaria agregada correctamente.",
            )
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsSavingSecondaryCategory(false)
        }
    }

    async function handleDeleteSecondaryCategory(
        productId: string | null,
        categoryId: string,
    ) {
        if (!productId || deletingSecondaryCategoryId) {
            return false
        }

        setDeletingSecondaryCategoryId(categoryId)

        try {
            await deleteProductSecondaryCategory(productId, categoryId)

            const refreshedItems = await loadSecondaryCategories(productId)

            if (editingSecondaryCategoryId === categoryId) {
                resetSecondaryCategoryForm(getNextDisplayOrder(refreshedItems))
            } else if (!editingSecondaryCategoryId) {
                setSecondaryCategoryDraft(
                    createEmptyCategoryDraft(
                        getNextDisplayOrder(refreshedItems),
                    ),
                )
            }

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice("success", "Categoría secundaria eliminada correctamente.")
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setDeletingSecondaryCategoryId(null)
        }
    }

    return {
        secondaryCategories,
        secondaryCategoryDraft,
        editingSecondaryCategoryId,
        isLoadingSecondaryCategories,
        isSavingSecondaryCategory,
        deletingSecondaryCategoryId,
        setSecondaryCategories,
        setSecondaryCategoryDraft,
        loadSecondaryCategories,
        clearSecondaryCategories,
        resetSecondaryCategoryForm,
        handleSecondaryCategoryChange,
        handleEditSecondaryCategory,
        handleSaveSecondaryCategory,
        handleDeleteSecondaryCategory,
    }
}
