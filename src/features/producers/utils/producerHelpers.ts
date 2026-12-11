import type {
    ProducerImage,
    ProducerLocalizedField,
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
        .replace(/^-|-$/g, "")
}

function normalizeLocalizedField(
    value: ProducerLocalizedField,
): ProducerLocalizedField {
    return {
        es: value.es.trim(),
        en: value.en.trim(),
    }
}

export function createMediaFromFile(file: File): ProducerImage {
    return {
        file,
        mediaType: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
        name: file.name,
        dimensions: "Vista previa local",
        size: `${Math.max(1, Math.round(file.size / 1024))} kB`,
        url: URL.createObjectURL(file),
    }
}

export const createImageFromFile = createMediaFromFile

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
        altitudeMasl: "",
        latitude: "",
        longitude: "",
        websiteUrl: "",
        instagramUrl: "",
        displayOrder: "0",
        isActive: true,
        status: "draft",
        mainImage: null,
        profileImage: null,
        bannerImage: null,
        farmImage: null,
        storyVideo: null,
        galleryImages: [],
    }
}

export function normalizeProducerPayload(payload: ProducerPayload): ProducerPayload {
    const name = normalizeLocalizedField(payload.name)
    const slug = normalizeLocalizedField(payload.slug)

    return {
        ...payload,
        slug: {
            es: slug.es || (name.es ? createProducerSlug(name.es) : ""),
            en: slug.en || createProducerSlug(name.en),
        },
        name,
        shortDescription: normalizeLocalizedField(payload.shortDescription),
        description: normalizeLocalizedField(payload.description),
        story: normalizeLocalizedField(payload.story),
        farmName: normalizeLocalizedField(payload.farmName),
        region: normalizeLocalizedField(payload.region),
        department: normalizeLocalizedField(payload.department),
        city: normalizeLocalizedField(payload.city),
        country: normalizeLocalizedField(payload.country),
        altitudeMasl: payload.altitudeMasl.trim(),
        latitude: payload.latitude.trim(),
        longitude: payload.longitude.trim(),
        websiteUrl: payload.websiteUrl.trim(),
        instagramUrl: payload.instagramUrl.trim(),
        displayOrder: String(Number(payload.displayOrder || 0)),
    }
}
