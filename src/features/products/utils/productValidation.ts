import type { ProductImage, ProductLanguage, ProductPayload } from "../types/product.types"

interface ProductValidationResult {
    message: string
    language?: ProductLanguage
}

const IMAGE_MAX_SIZE = 5 * 1024 * 1024
const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

function validateProductImage(image: ProductImage | null, label: string) {
    if (!image?.file) {
        return null
    }

    if (!VALID_IMAGE_TYPES.includes(image.file.type)) {
        return `${label} debe ser JPG, PNG o WEBP.`
    }

    if (image.file.size > IMAGE_MAX_SIZE) {
        return `${label} no debe superar los 5 MB.`
    }

    return null
}

export function validateProductPayload(payload: ProductPayload): ProductValidationResult | null {
    if (!payload.name.es.trim() && !payload.name.en.trim()) {
        return {
            message: "El nombre del producto es obligatorio.",
            language: "es",
        }
    }

    if (!payload.primaryCategoryId.trim()) {
        return {
            message: "La categoría principal es obligatoria.",
        }
    }

    if (!payload.sku.trim()) {
        return {
            message: "El SKU es obligatorio.",
        }
    }

    if (!payload.price.trim()) {
        return {
            message: "El precio regular es obligatorio.",
        }
    }

    if (Number.isNaN(Number(payload.price)) || Number(payload.price) < 0) {
        return {
            message: "El precio regular debe ser un número válido.",
        }
    }

    const mainImageError = validateProductImage(payload.mainImage, "La imagen principal")

    if (mainImageError) {
        return {
            message: mainImageError,
        }
    }

    const hoverImageError = validateProductImage(payload.hoverImage, "La imagen hover")

    if (hoverImageError) {
        return {
            message: hoverImageError,
        }
    }

    return null
}