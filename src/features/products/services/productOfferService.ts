import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    ProductLanguage,
    ProductOfferPayload,
    ProductOfferRequest,
    ProductOfferResponse,
    ProductOfferSummaryResponse,
    ProductOfferTranslationRequest,
    ProductOfferTranslationResponse,
} from "../types/product.types"

const PRODUCTS_ENDPOINT = "/api/v1/cms/products"

function getOffersEndpoint(productId: string) {
    return `${PRODUCTS_ENDPOINT}/${productId}/offers`
}

function getOfferEndpoint(productId: string, offerId: string) {
    return `${getOffersEndpoint(productId)}/${offerId}`
}

function cleanText(value: string) {
    return value.trim()
}

function toOptionalNumber(value: string) {
    const cleanValue = value.trim()

    if (!cleanValue) {
        return undefined
    }

    const numericValue = Number(cleanValue)
    return Number.isFinite(numericValue) ? numericValue : undefined
}

function toInteger(value: string) {
    const numericValue = Number(value.trim())
    return Number.isFinite(numericValue) ? Math.trunc(numericValue) : 0
}

function padDatePart(value: number) {
    return String(value).padStart(2, "0")
}

function formatOffset(offsetMinutes: number) {
    const sign = offsetMinutes <= 0 ? "+" : "-"
    const absoluteOffset = Math.abs(offsetMinutes)
    const hours = padDatePart(Math.floor(absoluteOffset / 60))
    const minutes = padDatePart(absoluteOffset % 60)

    return `${sign}${hours}:${minutes}`
}

export function formatOfferDateTimeForApi(value: string) {
    const cleanValue = value.trim()

    if (!cleanValue) {
        return undefined
    }

    const localDateTimeMatch =
        /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(cleanValue)

    if (!localDateTimeMatch) {
        const parsedDate = new Date(cleanValue)
        return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate.toISOString()
    }

    const year = Number(localDateTimeMatch[1])
    const month = Number(localDateTimeMatch[2])
    const day = Number(localDateTimeMatch[3])
    const hour = Number(localDateTimeMatch[4])
    const minute = Number(localDateTimeMatch[5])
    const second = Number(localDateTimeMatch[6] ?? "0")
    const localDate = new Date(year, month - 1, day, hour, minute, second)

    if (
        localDate.getFullYear() !== year ||
        localDate.getMonth() !== month - 1 ||
        localDate.getDate() !== day ||
        localDate.getHours() !== hour ||
        localDate.getMinutes() !== minute ||
        localDate.getSeconds() !== second
    ) {
        return undefined
    }

    return `${cleanValue.length === 16 ? `${cleanValue}:00` : cleanValue}${formatOffset(
        localDate.getTimezoneOffset(),
    )}`
}

export function formatOfferDateTimeForInput(value: string | null) {
    if (!value) {
        return ""
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return ""
    }

    return `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(
        date.getDate(),
    )}T${padDatePart(date.getHours())}:${padDatePart(date.getMinutes())}`
}

export function createEmptyOfferPayload(): ProductOfferPayload {
    return {
        variantId: "",
        name: {
            en: "",
            es: "",
        },
        description: {
            en: "",
            es: "",
        },
        offerType: "PERCENTAGE",
        discountValue: "",
        salePrice: "",
        currencyCode: "BOB",
        startsAt: "",
        endsAt: "",
        priority: "0",
        isActive: true,
    }
}

export function normalizeProductOfferPayload(
    draft: ProductOfferPayload,
): ProductOfferPayload {
    return {
        ...draft,
        variantId: cleanText(draft.variantId),
        name: {
            en: cleanText(draft.name.en),
            es: cleanText(draft.name.es),
        },
        description: {
            en: cleanText(draft.description.en),
            es: cleanText(draft.description.es),
        },
        discountValue: cleanText(draft.discountValue),
        salePrice: cleanText(draft.salePrice),
        currencyCode: cleanText(draft.currencyCode).toUpperCase() || "BOB",
        startsAt: cleanText(draft.startsAt),
        endsAt: cleanText(draft.endsAt),
        priority: String(toInteger(draft.priority)),
    }
}

