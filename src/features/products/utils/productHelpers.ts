import type {
    JsonValue,
    ProductDetailResponse,
    ProductImage,
    ProductLanguage,
    ProductMediaResponse,
    ProductPayload,
    ProductRequest,
    ProductTranslationRequest,
    ProductTranslationResponse,
} from "../types/product.types"

function cleanText(value: string) {
    return value.trim()
}

function cleanSkuPart(value: string) {
    return value
        .trim()
        .toUpperCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^A-Z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
}

function toOptionalNumber(value: string) {
    const cleanValue = value.trim()

    if (!cleanValue) {
        return undefined
    }

    const numericValue = Number(cleanValue)
    return Number.isFinite(numericValue) ? numericValue : undefined
}

function toRequiredNumber(value: string) {
    const numericValue = Number(value.trim())
    return Number.isFinite(numericValue) ? numericValue : 0
}

function toInteger(value: string) {
    return Math.trunc(toRequiredNumber(value))
}

function valueToString(value: number | null | undefined) {
    return value === null || value === undefined ? "" : String(value)
}

export function createProductSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
}

export function createProductSku(value: string) {
    const cleanValue = cleanSkuPart(value).slice(0, 18)
    const randomId = Math.random().toString(36).slice(2, 7).toUpperCase()

    return cleanValue ? `ALQ-${cleanValue}-${randomId}` : `ALQ-PROD-${randomId}`
}

export function createProductVariantSku(
    productSku: string,
    name: string,
    optionValues: Record<string, JsonValue> = {},
) {
    const baseSku = cleanSkuPart(productSku) || "ALQ-PROD"
    const optionText = Object.values(optionValues)
        .filter((value): value is string | number | boolean =>
            ["string", "number", "boolean"].includes(typeof value),
        )
        .map(String)
        .join("-")
    const suffix = cleanSkuPart([name, optionText].filter(Boolean).join("-")).slice(0, 24)
    const randomId = Math.random().toString(36).slice(2, 5).toUpperCase()

    return suffix ? `${baseSku}-${suffix}` : `${baseSku}-VAR-${randomId}`
}

export function formatFileSize(sizeBytes: number) {
    if (sizeBytes < 1024) {
        return `${sizeBytes} B`
    }

    if (sizeBytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(sizeBytes / 1024))} kB`
    }

    return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`
}

export function createImageFromFile(file: File): ProductImage {
    return {
        file,
        name: file.name,
        dimensions: "Vista previa local",
        size: formatFileSize(file.size),
        url: URL.createObjectURL(file),
    }
}

export function revokeProductImagePreview(image: ProductImage | null) {
    if (image?.url.startsWith("blob:")) {
        URL.revokeObjectURL(image.url)
    }
}

export function createEmptyProductPayload(): ProductPayload {
    return {
        primaryCategoryId: "",
        producerId: "",
        slug: {
            en: "",
            es: "",
        },
        sku: "",
        name: {
            en: "",
            es: "",
        },
        shortDescription: {
            en: "",
            es: "",
        },
        description: {
            en: "",
            es: "",
        },
        content: {
            en: "",
            es: "",
        },
        productType: "STANDARD",
        status: "DRAFT",
        regularPrice: "",
        compareAtPrice: "",
        costPrice: "",
        currencyCode: "BOB",
        trackInventory: false,
        inventoryQuantity: "0",
        allowBackorder: false,
        weightGrams: "",
        isFeatured: false,
        displayOrder: "0",
    }
}

export function normalizeProductPayload(draft: ProductPayload): ProductPayload {
    return {
        ...draft,
        primaryCategoryId: cleanText(draft.primaryCategoryId),
        producerId: cleanText(draft.producerId),
        slug: {
            en: cleanText(draft.slug.en),
            es: cleanText(draft.slug.es),
        },
        sku: cleanText(draft.sku),
        name: {
            en: cleanText(draft.name.en),
            es: cleanText(draft.name.es),
        },
        shortDescription: {
            en: cleanText(draft.shortDescription.en),
            es: cleanText(draft.shortDescription.es),
        },
        description: {
            en: cleanText(draft.description.en),
            es: cleanText(draft.description.es),
        },
        content: {
            en: cleanText(draft.content.en),
            es: cleanText(draft.content.es),
        },
        regularPrice: cleanText(draft.regularPrice),
        compareAtPrice: cleanText(draft.compareAtPrice),
        costPrice: cleanText(draft.costPrice),
        currencyCode: cleanText(draft.currencyCode).toUpperCase(),
        inventoryQuantity: String(Math.max(0, toInteger(draft.inventoryQuantity))),
        weightGrams: cleanText(draft.weightGrams),
        displayOrder: String(Math.max(0, toInteger(draft.displayOrder))),
    }
}

