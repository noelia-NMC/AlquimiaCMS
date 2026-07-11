import type {
    CategoryImage,
    CategoryLanguage,
    CategoryPayload,
} from "../types/category.types"

export function createCategorySlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
}

export function createImageFromFile(file: File): CategoryImage {
    return {
        file,
        name: file.name,
        dimensions: "Vista previa local",
        size: `${Math.max(1, Math.round(file.size / 1024))} kB`,
        url: URL.createObjectURL(file),
    }
}

export function createEmptyCategoryPayload(): CategoryPayload {
    return {
        parentId: "",
        slug: { es: "", en: "" },
        name: { es: "", en: "" },
        description: { es: "", en: "" },
        displayOrder: "0",
        isActive: true,
        isVisible: true,
        mainImage: null,
    }
}

export function normalizeCategoryPayload(payload: CategoryPayload): CategoryPayload {
    const esName = payload.name.es.trim()
    const enName = payload.name.en.trim() || esName
    const finalEsName = esName || enName

    return {
        ...payload,
        name: {
            es: finalEsName,
            en: enName,
        },
        slug: {
            es: payload.slug.es || createCategorySlug(finalEsName),
            en: payload.slug.en || createCategorySlug(enName),
        },
        description: {
            es: payload.description.es || payload.description.en,
            en: payload.description.en || payload.description.es,
        },
        displayOrder: String(Number(payload.displayOrder || 0)),
        isVisible: payload.isActive ? payload.isVisible : false,
    }
}

export function syncCategoryLanguageFields(
    payload: CategoryPayload,
    language: CategoryLanguage,
): CategoryPayload {
    if (language === "en") {
        return {
            ...payload,
            name: { ...payload.name, en: payload.name.en || payload.name.es },
            slug: { ...payload.slug, en: payload.slug.en || payload.slug.es },
            description: {
                ...payload.description,
                en: payload.description.en || payload.description.es,
            },
        }
    }

    return {
        ...payload,
        name: { ...payload.name, es: payload.name.es || payload.name.en },
        slug: { ...payload.slug, es: payload.slug.es || payload.slug.en },
        description: {
            ...payload.description,
            es: payload.description.es || payload.description.en,
        },
    }
}