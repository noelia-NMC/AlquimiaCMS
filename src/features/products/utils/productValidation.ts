import type {
    ProductImage,
    ProductLanguage,
    ProductPayload,
} from "../types/product.types"

export interface ProductValidationResult {
    message: string
    field?: keyof ProductPayload
    language?: ProductLanguage
}

export const PRODUCT_IMAGE_MAX_SIZE = 20 * 1024 * 1024
export const PRODUCT_VIDEO_MAX_SIZE = 200 * 1024 * 1024

export const PRODUCT_IMAGE_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/svg+xml",
] as const

export const PRODUCT_VIDEO_TYPES = ["video/mp4", "video/webm"] as const

function isValidNonNegativeNumber(value: string) {
    if (!value.trim()) {
        return false
    }

    const numericValue = Number(value)
    return Number.isFinite(numericValue) && numericValue >= 0
}

function isValidNonNegativeInteger(value: string) {
    if (!value.trim()) {
        return false
    }

    const numericValue = Number(value)
    return Number.isInteger(numericValue) && numericValue >= 0
}

function validateTextLength(
    value: string,
    maxLength: number,
    label: string,
    field: keyof ProductPayload,
    language?: ProductLanguage,
): ProductValidationResult | null {
    if (value.trim().length <= maxLength) {
        return null
    }

    return {
        message: `${label} no debe superar los ${maxLength} caracteres.`,
        field,
        language,
    }
}

export function validateProductImageFile(file: File, label = "La imagen") {
    if (!PRODUCT_IMAGE_TYPES.includes(file.type as (typeof PRODUCT_IMAGE_TYPES)[number])) {
        return `${label} debe ser JPG, JPEG, PNG, WEBP, GIF o SVG.`
    }

    if (file.size > PRODUCT_IMAGE_MAX_SIZE) {
        return `${label} no debe superar los 20 MB.`
    }

    return null
}

export function validateProductMediaFile(file: File, label = "El archivo") {
    if (file.type.startsWith("image/")) {
        return validateProductImageFile(file, label)
    }

    if (!PRODUCT_VIDEO_TYPES.includes(file.type as (typeof PRODUCT_VIDEO_TYPES)[number])) {
        return `${label} debe ser una imagen, un video MP4 o un video WEBM.`
    }

    if (file.size > PRODUCT_VIDEO_MAX_SIZE) {
        return `${label} de video no debe superar los 200 MB.`
    }

    return null
}

export function validateProductImage(
    image: ProductImage | null,
    label = "La imagen",
) {
    return image?.file ? validateProductImageFile(image.file, label) : null
}

export function validateProductPayload(
    payload: ProductPayload,
): ProductValidationResult | null {
    if (!payload.name.en.trim()) {
        return {
            message: "El nombre del producto en inglés es obligatorio.",
            field: "name",
            language: "en",
        }
    }

    if (!payload.primaryCategoryId.trim()) {
        return {
            message: "La categoría principal es obligatoria.",
            field: "primaryCategoryId",
        }
    }

    if (!payload.regularPrice.trim()) {
        return {
            message: "El precio regular es obligatorio.",
            field: "regularPrice",
        }
    }

    if (!isValidNonNegativeNumber(payload.regularPrice)) {
        return {
            message: "El precio regular debe ser un número igual o mayor a 0.",
            field: "regularPrice",
        }
    }

    if (
        payload.compareAtPrice.trim() &&
        !isValidNonNegativeNumber(payload.compareAtPrice)
    ) {
        return {
            message: "El precio comparativo debe ser un número igual o mayor a 0.",
            field: "compareAtPrice",
        }
    }

    if (payload.costPrice.trim() && !isValidNonNegativeNumber(payload.costPrice)) {
        return {
            message: "El precio de costo debe ser un número igual o mayor a 0.",
            field: "costPrice",
        }
    }

    if (!isValidNonNegativeInteger(payload.inventoryQuantity)) {
        return {
            message: "La cantidad de inventario debe ser un número entero igual o mayor a 0.",
            field: "inventoryQuantity",
        }
    }

    if (payload.weightGrams.trim() && !isValidNonNegativeNumber(payload.weightGrams)) {
        return {
            message: "El peso debe ser un número igual o mayor a 0.",
            field: "weightGrams",
        }
    }

    if (!isValidNonNegativeInteger(payload.displayOrder)) {
        return {
            message: "El orden de visualización debe ser un número entero igual o mayor a 0.",
            field: "displayOrder",
        }
    }

    if (!/^[A-Za-z]{3}$/.test(payload.currencyCode.trim())) {
        return {
            message: "La moneda debe tener un código de 3 letras, por ejemplo BOB.",
            field: "currencyCode",
        }
    }

    const textValidations: Array<ProductValidationResult | null> = [
        validateTextLength(payload.slug.en, 150, "El slug en inglés", "slug", "en"),
        validateTextLength(payload.slug.es, 150, "El slug en español", "slug", "es"),
        validateTextLength(payload.sku, 100, "El SKU", "sku"),
        validateTextLength(payload.name.en, 200, "El nombre en inglés", "name", "en"),
        validateTextLength(payload.name.es, 200, "El nombre en español", "name", "es"),
        validateTextLength(
            payload.shortDescription.en,
            500,
            "La descripción corta en inglés",
            "shortDescription",
            "en",
        ),
        validateTextLength(
            payload.shortDescription.es,
            500,
            "La descripción corta en español",
            "shortDescription",
            "es",
        ),
    ]

    return textValidations.find(
        (validation): validation is ProductValidationResult => validation !== null,
    ) ?? null
}
