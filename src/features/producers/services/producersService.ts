import { apiClient } from "../../../services/apiClient"
import type {
    ProducerImage,
    ProducerPayload,
    ProducerRecord,
    ProducerStatus,
} from "../types/producer.types"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

interface ApiPage<T> {
    items: T[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

interface CmsMediaAsset {
    id: string
    mediaType: string
    url?: string
    fileName?: string
    originalFileName?: string
    mimeType?: string
    sizeBytes?: number
    width?: number
    height?: number
    altText?: string
    caption?: string
}

interface CmsProducerMedia {
    id: string
    mediaRole: string
    displayOrder: number
    isActive: boolean
    media?: CmsMediaAsset
}

interface CmsProducerSummary {
    id: string
    slug?: string
    name?: string
    shortDescription?: string
    description?: string
    story?: string
    farmName?: string
    region?: string
    department?: string
    city?: string
    country?: string
    altitudeMeters?: number
    latitude?: number
    longitude?: number
    displayOrder?: number
    isActive: boolean
    publishedAt?: string | null
    mainMedia?: CmsProducerMedia | null
    createdAt?: string
    updatedAt?: string
}

interface CmsProducerDetail extends CmsProducerSummary {
    translations?: Array<{
        id: string
        languageId: string
        languageCode: string
        slug?: string
        name?: string
        shortDescription?: string
        description?: string
        story?: string
        farmName?: string
        region?: string
        department?: string
        city?: string
        country?: string
        createdAt: string
        updatedAt: string
    }>
    mediaItems?: CmsProducerMedia[]
    createdBy?: string
    updatedBy?: string
}

type ProducerMediaRole = "MAIN_IMAGE" | "BANNER_IMAGE" | "STORY_VIDEO"

function formatDate(value?: string) {
    if (!value) {
        return ""
    }

    return new Intl.DateTimeFormat("es-BO", {
        month: "long",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date(value))
}

function mapStatusFromApi(value?: string | null): ProducerStatus {
    return value ? "published" : "draft"
}

function mapMediaAsset(mediaItem?: CmsProducerMedia | null): ProducerImage | null {
    const media = mediaItem?.media

    if (!media?.url) {
        return null
    }

    const mediaType = media.mediaType === "VIDEO" ? "VIDEO" : "IMAGE"

    return {
        id: mediaItem?.id,
        mediaAssetId: media.id,
        mediaType,
        name:
            media.originalFileName ||
            media.fileName ||
            media.altText ||
            (mediaType === "VIDEO" ? "Video del productor" : "Imagen del productor"),
        dimensions:
            mediaType === "VIDEO"
                ? "Video cargado"
                : media.width && media.height
                    ? `${media.width} x ${media.height}`
                    : "Imagen cargada",
        size: media.sizeBytes
            ? `${Math.max(1, Math.round(media.sizeBytes / 1024))} kB`
            : "Tamaño no disponible",
        url: media.url,
    }
}

function getMediaByRole(
    producer: CmsProducerSummary | CmsProducerDetail,
    role: ProducerMediaRole,
): ProducerImage | null {
    if ("mediaItems" in producer) {
        const mediaItem = producer.mediaItems?.find((item) => item.mediaRole === role)
        return mapMediaAsset(mediaItem)
    }

    if (role === "MAIN_IMAGE") {
        return mapMediaAsset(producer.mainMedia)
    }

    return null
}

function mapProducerFromApi(producer: CmsProducerSummary | CmsProducerDetail): ProducerRecord {
    const spanishTranslation =
        "translations" in producer
            ? producer.translations?.find((translation) => translation.languageCode === "es")
            : null

    return {
        id: producer.id,
        slug: {
            en: producer.slug || "",
            es: spanishTranslation?.slug || "",
        },
        name: {
            en: producer.name || "",
            es: spanishTranslation?.name || "",
        },
        shortDescription: {
            en: producer.shortDescription || "",
            es: spanishTranslation?.shortDescription || "",
        },
        description: {
            en: producer.description || "",
            es: spanishTranslation?.description || "",
        },
        story: {
            en: producer.story || "",
            es: spanishTranslation?.story || "",
        },
        farmName: {
            en: producer.farmName || "",
            es: spanishTranslation?.farmName || "",
        },
        region: {
            en: producer.region || "",
            es: spanishTranslation?.region || "",
        },
        department: {
            en: producer.department || "",
            es: spanishTranslation?.department || "",
        },
        city: {
            en: producer.city || "",
            es: spanishTranslation?.city || "",
        },
        country: {
            en: producer.country || "",
            es: spanishTranslation?.country || "",
        },
        altitudeMeters: String(producer.altitudeMeters ?? ""),
        latitude: String(producer.latitude ?? ""),
        longitude: String(producer.longitude ?? ""),
        displayOrder: String(producer.displayOrder ?? 0),
        isActive: producer.isActive,
        status: mapStatusFromApi(producer.publishedAt),
        mainImage: getMediaByRole(producer, "MAIN_IMAGE"),
        bannerImage: getMediaByRole(producer, "BANNER_IMAGE"),
        storyVideo: getMediaByRole(producer, "STORY_VIDEO"),
        createdAt: formatDate(producer.createdAt),
        updatedAt: formatDate(producer.updatedAt),
    }
}

function createProducerRequest(payload: ProducerPayload) {
    return {
        slug: payload.slug.en,
        name: payload.name.en,
        shortDescription: payload.shortDescription.en,
        description: payload.description.en,
        story: payload.story.en,
        farmName: payload.farmName.en,
        region: payload.region.en,
        department: payload.department.en,
        city: payload.city.en,
        country: payload.country.en,
        altitudeMeters: Number(payload.altitudeMeters || 0),
        latitude: payload.latitude ? Number(payload.latitude) : null,
        longitude: payload.longitude ? Number(payload.longitude) : null,
        displayOrder: Number(payload.displayOrder || 0),
        isActive: payload.isActive,
    }
}

function createProducerTranslationRequest(payload: ProducerPayload) {
    return {
        slug: payload.slug.es,
        name: payload.name.es,
        shortDescription: payload.shortDescription.es,
        description: payload.description.es,
        story: payload.story.es,
        farmName: payload.farmName.es,
        region: payload.region.es,
        department: payload.department.es,
        city: payload.city.es,
        country: payload.country.es,
    }
}

async function uploadProducerMediaAsset(file: File) {
    const formData = new FormData()
    formData.append("file", file)

    const response = await apiClient.post<ApiResponse<CmsMediaAsset>>(
        "/api/v1/cms/media/assets/upload",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        },
    )

    return response.data.data
}

async function uploadProducerMedia(
    producerId: string,
    media: ProducerImage | null,
    mediaRole: ProducerMediaRole,
) {
    if (!media?.file) {
        return
    }

    const mediaAsset = await uploadProducerMediaAsset(media.file)

    await attachProducerMedia(producerId, mediaAsset.id, mediaRole)
}

async function uploadProducerMediaItems(producerId: string, payload: ProducerPayload) {
    await uploadProducerMedia(producerId, payload.mainImage, "MAIN_IMAGE")
    await uploadProducerMedia(producerId, payload.bannerImage, "BANNER_IMAGE")
    await uploadProducerMedia(producerId, payload.storyVideo, "STORY_VIDEO")
}

async function rollbackCreatedProducer(producerId: string) {
    try {
        await deleteProducer(producerId)
    } catch { //si falla elrollback, no hacemos nada ya que el error original es más relevante para el usuario

    }
}

export function mapProducerToPayload(producer: ProducerRecord): ProducerPayload {
    return {
        slug: producer.slug,
        name: producer.name,
        shortDescription: producer.shortDescription,
        description: producer.description,
        story: producer.story,
        farmName: producer.farmName,
        region: producer.region,
        department: producer.department,
        city: producer.city,
        country: producer.country,
        altitudeMeters: producer.altitudeMeters,
        latitude: producer.latitude,
        longitude: producer.longitude,
        displayOrder: producer.displayOrder,
        isActive: producer.isActive,
        status: producer.status,
        mainImage: producer.mainImage,
        bannerImage: producer.bannerImage,
        storyVideo: producer.storyVideo,
    }
}

export async function getProducers() {
    const response = await apiClient.get<ApiResponse<ApiPage<CmsProducerSummary>>>(
        "/api/v1/cms/producers",
        {
            params: {
                page: 0,
                size: 100,
                sortBy: "displayOrder",
                sortDir: "asc",
            },
        },
    )

    const producers = response.data.data.items

    const detailedProducers = await Promise.all(
        producers.map(async (producer) => {
            try {
                return await getProducerById(producer.id)
            } catch {
                return mapProducerFromApi(producer)
            }
        }),
    )

    return detailedProducers
}

export async function getProducerById(id: string) {
    const response = await apiClient.get<ApiResponse<CmsProducerDetail>>(
        `/api/v1/cms/producers/${id}`,
    )

    return mapProducerFromApi(response.data.data)
}

export async function createProducer(payload: ProducerPayload) {
    let createdProducerId = ""

    try {
        const response = await apiClient.post<ApiResponse<CmsProducerDetail>>(
            "/api/v1/cms/producers",
            createProducerRequest(payload),
        )

        const producer = response.data.data
        createdProducerId = producer.id

        await apiClient.put(
            `/api/v1/cms/producers/${producer.id}/translations/es`,
            createProducerTranslationRequest(payload),
        )

        await uploadProducerMediaItems(producer.id, payload)

        return getProducerById(producer.id)
    } catch (error) {
        if (createdProducerId) {
            await rollbackCreatedProducer(createdProducerId)
        }

        throw error
    }
}

export async function updateProducer(id: string, payload: ProducerPayload) {
    await apiClient.put<ApiResponse<CmsProducerDetail>>(
        `/api/v1/cms/producers/${id}`,
        createProducerRequest(payload),
    )

    await apiClient.put(
        `/api/v1/cms/producers/${id}/translations/es`,
        createProducerTranslationRequest(payload),
    )

    await uploadProducerMediaItems(id, payload)

    return getProducerById(id)
}

export async function deleteProducer(id: string) {
    await apiClient.delete(`/api/v1/cms/producers/${id}`)
}

export async function publishProducer(id: string) {
    const response = await apiClient.patch<ApiResponse<CmsProducerDetail>>(
        `/api/v1/cms/producers/${id}/publish`,
    )

    return mapProducerFromApi(response.data.data)
}

export async function unpublishProducer(id: string) {
    const response = await apiClient.patch<ApiResponse<CmsProducerDetail>>(
        `/api/v1/cms/producers/${id}/unpublish`,
    )

    return mapProducerFromApi(response.data.data)
}

export async function attachProducerMedia(
    producerId: string,
    mediaAssetId: string,
    mediaRole: ProducerMediaRole,
) {
    const response = await apiClient.post(
        `/api/v1/cms/producers/${producerId}/media`,
        {
            mediaAssetId,
            mediaRole,
            displayOrder:
                mediaRole === "MAIN_IMAGE"
                    ? 0
                    : mediaRole === "BANNER_IMAGE"
                        ? 1
                        : 2,
            isActive: true,
        },
    )

    return response.data
}

export async function removeProducerMedia(producerId: string, producerMediaId: string) {
    await apiClient.delete(`/api/v1/cms/producers/${producerId}/media/${producerMediaId}`)
}