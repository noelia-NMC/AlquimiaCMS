import type {
    ProducerImage,
    ProducerLanguage,
    ProducerMediaType,
    ProducerPayload,
} from "../types/producer.types"

export function createProducerSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
}

function getFileMediaType(file: File): ProducerMediaType {
    return file.type.startsWith("video/") ? "VIDEO" : "IMAGE"
}

export function createImageFromFile(file: File): ProducerImage {
    const mediaType = getFileMediaType(file)

    return {
        file,
        mediaType,
        name: file.name,
        dimensions: mediaType === "VIDEO" ? "Video corto" : "Vista previa local",
        size: `${Math.max(1, Math.round(file.size / 1024))} kB`,
        url: URL.createObjectURL(file),
    }
}

export function createEmptyProducerPayload(): ProducerPayload {
    return {
        slug: { es: "", en: "" },
        name: { es: "", en: "" },
        shortDescription: { es: "", en: "" },
        description: { es: "", en: "" },
        story: { es: "", en: "" },
        farmName: { es: "", en: "" },
        region: { es: "", en: "" },
        department: { es: "", en: "" },
        city: { es: "", en: "" },
        country: { es: "Bolivia", en: "Bolivia" },
        altitudeMeters: "",
        latitude: "",
        longitude: "",
        displayOrder: "0",
        isActive: true,
        status: "draft",
        mainImage: null,
        bannerImage: null,
        storyVideo: null,
    }
}

export function normalizeProducerPayload(payload: ProducerPayload): ProducerPayload {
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
            es: payload.slug.es || createProducerSlug(finalEsName),
            en: payload.slug.en || createProducerSlug(enName),
        },
        shortDescription: {
            es: payload.shortDescription.es || payload.shortDescription.en,
            en: payload.shortDescription.en || payload.shortDescription.es,
        },
        description: {
            es: payload.description.es || payload.description.en,
            en: payload.description.en || payload.description.es,
        },
        story: {
            es: payload.story.es || payload.story.en,
            en: payload.story.en || payload.story.es,
        },
        farmName: {
            es: payload.farmName.es || payload.farmName.en,
            en: payload.farmName.en || payload.farmName.es,
        },
        region: {
            es: payload.region.es || payload.region.en,
            en: payload.region.en || payload.region.es,
        },
        department: {
            es: payload.department.es || payload.department.en,
            en: payload.department.en || payload.department.es,
        },
        city: {
            es: payload.city.es || payload.city.en,
            en: payload.city.en || payload.city.es,
        },
        country: {
            es: payload.country.es || payload.country.en,
            en: payload.country.en || payload.country.es,
        },
        altitudeMeters: String(Number(payload.altitudeMeters || 0)),
        displayOrder: String(Number(payload.displayOrder || 0)),
    }
}

export function syncProducerLanguageFields(
    payload: ProducerPayload,
    language: ProducerLanguage,
): ProducerPayload {
    if (language === "en") {
        return {
            ...payload,
            name: { ...payload.name, en: payload.name.en || payload.name.es },
            slug: { ...payload.slug, en: payload.slug.en || payload.slug.es },
            shortDescription: {
                ...payload.shortDescription,
                en: payload.shortDescription.en || payload.shortDescription.es,
            },
            description: {
                ...payload.description,
                en: payload.description.en || payload.description.es,
            },
            story: { ...payload.story, en: payload.story.en || payload.story.es },
            farmName: { ...payload.farmName, en: payload.farmName.en || payload.farmName.es },
            region: { ...payload.region, en: payload.region.en || payload.region.es },
            department: {
                ...payload.department,
                en: payload.department.en || payload.department.es,
            },
            city: { ...payload.city, en: payload.city.en || payload.city.es },
            country: { ...payload.country, en: payload.country.en || payload.country.es },
        }
    }

    return {
        ...payload,
        name: { ...payload.name, es: payload.name.es || payload.name.en },
        slug: { ...payload.slug, es: payload.slug.es || payload.slug.en },
        shortDescription: {
            ...payload.shortDescription,
            es: payload.shortDescription.es || payload.shortDescription.en,
        },
        description: {
            ...payload.description,
            es: payload.description.es || payload.description.en,
        },
        story: { ...payload.story, es: payload.story.es || payload.story.en },
        farmName: { ...payload.farmName, es: payload.farmName.es || payload.farmName.en },
        region: { ...payload.region, es: payload.region.es || payload.region.en },
        department: {
            ...payload.department,
            es: payload.department.es || payload.department.en,
        },
        city: { ...payload.city, es: payload.city.es || payload.city.en },
        country: { ...payload.country, es: payload.country.es || payload.country.en },
    }
}