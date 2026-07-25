import type {
    CategoryImage,
    CategoryLanguage,
    CategoryPayload,
} from "../types/category.types"

interface CategoryValidationResult {
    message: string
    language?: CategoryLanguage
}

function validateLocalizedLength(
    value: { es: string; en: string },
    label: string,
    maxLength: number,
): CategoryValidationResult | null {
    if (value.en.trim().length > maxLength) {
        return {
            message: `${label} en inglés no debe superar los ${maxLength} caracteres.`,
            language: "en",
        }
    }

    if (value.es.trim().length > maxLength) {
        return {
            message: `${label} en español no debe superar los ${maxLength} caracteres.`,
            language: "es",
        }
    }

    return null
}

function validateImage(
    image: CategoryImage | null,
): CategoryValidationResult | null {
    if (image?.file && !image.file.type.startsWith("image/")) {
        return {
            message: "La imagen principal debe ser un archivo de imagen válido.",
        }
    }

    if (image?.file && image.file.size > 20 * 1024 * 1024) {
        return {
            message: "La imagen principal no debe superar los 20 MB.",
        }
    }

    return null
}

export function validateCategoryPayload(
    payload: CategoryPayload,
): CategoryValidationResult | null {
    if (!payload.name.en.trim()) {
        return {
            message: "El nombre de la categoría en inglés es obligatorio.",
            language: "en",
        }
    }

    const nameError = validateLocalizedLength(payload.name, "El nombre", 150)

    if (nameError) {
        return nameError
    }

    const slugError = validateLocalizedLength(payload.slug, "El enlace", 150)

    if (slugError) {
        return slugError
    }

    const displayOrder = Number(payload.displayOrder)

    if (
        !payload.displayOrder.trim() ||
        !Number.isInteger(displayOrder) ||
        displayOrder < 0
    ) {
        return {
            message: "El orden visual debe ser un número entero mayor o igual a 0.",
        }
    }

    const imageError = validateImage(payload.mainImage)

    if (imageError) {
        return imageError
    }

    return null
}
