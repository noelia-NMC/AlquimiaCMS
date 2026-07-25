import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    ProductRelatedRequest,
    ProductRelatedResponse,
    ProductRelatedSummaryResponse,
} from "../types/product.types"

const PRODUCTS_ENDPOINT = "/api/v1/cms/products"

function getRelatedProductsEndpoint(productId: string) {
    return `${PRODUCTS_ENDPOINT}/${productId}/related-products`
}

function getRelatedProductEndpoint(productId: string, relatedId: string) {
    return `${getRelatedProductsEndpoint(productId)}/${relatedId}`
}

function toNonNegativeInteger(value: number | undefined) {
    if (value === undefined || !Number.isFinite(value)) {
        return 0
    }

    return Math.max(0, Math.trunc(value))
}

export function normalizeProductRelatedRequest(
    draft: ProductRelatedRequest,
): ProductRelatedRequest {
    return {
        relatedProductId: draft.relatedProductId.trim(),
        relationType: draft.relationType ?? "RELATED",
        displayOrder: toNonNegativeInteger(draft.displayOrder),
        isActive: draft.isActive ?? true,
    }
}

export async function getProductRelatedProducts(productId: string) {
    const response = await apiClient.get<
        ApiResponse<ProductRelatedSummaryResponse[]>
    >(getRelatedProductsEndpoint(productId))

    return response.data.data
}

export async function getProductRelatedProduct(
    productId: string,
    relatedId: string,
) {
    const response = await apiClient.get<ApiResponse<ProductRelatedResponse>>(
        getRelatedProductEndpoint(productId, relatedId),
    )

    return response.data.data
}

export async function createProductRelatedProduct(
    productId: string,
    draft: ProductRelatedRequest,
) {
    const response = await apiClient.post<ApiResponse<ProductRelatedResponse>>(
        getRelatedProductsEndpoint(productId),
        normalizeProductRelatedRequest(draft),
    )

    return response.data.data
}

export async function updateProductRelatedProduct(
    productId: string,
    relatedId: string,
    draft: ProductRelatedRequest,
) {
    const response = await apiClient.put<ApiResponse<ProductRelatedResponse>>(
        getRelatedProductEndpoint(productId, relatedId),
        normalizeProductRelatedRequest(draft),
    )

    return response.data.data
}

export async function deleteProductRelatedProduct(
    productId: string,
    relatedId: string,
) {
    await apiClient.delete(getRelatedProductEndpoint(productId, relatedId))
}
