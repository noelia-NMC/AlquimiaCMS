import { apiClient } from "../../../services/apiClient"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

export interface ProductVariantRecord {
    id: string
    productId: string
    sku: string
    name: string
    optionValues: Record<string, string>
    regularPrice: number
    compareAtPrice: number
    currencyCode: string
    trackInventory: boolean
    inventoryQuantity: number
    allowBackorder: boolean
    isDefault: boolean
    isActive: boolean
    displayOrder: number
    translations: Array<{
        id: string
        languageId: string
        languageCode: string
        name: string
        createdAt: string
        updatedAt: string
    }>
    createdAt: string
    createdBy: string
    updatedAt: string
    updatedBy: string
}

export interface ProductVariantPayload {
    sku: string
    name: string
    optionValues: Record<string, string>
    regularPrice: number
    compareAtPrice: number
    currencyCode: string
    trackInventory: boolean
    inventoryQuantity: number
    allowBackorder: boolean
    isDefault: boolean
    isActive: boolean
    displayOrder: number
}

export function createEmptyVariantPayload(): ProductVariantPayload {
    return {
        sku: "",
        name: "",
        optionValues: {
            size: "",
            format: "",
        },
        regularPrice: 0,
        compareAtPrice: 0,
        currencyCode: "BOB",
        trackInventory: true,
        inventoryQuantity: 0,
        allowBackorder: false,
        isDefault: false,
        isActive: true,
        displayOrder: 0,
    }
}

export async function getProductVariants(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductVariantRecord[]>>(
        `/api/v1/cms/products/${productId}/variants`,
    )

    return response.data.data
}

export async function createProductVariant(
    productId: string,
    payload: ProductVariantPayload,
) {
    const response = await apiClient.post<ApiResponse<ProductVariantRecord>>(
        `/api/v1/cms/products/${productId}/variants`,
        payload,
    )

    return response.data.data
}

export async function updateProductVariant(
    productId: string,
    variantId: string,
    payload: ProductVariantPayload,
) {
    const response = await apiClient.put<ApiResponse<ProductVariantRecord>>(
        `/api/v1/cms/products/${productId}/variants/${variantId}`,
        payload,
    )

    return response.data.data
}

export async function deleteProductVariant(
    productId: string,
    variantId: string,
) {
    await apiClient.delete(
        `/api/v1/cms/products/${productId}/variants/${variantId}`,
    )
}