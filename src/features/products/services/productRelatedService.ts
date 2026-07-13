import { apiClient } from "../../../services/apiClient"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

type ProductRelationType = "RELATED" | "UPSELL" | "CROSS_SELL"

export interface ProductRelatedRecord {
    id: string
    productId?: string
    relatedProductId: string
    relatedProductSlug?: string
    relatedProductSku?: string
    relatedProductName?: string
    relatedProductStatus?: string
    relationType: ProductRelationType
    displayOrder?: number
    isActive?: boolean
    createdAt?: string
    createdBy?: string
}

export interface ProductRelatedPayload {
    relatedProductId: string
    relationType: ProductRelationType
    displayOrder: number
    isActive: boolean
}

export async function getProductRelatedProducts(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductRelatedRecord[]>>(
        `/api/v1/cms/products/${productId}/related-products`,
    )

    return response.data.data
}

export async function createProductRelatedProduct(
    productId: string,
    payload: ProductRelatedPayload,
) {
    const response = await apiClient.post<ApiResponse<ProductRelatedRecord>>(
        `/api/v1/cms/products/${productId}/related-products`,
        payload,
    )

    return response.data.data
}

export async function updateProductRelatedProduct(
    productId: string,
    relatedId: string,
    payload: ProductRelatedPayload,
) {
    const response = await apiClient.put<ApiResponse<ProductRelatedRecord>>(
        `/api/v1/cms/products/${productId}/related-products/${relatedId}`,
        payload,
    )

    return response.data.data
}

export async function deleteProductRelatedProduct(
    productId: string,
    relatedId: string,
) {
    await apiClient.delete(`/api/v1/cms/products/${productId}/related-products/${relatedId}`)
}