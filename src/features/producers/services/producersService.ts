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
    farmName?: string
    region?: string
    department?: string
    country?: string
    displayOrder?: number
    isActive: boolean
    isPublished?: boolean
    publishedAt?: string | null
    mainMedia?: CmsProducerMedia | null
    createdAt?: string
    updatedAt?: string
}

interface CmsProducerDetail extends CmsProducerSummary {
    description?: string
    story?: string
    city?: string
    websiteUrl?: string
    instagramUrl?: string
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

export type ProducerMediaRole = "PROFILE_IMAGE" | "BANNER_IMAGE"

export interface ProducerListParams {
    search?: string
    isActive?: boolean
    isPublished?: boolean
    page?: number
    size?: number
    sortBy?: string
    sortDir?: "asc" | "desc"
}

export interface ProducerPage {
    items: ProducerRecord[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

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

function mapStatusFromApi(
    isPublished?: boolean,
    publishedAt?: string | null,
): ProducerStatus {
    return (isPublished ?? Boolean(publishedAt)) ? "published" : "draft"
}

function mapMediaAsset(mediaItem?: CmsProducerMedia | null): ProducerImage | null {
    const media = mediaItem?.media

    if (!media?.url) {
        return null
    }

    return {
        id: mediaItem?.id,
        mediaAssetId: media.id,
        name:
            media.originalFileName ||
            media.fileName ||
            media.altText ||
            "Imagen del productor",
        dimensions:
            media.width && media.height
                ? `${media.width} x ${media.height}`
                : "Imagen cargada",
        size: media.sizeBytes
            ? `${Math.max(1, Math.round(media.sizeBytes / 1024))} kB`
            : "Tamaño no disponible",
        url: media.url,
    }
}

function getMainImage(
    producer: CmsProducerSummary | CmsProducerDetail,
): ProducerImage | null {
    if ("mediaItems" in producer) {
        const profileImage = producer.mediaItems?.find(
            (item) => item.mediaRole === "PROFILE_IMAGE",
        )
        const legacyMainImage = producer.mediaItems?.find(
            (item) => item.mediaRole === "MAIN_IMAGE",
        )

        return mapMediaAsset(profileImage || legacyMainImage)
    }

    return mapMediaAsset(producer.mainMedia)
}

function getBannerImage(
    producer: CmsProducerSummary | CmsProducerDetail,
): ProducerImage | null {
    if (!("mediaItems" in producer)) {
        return null
    }

    const bannerImage = producer.mediaItems?.find(
        (item) => item.mediaRole === "BANNER_IMAGE",
    )

    return mapMediaAsset(bannerImage)
}

function mapProducerFromApi(
    producer: CmsProducerSummary | CmsProducerDetail,
): ProducerRecord {
    const spanishTranslation =
        "translations" in producer
            ? producer.translations?.find(
                (translation) => translation.languageCode.toLowerCase() === "es",
            )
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
            en: "description" in producer ? producer.description || "" : "",
            es: spanishTranslation?.description || "",
        },
        story: {
            en: "story" in producer ? producer.story || "" : "",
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
            en: "city" in producer ? producer.city || "" : "",
            es: spanishTranslation?.city || "",
        },
        country: {
            en: producer.country || "",
            es: spanishTranslation?.country || "",
        },
        websiteUrl:
            "websiteUrl" in producer ? producer.websiteUrl || "" : "",
        instagramUrl:
            "instagramUrl" in producer ? producer.instagramUrl || "" : "",
        displayOrder: String(producer.displayOrder ?? 0),
        isActive: producer.isActive,
        status: mapStatusFromApi(producer.isPublished, producer.publishedAt),
        mainImage: getMainImage(producer),
        bannerImage: getBannerImage(producer),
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
        websiteUrl: payload.websiteUrl,
        instagramUrl: payload.instagramUrl,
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
        websiteUrl: producer.websiteUrl,
        instagramUrl: producer.instagramUrl,
        displayOrder: producer.displayOrder,
        isActive: producer.isActive,
        status: producer.status,
        mainImage: producer.mainImage,
        bannerImage: producer.bannerImage,
    }
}

export async function getProducers(
    params: ProducerListParams = {},
): Promise<ProducerPage> {
    const response = await apiClient.get<ApiResponse<ApiPage<CmsProducerSummary>>>(
        "/api/v1/cms/producers",
        {
            params: {
                search: params.search?.trim() || undefined,
                isActive: params.isActive,
                isPublished: params.isPublished,
                page: params.page ?? 0,
                size: params.size ?? 10,
                sortBy: params.sortBy || "displayOrder",
                sortDir: params.sortDir || "asc",
            },
        },
    )

    const page = response.data.data

    return {
        ...page,
        items: page.items.map(mapProducerFromApi),
    }
}

export async function getProducerById(id: string) {
    const response = await apiClient.get<ApiResponse<CmsProducerDetail>>(
        `/api/v1/cms/producers/${id}`,
    )

    return mapProducerFromApi(response.data.data)
}

export async function createProducer(payload: ProducerPayload) {
    const response = await apiClient.post<ApiResponse<CmsProducerDetail>>(
        "/api/v1/cms/producers",
        createProducerRequest(payload),
    )

    return mapProducerFromApi(response.data.data)
}

export async function updateProducer(id: string, payload: ProducerPayload) {
    const response = await apiClient.put<ApiResponse<CmsProducerDetail>>(
        `/api/v1/cms/producers/${id}`,
        createProducerRequest(payload),
    )

    return mapProducerFromApi(response.data.data)
}

export async function updateProducerSpanishTranslation(
    id: string,
    payload: ProducerPayload,
) {
    await apiClient.put(
        `/api/v1/cms/producers/${id}/translations/es`,
        createProducerTranslationRequest(payload),
    )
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
    const response = await apiClient.post<ApiResponse<CmsProducerMedia>>(
        `/api/v1/cms/producers/${producerId}/media`,
        {
            mediaAssetId,
            mediaRole,
            displayOrder: mediaRole === "PROFILE_IMAGE" ? 0 : 1,
            isActive: true,
        },
    )

    return response.data.data
}

export async function removeProducerMedia(
    producerId: string,
    producerMediaId: string,
) {
    await apiClient.delete(
        `/api/v1/cms/producers/${producerId}/media/${producerMediaId}`,
    )
}

export async function replaceProducerMedia(
    producerId: string,
    previousImage: ProducerImage | null,
    nextImage: ProducerImage | null,
    mediaRole: ProducerMediaRole,
) {
    if (!nextImage?.file) {
        if (!nextImage && previousImage?.id) {
            await removeProducerMedia(producerId, previousImage.id)
        }

        return
    }

    const mediaAsset = await uploadProducerMediaAsset(nextImage.file)

    if (previousImage?.id) {
        await removeProducerMedia(producerId, previousImage.id)
    }

    try {
        await attachProducerMedia(producerId, mediaAsset.id, mediaRole)
    } catch (error) {
        if (previousImage?.mediaAssetId) {
            try {
                await attachProducerMedia(
                    producerId,
                    previousImage.mediaAssetId,
                    mediaRole,
                )
            } catch {
                throw error
            }
        }

        throw error
    }
}