export function createProductRequest(draft: ProductPayload): ProductRequest {
    const payload = normalizeProductPayload(draft)
    const request: ProductRequest = {
        primaryCategoryId: payload.primaryCategoryId,
        name: payload.name.en,
        shortDescription: payload.shortDescription.en,
        description: payload.description.en,
        content: payload.content.en,
        productType: payload.productType,
        status: payload.status,
        regularPrice: toRequiredNumber(payload.regularPrice),
        currencyCode: payload.currencyCode || "BOB",
        trackInventory: payload.trackInventory,
        inventoryQuantity: Math.max(0, toInteger(payload.inventoryQuantity)),
        allowBackorder: payload.allowBackorder,
        isFeatured: payload.isFeatured,
        displayOrder: Math.max(0, toInteger(payload.displayOrder)),
    }

    if (payload.producerId) {
        request.producerId = payload.producerId
    }

    if (payload.slug.en) {
        request.slug = payload.slug.en
    }

    if (payload.sku) {
        request.sku = payload.sku
    }

    const compareAtPrice = toOptionalNumber(payload.compareAtPrice)
    const costPrice = toOptionalNumber(payload.costPrice)
    const weightGrams = toOptionalNumber(payload.weightGrams)

    if (compareAtPrice !== undefined) {
        request.compareAtPrice = compareAtPrice
    }

    if (costPrice !== undefined) {
        request.costPrice = costPrice
    }

    if (weightGrams !== undefined) {
        request.weightGrams = weightGrams
    }

    return request
}

export function createProductTranslationRequest(
    draft: ProductPayload,
): ProductTranslationRequest {
    const payload = normalizeProductPayload(draft)

    return {
        slug: payload.slug.es,
        name: payload.name.es,
        shortDescription: payload.shortDescription.es,
        description: payload.description.es,
        content: payload.content.es,
    }
}

export function hasProductTranslation(draft: ProductPayload, language: ProductLanguage) {
    if (language === "en") {
        return Boolean(draft.name.en.trim())
    }

    return [
        draft.slug.es,
        draft.name.es,
        draft.shortDescription.es,
        draft.description.es,
        draft.content.es,
    ].some((value) => value.trim().length > 0)
}

export function findProductTranslation(
    translations: ProductTranslationResponse[],
    language: ProductLanguage,
) {
    return translations.find(
        (translation) => translation.languageCode.toLowerCase() === language,
    )
}

export function mapProductToPayload(product: ProductDetailResponse): ProductPayload {
    const spanishTranslation = findProductTranslation(product.translations ?? [], "es")

    return {
        primaryCategoryId: product.primaryCategoryId,
        producerId: product.producerId ?? "",
        slug: {
            en: product.slug ?? "",
            es: spanishTranslation?.slug ?? "",
        },
        sku: product.sku ?? "",
        name: {
            en: product.name ?? "",
            es: spanishTranslation?.name ?? "",
        },
        shortDescription: {
            en: product.shortDescription ?? "",
            es: spanishTranslation?.shortDescription ?? "",
        },
        description: {
            en: product.description ?? "",
            es: spanishTranslation?.description ?? "",
        },
        content: {
            en: product.content ?? "",
            es: spanishTranslation?.content ?? "",
        },
        productType: product.productType,
        status: product.status,
        regularPrice: valueToString(product.regularPrice),
        compareAtPrice: valueToString(product.compareAtPrice),
        costPrice: valueToString(product.costPrice),
        currencyCode: product.currencyCode || "BOB",
        trackInventory: product.trackInventory,
        inventoryQuantity: valueToString(product.inventoryQuantity),
        allowBackorder: product.allowBackorder,
        weightGrams: valueToString(product.weightGrams),
        isFeatured: product.isFeatured,
        displayOrder: valueToString(product.displayOrder),
    }
}

export function getProductMediaByRole(
    mediaItems: ProductMediaResponse[],
    role: ProductMediaResponse["imageRole"],
) {
    return mediaItems
        .filter((item) => item.imageRole === role && item.isActive)
        .sort((first, second) => first.displayOrder - second.displayOrder)
}

export function getProductMainMedia(mediaItems: ProductMediaResponse[]) {
    return getProductMediaByRole(mediaItems, "MAIN")[0] ?? null
}
