import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    ProductRewardPointsRequest,
    ProductRewardPointsResponse,
} from "../types/product.types"

const PRODUCTS_ENDPOINT = "/api/v1/cms/products"

function getProductLoyaltyEndpoint(productId: string) {
    return `${PRODUCTS_ENDPOINT}/${productId}/loyalty`
}

function getVariantLoyaltyEndpoint(productId: string, variantId: string) {
    return `${getProductLoyaltyEndpoint(productId)}/variants/${variantId}`
}

export function normalizeProductRewardPointsRequest(
    draft: ProductRewardPointsRequest,
): ProductRewardPointsRequest {
    if (draft.rewardPoints === null) {
        return { rewardPoints: null }
    }

    if (!Number.isFinite(draft.rewardPoints)) {
        return { rewardPoints: 0 }
    }

    return {
        rewardPoints: Math.max(0, Math.trunc(draft.rewardPoints)),
    }
}

export async function getProductRewardPoints(productId: string) {
    const response = await apiClient.get<
        ApiResponse<ProductRewardPointsResponse>
    >(getProductLoyaltyEndpoint(productId))

    return response.data.data
}

export async function updateProductRewardPoints(
    productId: string,
    draft: ProductRewardPointsRequest,
) {
    const response = await apiClient.put<
        ApiResponse<ProductRewardPointsResponse>
    >(
        getProductLoyaltyEndpoint(productId),
        normalizeProductRewardPointsRequest(draft),
    )

    return response.data.data
}

export async function updateProductVariantRewardPoints(
    productId: string,
    variantId: string,
    draft: ProductRewardPointsRequest,
) {
    const response = await apiClient.put<
        ApiResponse<ProductRewardPointsResponse>
    >(
        getVariantLoyaltyEndpoint(productId, variantId),
        normalizeProductRewardPointsRequest(draft),
    )

    return response.data.data
}
