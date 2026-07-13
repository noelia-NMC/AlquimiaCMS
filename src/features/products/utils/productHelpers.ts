import type {
    ProductImage,
    ProductLanguage,
    ProductPayload,
} from "../types/product.types"

export function createProductSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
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

export function createProductSku(value: string) {
    const cleanValue = cleanSkuPart(value).slice(0, 18)
    const randomId = Math.random().toString(36).slice(2, 7).toUpperCase()

    return cleanValue ? `ALQ-${cleanValue}-${randomId}` : `ALQ-PROD-${randomId}`
}

export function createProductVariantSku(
    productSku: string,
    name: string,
    size: string,
    format: string,
) {
    const baseSku = productSku.trim() || "ALQ-PROD"
    const suffix = cleanSkuPart([name, size, format].filter(Boolean).join("-")).slice(0, 24)
    const randomId = Math.random().toString(36).slice(2, 5).toUpperCase()

    return suffix ? `${baseSku}-${suffix}` : `${baseSku}-PRES-${randomId}`
}

export function createImageFromFile(file: File): ProductImage {
    return {
        file,
        name: file.name,
        dimensions: "Vista previa local",
        size: `${Math.max(1, Math.round(file.size / 1024))} kB`,
        url: URL.createObjectURL(file),
    }
}

export function createEmptyProductPayload(): ProductPayload {
    return {
        primaryCategoryId: "",
        producerId: "",
        name: {
            es: "",
            en: "",
        },
        slug: {
            es: "",
            en: "",
        },
        category: "",
        producer: "",
        sku: "",
        productType: "STANDARD",
        price: "",
        shortDescription: {
            es: "",
            en: "",
        },
        description: {
            es: "",
            en: "",
        },
        content: {
            es: "",
            en: "",
        },
        isFeatured: false,
        displayOrder: "0",
        relatedProducts: [],
        status: "draft",
        mainImage: null,
        hoverImage: null,
    }
}

export function normalizeProductPayload(draft: ProductPayload): ProductPayload {
    const esName = draft.name.es.trim()
    const enName = draft.name.en.trim() || esName
    const finalEsName = esName || enName
    const sku = draft.sku.trim() || createProductSku(finalEsName || enName)

    return {
        ...draft,
        name: {
            es: finalEsName,
            en: enName,
        },
        slug: {
            es: draft.slug.es || createProductSlug(finalEsName),
            en: draft.slug.en || createProductSlug(enName),
        },
        sku,
        shortDescription: {
            es: draft.shortDescription.es || draft.shortDescription.en,
            en: draft.shortDescription.en || draft.shortDescription.es,
        },
        description: {
            es: draft.description.es || draft.description.en,
            en: draft.description.en || draft.description.es,
        },
        content: {
            es: draft.content.es || draft.content.en,
            en: draft.content.en || draft.content.es,
        },
        displayOrder: String(Number(draft.displayOrder || 0)),
    }
}

export function syncProductLanguageFields(
    draft: ProductPayload,
    language: ProductLanguage,
): ProductPayload {
    if (language === "en") {
        return {
            ...draft,
            name: {
                ...draft.name,
                en: draft.name.en || draft.name.es,
            },
            slug: {
                ...draft.slug,
                en: draft.slug.en || draft.slug.es,
            },
            shortDescription: {
                ...draft.shortDescription,
                en: draft.shortDescription.en || draft.shortDescription.es,
            },
            description: {
                ...draft.description,
                en: draft.description.en || draft.description.es,
            },
            content: {
                ...draft.content,
                en: draft.content.en || draft.content.es,
            },
        }
    }

    return {
        ...draft,
        name: {
            ...draft.name,
            es: draft.name.es || draft.name.en,
        },
        slug: {
            ...draft.slug,
            es: draft.slug.es || draft.slug.en,
        },
        shortDescription: {
            ...draft.shortDescription,
            es: draft.shortDescription.es || draft.shortDescription.en,
        },
        description: {
            ...draft.description,
            es: draft.description.es || draft.description.en,
        },
        content: {
            ...draft.content,
            es: draft.content.es || draft.content.en,
        },
    }
}