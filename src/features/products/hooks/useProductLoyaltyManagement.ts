import { useState } from "react"
import type {
    ProductRewardPointsResponse,
    ProductVariantRewardPointsResponse,
} from "../types/product.types"
import {
    getProductRewardPoints,
    updateProductRewardPoints,
    updateProductVariantRewardPoints,
} from "../services/productLoyaltyService"

interface UseProductLoyaltyManagementParams {
    onRefreshProduct?: () => Promise<void> | void
    onNotice: (type: "success" | "error", message: string) => void
    getErrorMessage: (error: unknown) => string
}

const MAX_REWARD_POINTS = 2_147_483_647

function createVariantRewardPointsDrafts(
    variants: ProductVariantRewardPointsResponse[],
) {
    return Object.fromEntries(
        variants.map((variant) => [
            variant.variantId,
            variant.rewardPoints === null ? "" : String(variant.rewardPoints),
        ]),
    )
}

function validateRewardPoints(value: string, allowInheritance: boolean) {
    const cleanValue = value.trim()

    if (!cleanValue) {
        return allowInheritance
            ? ""
            : "Ingresa la cantidad de puntos que otorga el producto."
    }

    const numericValue = Number(cleanValue)

    if (!Number.isInteger(numericValue) || numericValue < 0) {
        return "Los puntos deben ser un número entero mayor o igual a 0."
    }

    if (numericValue > MAX_REWARD_POINTS) {
        return "La cantidad de puntos es demasiado alta."
    }

    return ""
}

export function useProductLoyaltyManagement({
    onRefreshProduct,
    onNotice,
    getErrorMessage,
}: UseProductLoyaltyManagementParams) {
    const [loyaltyConfiguration, setLoyaltyConfiguration] =
        useState<ProductRewardPointsResponse | null>(null)
    const [productRewardPointsDraft, setProductRewardPointsDraft] = useState("0")
    const [variantRewardPointsDrafts, setVariantRewardPointsDrafts] = useState<
        Record<string, string>
    >({})
    const [isLoadingLoyalty, setIsLoadingLoyalty] = useState(false)
    const [isSavingProductRewardPoints, setIsSavingProductRewardPoints] =
        useState(false)
    const [savingVariantRewardPointsId, setSavingVariantRewardPointsId] =
        useState<string | null>(null)

    function applyLoyaltyConfiguration(response: ProductRewardPointsResponse) {
        setLoyaltyConfiguration(response)
        setProductRewardPointsDraft(String(response.rewardPoints ?? 0))
        setVariantRewardPointsDrafts(
            createVariantRewardPointsDrafts(response.variants ?? []),
        )
    }

    async function loadProductLoyalty(productId: string) {
        setIsLoadingLoyalty(true)

        try {
            const response = await getProductRewardPoints(productId)
            applyLoyaltyConfiguration(response)
            return response
        } catch (error) {
            setLoyaltyConfiguration(null)
            setProductRewardPointsDraft("0")
            setVariantRewardPointsDrafts({})
            onNotice("error", getErrorMessage(error))
            return null
        } finally {
            setIsLoadingLoyalty(false)
        }
    }

    function clearProductLoyalty() {
        setLoyaltyConfiguration(null)
        setProductRewardPointsDraft("0")
        setVariantRewardPointsDrafts({})
        setIsLoadingLoyalty(false)
        setIsSavingProductRewardPoints(false)
        setSavingVariantRewardPointsId(null)
    }

    function handleProductRewardPointsChange(value: string) {
        setProductRewardPointsDraft(value)
    }

    function handleVariantRewardPointsChange(variantId: string, value: string) {
        setVariantRewardPointsDrafts((currentDrafts) => ({
            ...currentDrafts,
            [variantId]: value,
        }))
    }

    async function handleSaveProductRewardPoints(productId: string | null) {
        if (
            !productId ||
            isSavingProductRewardPoints ||
            savingVariantRewardPointsId
        ) {
            return false
        }

        const validationMessage = validateRewardPoints(
            productRewardPointsDraft,
            false,
        )

        if (validationMessage) {
            onNotice("error", validationMessage)
            return false
        }

        setIsSavingProductRewardPoints(true)

        try {
            const response = await updateProductRewardPoints(productId, {
                rewardPoints: Number(productRewardPointsDraft.trim()),
            })

            applyLoyaltyConfiguration(response)

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice("success", "Puntos del producto actualizados correctamente.")
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsSavingProductRewardPoints(false)
        }
    }

    async function handleSaveVariantRewardPoints(
        productId: string | null,
        variantId: string,
    ) {
        if (
            !productId ||
            isSavingProductRewardPoints ||
            savingVariantRewardPointsId
        ) {
            return false
        }

        const draft = variantRewardPointsDrafts[variantId] ?? ""
        const validationMessage = validateRewardPoints(draft, true)

        if (validationMessage) {
            onNotice("error", validationMessage)
            return false
        }

        setSavingVariantRewardPointsId(variantId)

        try {
            const response = await updateProductVariantRewardPoints(
                productId,
                variantId,
                {
                    rewardPoints: draft.trim() ? Number(draft.trim()) : null,
                },
            )

            applyLoyaltyConfiguration(response)

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice(
                "success",
                draft.trim()
                    ? "Puntos de la presentación actualizados correctamente."
                    : "La presentación ahora hereda los puntos del producto.",
            )
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setSavingVariantRewardPointsId(null)
        }
    }

    return {
        loyaltyConfiguration,
        productRewardPointsDraft,
        variantRewardPointsDrafts,
        isLoadingLoyalty,
        isSavingProductRewardPoints,
        savingVariantRewardPointsId,
        setLoyaltyConfiguration,
        setProductRewardPointsDraft,
        setVariantRewardPointsDrafts,
        loadProductLoyalty,
        clearProductLoyalty,
        handleProductRewardPointsChange,
        handleVariantRewardPointsChange,
        handleSaveProductRewardPoints,
        handleSaveVariantRewardPoints,
    }
}
