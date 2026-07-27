import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    JsonValue,
    ProductLanguage,
    ProductVariantPayload,
    ProductVariantRequest,
    ProductVariantResponse,
    ProductVariantTranslationRequest,
    ProductVariantTranslationResponse,
} from "../types/product.types"

const PRODUCTS_ENDPOINT = "/api/v1/cms/products"

function getVariantsEndpoint(productId: string) {
    return `${PRODUCTS_ENDPOINT}/${productId}/variants`
}

function getVariantEndpoint(productId: string, variantId: string) {
    return `${getVariantsEndpoint(productId)}/${variantId}`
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

function cleanOptionValues(optionValues: Record<string, JsonValue>) {
    return Object.entries(optionValues).reduce<Record<string, JsonValue>>(
        (result, [key, value]) => {
            const cleanKey = key.trim()

            if (!cleanKey) {
                return result
            }

            if (typeof value === "string") {
                const cleanValue = value.trim()

                if (cleanValue) {
                    result[cleanKey] = cleanValue
                }

                return result
            }

            result[cleanKey] = value
            return result
        },
        {},
    )
}

export function createEmptyVariantPayload(): ProductVariantPayload {
    return {
        sku: "",
        name: {
            en: "",
            es: "",
        },
        optionValues: {},
        regularPrice: "",
        compareAtPrice: "",
        currencyCode: "BOB",
        trackInventory: false,
        inventoryQuantity: "0",
        allowBackorder: false,
        isDefault: false,
        isActive: true,
        displayOrder: "0",
    }
}

export function normalizeProductVariantPayload(
    draft: ProductVariantPayload,
): ProductVariantPayload {
    return {
        ...draft,
        sku: cleanText(draft.sku),
        name: {
            en: cleanText(draft.name.en),
            es: cleanText(draft.name.es),
        },
        optionValues: cleanOptionValues(draft.optionValues),
        regularPrice: cleanText(draft.regularPrice),
        compareAtPrice: cleanText(draft.compareAtPrice),
        currencyCode: cleanText(draft.currencyCode).toUpperCase(),
        inventoryQuantity: String(Math.max(0, toInteger(draft.inventoryQuantity))),
        displayOrder: String(Math.max(0, toInteger(draft.displayOrder))),
    }
}

export function createProductVariantRequest(
    draft: ProductVariantPayload,
): ProductVariantRequest {
    const payload = normalizeProductVariantPayload(draft)
    const request: ProductVariantRequest = {
        name: payload.name.en,
        optionValues: payload.optionValues,
        currencyCode: payload.currencyCode || "BOB",
        trackInventory: payload.trackInventory,
        inventoryQuantity: Math.max(0, toInteger(payload.inventoryQuantity)),
        allowBackorder: payload.allowBackorder,
        isDefault: payload.isDefault,
        isActive: payload.isActive,
        displayOrder: Math.max(0, toInteger(payload.displayOrder)),
    }

    if (payload.sku) {
        request.sku = payload.sku
    }

    const regularPrice = toOptionalNumber(payload.regularPrice)
    const compareAtPrice = toOptionalNumber(payload.compareAtPrice)

    if (regularPrice !== undefined) {
        request.regularPrice = regularPrice
    }

    if (compareAtPrice !== undefined) {
        request.compareAtPrice = compareAtPrice
    }

    return request
}

export function createProductVariantTranslationRequest(
    draft: ProductVariantPayload,
): ProductVariantTranslationRequest {
    return {
        name: draft.name.es.trim(),
    }
}

export function hasProductVariantTranslation(draft: ProductVariantPayload) {
    return draft.name.es.trim().length > 0
}

export function findProductVariantTranslation(
    translations: ProductVariantTranslationResponse[],
    language: ProductLanguage,
) {
    return translations.find(
        (translation) => translation.languageCode.toLowerCase() === language,
    )
}

export function mapProductVariantToPayload(
    variant: ProductVariantResponse,
): ProductVariantPayload {
    const spanishTranslation = findProductVariantTranslation(
        variant.translations ?? [],
        "es",
    )

    return {
        sku: variant.sku ?? "",
        name: {
            en: variant.name ?? "",
            es: spanishTranslation?.name ?? "",
        },
        optionValues: { ...(variant.optionValues ?? {}) },
        regularPrice:
            variant.regularPrice === null || variant.regularPrice === undefined
                ? ""
                : String(variant.regularPrice),
        compareAtPrice:
            variant.compareAtPrice === null || variant.compareAtPrice === undefined
                ? ""
                : String(variant.compareAtPrice),
        currencyCode: variant.currencyCode || "BOB",
        trackInventory: variant.trackInventory,
        inventoryQuantity: String(variant.inventoryQuantity ?? 0),
        allowBackorder: variant.allowBackorder,
        isDefault: variant.isDefault,
        isActive: variant.isActive,
        displayOrder: String(variant.displayOrder ?? 0),
    }
}

export async function getProductVariants(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductVariantResponse[]>>(
        getVariantsEndpoint(productId),
    )

    return response.data.data
}

export async function getProductVariant(productId: string, variantId: string) {
    const response = await apiClient.get<ApiResponse<ProductVariantResponse>>(
        getVariantEndpoint(productId, variantId),
    )

    return response.data.data
}

export async function createProductVariant(
    productId: string,
    draft: ProductVariantPayload,
) {
    const response = await apiClient.post<ApiResponse<ProductVariantResponse>>(
        getVariantsEndpoint(productId),
        createProductVariantRequest(draft),
    )

    return response.data.data
}

export async function updateProductVariant(
    productId: string,
    variantId: string,
    draft: ProductVariantPayload,
) {
    const response = await apiClient.put<ApiResponse<ProductVariantResponse>>(
        getVariantEndpoint(productId, variantId),
        createProductVariantRequest(draft),
    )

    return response.data.data
}

export async function deleteProductVariant(productId: string, variantId: string) {
    await apiClient.delete(getVariantEndpoint(productId, variantId))
}

export async function getProductVariantTranslations(
    productId: string,
    variantId: string,
) {
    const response = await apiClient.get<
        ApiResponse<ProductVariantTranslationResponse[]>
    >(`${getVariantEndpoint(productId, variantId)}/translations`)

    return response.data.data
}

export async function upsertProductVariantTranslation(
    productId: string,
    variantId: string,
    languageCode: Exclude<ProductLanguage, "en">,
    payload: ProductVariantTranslationRequest,
) {
    const response = await apiClient.put<
        ApiResponse<ProductVariantTranslationResponse>
    >(
        `${getVariantEndpoint(productId, variantId)}/translations/${languageCode}`,
        payload,
    )

    return response.data.data
}
