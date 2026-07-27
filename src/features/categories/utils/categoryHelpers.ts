import type {
    CategoryImage,
    CategoryLocalizedField,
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
        .replace(/^-|-$/g, "")
}

function normalizeLocalizedField(
    value: CategoryLocalizedField,
): CategoryLocalizedField {
    return {
        es: value.es.trim(),
        en: value.en.trim(),
    }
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
    const name = normalizeLocalizedField(payload.name)
    const slug = normalizeLocalizedField(payload.slug)

    return {
        ...payload,
        parentId: payload.parentId.trim(),
        slug: {
            es: slug.es || (name.es ? createCategorySlug(name.es) : ""),
            en: slug.en || createCategorySlug(name.en),
        },
        name,
        description: normalizeLocalizedField(payload.description),
        displayOrder: String(Number(payload.displayOrder || 0)),
    }
}