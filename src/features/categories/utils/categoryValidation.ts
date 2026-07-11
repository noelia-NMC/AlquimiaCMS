import type { CategoryLanguage, CategoryPayload } from "../types/category.types"

interface CategoryValidationResult {
    message: string
    language?: CategoryLanguage
}

export function validateCategoryPayload(payload: CategoryPayload): CategoryValidationResult | null {
    if (!payload.name.es.trim() && !payload.name.en.trim()) {
        return {
            message: "El nombre de la categoría es obligatorio.",
            language: "es",
        }
    }

    return null
}