export function createProductOfferRequest(
    draft: ProductOfferPayload,
): ProductOfferRequest {
    const payload = normalizeProductOfferPayload(draft)
    const request: ProductOfferRequest = {
        name: payload.name.en,
        description: payload.description.en,
        offerType: payload.offerType,
        currencyCode: payload.currencyCode,
        priority: toInteger(payload.priority),
        isActive: payload.isActive,
    }

    if (payload.variantId) {
        request.variantId = payload.variantId
    }

    if (payload.offerType === "SALE_PRICE") {
        const salePrice = toOptionalNumber(payload.salePrice)

        if (salePrice !== undefined) {
            request.salePrice = salePrice
        }
    } else {
        const discountValue = toOptionalNumber(payload.discountValue)

        if (discountValue !== undefined) {
            request.discountValue = discountValue
        }
    }

    const startsAt = formatOfferDateTimeForApi(payload.startsAt)
    const endsAt = formatOfferDateTimeForApi(payload.endsAt)

    if (startsAt) {
        request.startsAt = startsAt
    }

    if (endsAt) {
        request.endsAt = endsAt
    }

    return request
}

export function createProductOfferTranslationRequest(
    draft: ProductOfferPayload,
): ProductOfferTranslationRequest {
    return {
        name: draft.name.es.trim(),
        description: draft.description.es.trim(),
    }
}

export function hasProductOfferTranslation(draft: ProductOfferPayload) {
    return Boolean(draft.name.es.trim() || draft.description.es.trim())
}

export function findProductOfferTranslation(
    translations: ProductOfferTranslationResponse[],
    language: ProductLanguage,
) {
    return translations.find(
        (translation) => translation.languageCode.toLowerCase() === language,
    )
}

export function mapProductOfferToPayload(
    offer: ProductOfferResponse,
): ProductOfferPayload {
    const spanishTranslation = findProductOfferTranslation(
        offer.translations ?? [],
        "es",
    )

    return {
        variantId: offer.variantId ?? "",
        name: {
            en: offer.name ?? "",
            es: spanishTranslation?.name ?? "",
        },
        description: {
            en: offer.description ?? "",
            es: spanishTranslation?.description ?? "",
        },
        offerType: offer.offerType,
        discountValue:
            offer.discountValue === null ? "" : String(offer.discountValue),
        salePrice: offer.salePrice === null ? "" : String(offer.salePrice),
        currencyCode: offer.currencyCode ?? "BOB",
        startsAt: formatOfferDateTimeForInput(offer.startsAt),
        endsAt: formatOfferDateTimeForInput(offer.endsAt),
        priority: String(offer.priority ?? 0),
        isActive: offer.isActive,
    }
}

export async function getProductOffers(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductOfferSummaryResponse[]>>(
        getOffersEndpoint(productId),
    )

    return response.data.data
}

export async function getProductOffer(productId: string, offerId: string) {
    const response = await apiClient.get<ApiResponse<ProductOfferResponse>>(
        getOfferEndpoint(productId, offerId),
    )

    return response.data.data
}

export async function createProductOffer(
    productId: string,
    draft: ProductOfferPayload,
) {
    const response = await apiClient.post<ApiResponse<ProductOfferResponse>>(
        getOffersEndpoint(productId),
        createProductOfferRequest(draft),
    )

    return response.data.data
}

export async function updateProductOffer(
    productId: string,
    offerId: string,
    draft: ProductOfferPayload,
) {
    const response = await apiClient.put<ApiResponse<ProductOfferResponse>>(
        getOfferEndpoint(productId, offerId),
        createProductOfferRequest(draft),
    )

    return response.data.data
}

export async function deleteProductOffer(productId: string, offerId: string) {
    await apiClient.delete(getOfferEndpoint(productId, offerId))
}

export async function upsertProductOfferTranslation(
    productId: string,
    offerId: string,
    languageCode: Exclude<ProductLanguage, "en">,
    payload: ProductOfferTranslationRequest,
) {
    const response = await apiClient.put<ApiResponse<ProductOfferTranslationResponse>>(
        `${getOfferEndpoint(productId, offerId)}/translations/${languageCode}`,
        payload,
    )

    return response.data.data
}
