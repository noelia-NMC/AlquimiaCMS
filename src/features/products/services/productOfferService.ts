import { apiClient } from "../../../services/apiClient"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

export type ProductOfferType = "SALE_PRICE" | "PERCENTAGE" | "FIXED_AMOUNT"

export interface ProductOfferRecord {
    id: string
    productId: string
    variantId: string | null
    variantSku: string | null
    variantName: string | null
    name: string
    description: string
    offerType: ProductOfferType
    discountValue: number | null
    salePrice: number | null
    currencyCode: string
    startsAt: string | null
    endsAt: string | null
    priority: number
    isActive: boolean
    translations: Array<{
        id: string
        languageId: string
        languageCode: string
        name: string
        description: string
        createdAt: string
        updatedAt: string
    }>
    createdAt: string
    createdBy: string
    updatedAt: string
    updatedBy: string
}

export interface ProductOfferPayload {
    variantId: string
    name: string
    description: string
    offerType: ProductOfferType
    discountValue: number
    salePrice: number
    currencyCode: string
    startsAt: string
    endsAt: string
    priority: number
    isActive: boolean
}

export function createEmptyOfferPayload(): ProductOfferPayload {
    return {
        variantId: "",
        name: "",
        description: "",
        offerType: "PERCENTAGE",
        discountValue: 0,
        salePrice: 0,
        currencyCode: "BOB",
        startsAt: "",
        endsAt: "",
        priority: 0,
        isActive: true,
    }
}

function formatDateTimeForApi(value: string) {
    if (!value) {
        return null
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return null
    }

    return date.toISOString()
}

function createOfferRequest(payload: ProductOfferPayload) {
    return {
        variantId: payload.variantId || null,
        name: payload.name.trim(),
        description: payload.description.trim(),
        offerType: payload.offerType,
        discountValue:
            payload.offerType === "PERCENTAGE" || payload.offerType === "FIXED_AMOUNT"
                ? Number(payload.discountValue || 0)
                : 0,
        salePrice:
            payload.offerType === "SALE_PRICE"
                ? Number(payload.salePrice || 0)
                : 0,
        currencyCode: payload.currencyCode || "BOB",
        startsAt: formatDateTimeForApi(payload.startsAt),
        endsAt: formatDateTimeForApi(payload.endsAt),
        priority: Number(payload.priority || 0),
        isActive: payload.isActive,
    }
}

export async function getProductOffers(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductOfferRecord[]>>(
        `/api/v1/cms/products/${productId}/offers`,
    )

    return response.data.data
}
export async function getProductOfferById(productId: string, offerId: string) {
    const response = await apiClient.get<ApiResponse<ProductOfferRecord>>(
        `/api/v1/cms/products/${productId}/offers/${offerId}`,
    )

    return response.data.data
}

export async function createProductOffer(
    productId: string,
    payload: ProductOfferPayload,
) {
    const response = await apiClient.post<ApiResponse<ProductOfferRecord>>(
        `/api/v1/cms/products/${productId}/offers`,
        createOfferRequest(payload),
    )

    return response.data.data
}

export async function updateProductOffer(
    productId: string,
    offerId: string,
    payload: ProductOfferPayload,
) {
    const response = await apiClient.put<ApiResponse<ProductOfferRecord>>(
        `/api/v1/cms/products/${productId}/offers/${offerId}`,
        createOfferRequest(payload),
    )

    return response.data.data
}

export async function deleteProductOffer(productId: string, offerId: string) {
    await apiClient.delete(`/api/v1/cms/products/${productId}/offers/${offerId}`)
}