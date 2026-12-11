import { apiClient } from "../../../services/apiClient"
import type {
    ProducerImage,
    ProducerPayload,
    ProducerRecord,
    ProducerMediaRole,
    ProducerProductRecord,
    ProducerProductsPage,
    ProducerSectionSettings,
    ProducerSectionSettingsPayload,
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
    durationSeconds?: number
    posterUrl?: string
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
    altitudeMasl?: number
    latitude?: number
    longitude?: number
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

interface CmsProducerProduct {
    id: string
    primaryCategorySlug?: string
    primaryCategoryName?: string
    producerId?: string | null
    producerName?: string | null
    slug?: string
    sku?: string | null
    name?: string
    productType?: string
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED"
    regularPrice?: number
    currencyCode?: string
    inventoryQuantity?: number
    displayOrder?: number
}

export interface ProducerListParams {
    search?: string
    isActive?: boolean
    isPublished?: boolean
    page?: number
    size?: number
    sortBy?: string
    sortDir?: "asc" | "desc"
}

export interface ProducerProductListParams {
    search?: string
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED"
    productType?: string
    isFeatured?: boolean
    page?: number
    size?: number
    sortBy?:
        | "displayOrder"
        | "name"
        | "regularPrice"
        | "inventoryQuantity"
        | "createdAt"
        | "updatedAt"
        | "publishedAt"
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
        mediaRole: mediaItem?.mediaRole as ProducerMediaRole | undefined,
        mediaType: media.mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
        displayOrder: mediaItem?.displayOrder ?? 0,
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
        posterUrl: media.posterUrl,
    }
}

function getMediaByRole(
    producer: CmsProducerSummary | CmsProducerDetail,
    role: ProducerMediaRole,
): ProducerImage | null {
    if ("mediaItems" in producer) {
        const mediaItem = producer.mediaItems?.find(
            (item) => item.isActive !== false && item.mediaRole === role,
        )

        return mapMediaAsset(mediaItem)
    }

    if (
        role === "MAIN_IMAGE" ||
        (role === "PROFILE_IMAGE" && producer.mainMedia?.mediaRole === role)
    ) {
        return mapMediaAsset(producer.mainMedia)
    }

    return null
}

function getGalleryImages(
    producer: CmsProducerSummary | CmsProducerDetail,
): ProducerImage[] {
    if (!("mediaItems" in producer)) {
        return []
    }

    return (producer.mediaItems || [])
        .filter(
            (item) =>
                item.isActive !== false && item.mediaRole === "GALLERY_IMAGE",
        )
        .sort((first, second) => first.displayOrder - second.displayOrder)
        .map(mapMediaAsset)
        .filter((image): image is ProducerImage => image !== null)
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
        altitudeMasl:
            "altitudeMasl" in producer && producer.altitudeMasl !== undefined
                ? String(producer.altitudeMasl)
                : "",
        latitude:
            "latitude" in producer && producer.latitude !== undefined
                ? String(producer.latitude)
                : "",
        longitude:
            "longitude" in producer && producer.longitude !== undefined
                ? String(producer.longitude)
                : "",
        websiteUrl:
            "websiteUrl" in producer ? producer.websiteUrl || "" : "",
        instagramUrl:
            "instagramUrl" in producer ? producer.instagramUrl || "" : "",
        displayOrder: String(producer.displayOrder ?? 0),
        isActive: producer.isActive,
        status: mapStatusFromApi(producer.isPublished, producer.publishedAt),
        mainImage:
            "mediaItems" in producer
                ? getMediaByRole(producer, "MAIN_IMAGE")
                : mapMediaAsset(producer.mainMedia),
        profileImage: getMediaByRole(producer, "PROFILE_IMAGE"),
        bannerImage: getMediaByRole(producer, "BANNER_IMAGE"),
        farmImage: getMediaByRole(producer, "FARM_IMAGE"),
        storyVideo: getMediaByRole(producer, "STORY_VIDEO"),
        galleryImages: getGalleryImages(producer),
        createdAt: formatDate(producer.createdAt),
        updatedAt: formatDate(producer.updatedAt),
    }
}

function mapProducerProductFromApi(
    product: CmsProducerProduct,
): ProducerProductRecord {
    return {
        id: product.id,
        primaryCategorySlug: product.primaryCategorySlug || "",
        primaryCategoryName: product.primaryCategoryName || "Sin categoría",
        producerId: product.producerId ?? null,
        producerName: product.producerName ?? null,
        slug: product.slug || "",
        sku: product.sku ?? null,
        name: product.name || "Producto sin nombre",
        productType: product.productType || "STANDARD",
        status: product.status || "DRAFT",
        regularPrice: Number(product.regularPrice ?? 0),
        currencyCode: product.currencyCode || "BOB",
        inventoryQuantity: Number(product.inventoryQuantity ?? 0),
        displayOrder: Number(product.displayOrder ?? 0),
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
        altitudeMasl: payload.altitudeMasl
            ? Number(payload.altitudeMasl)
            : undefined,
        latitude: payload.latitude ? Number(payload.latitude) : undefined,
        longitude: payload.longitude ? Number(payload.longitude) : undefined,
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

async function uploadProducerMediaAsset(
    file: File,
    mediaRole: ProducerMediaRole,
) {
    const formData = new FormData()
    formData.append("file", file)

    const response = await apiClient.post<ApiResponse<CmsMediaAsset>>(
        "/api/v1/cms/media/assets/upload",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
            params: {
                folder:
                    mediaRole === "GALLERY_IMAGE"
                        ? "producers/gallery"
                        : mediaRole === "STORY_VIDEO"
                            ? "producers/videos"
                            : "producers",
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
        altitudeMasl: producer.altitudeMasl,
        latitude: producer.latitude,
        longitude: producer.longitude,
        websiteUrl: producer.websiteUrl,
        instagramUrl: producer.instagramUrl,
        displayOrder: producer.displayOrder,
        isActive: producer.isActive,
        status: producer.status,
        mainImage: producer.mainImage,
        profileImage: producer.profileImage,
        bannerImage: producer.bannerImage,
        farmImage: producer.farmImage,
        storyVideo: producer.storyVideo,
        galleryImages: producer.galleryImages,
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

export async function getProducerSectionSettings() {
    const response = await apiClient.get<ApiResponse<ProducerSectionSettings>>(
        "/api/v1/cms/producers/section",
    )

    return response.data.data
}

export async function updateProducerSectionSettings(
    payload: ProducerSectionSettingsPayload,
) {
    const response = await apiClient.put<ApiResponse<ProducerSectionSettings>>(
        "/api/v1/cms/producers/section",
        {
            title: payload.title.trim(),
            description: payload.description.trim() || null,
            orderSection: payload.orderSection,
        },
    )

    return response.data.data
}

export async function getProducerProducts(
    producerId: string,
    params: ProducerProductListParams = {},
): Promise<ProducerProductsPage> {
    const response = await apiClient.get<ApiResponse<ApiPage<CmsProducerProduct>>>(
        `/api/v1/cms/producers/${producerId}/products`,
        {
            params: {
                search: params.search?.trim() || undefined,
                status: params.status,
                productType: params.productType,
                isFeatured: params.isFeatured,
                page: params.page ?? 0,
                size: params.size ?? 10,
                sortBy: params.sortBy || "displayOrder",
                sortDir: params.sortDir || "asc",
            },
        },
    )

    return {
        ...response.data.data,
        items: response.data.data.items.map(mapProducerProductFromApi),
    }
}

export async function getProductsForProducerAssignment(
    params: ProducerProductListParams = {},
): Promise<ProducerProductsPage> {
    const response = await apiClient.get<ApiResponse<ApiPage<CmsProducerProduct>>>(
        "/api/v1/cms/products",
        {
            params: {
                search: params.search?.trim() || undefined,
                status: params.status,
                productType: params.productType,
                page: params.page ?? 0,
                size: params.size ?? 20,
                sortBy: params.sortBy || "name",
                sortDir: params.sortDir || "asc",
            },
        },
    )

    return {
        ...response.data.data,
        items: response.data.data.items.map(mapProducerProductFromApi),
    }
}

export async function assignProductToProducer(
    producerId: string,
    productId: string,
) {
    await apiClient.put(
        `/api/v1/cms/producers/${producerId}/products/${productId}`,
    )
}

export async function removeProductFromProducer(
    producerId: string,
    productId: string,
) {
    await apiClient.delete(
        `/api/v1/cms/producers/${producerId}/products/${productId}`,
    )
}

export async function attachProducerMedia(
    producerId: string,
    mediaAssetId: string,
    mediaRole: ProducerMediaRole,
    displayOrder = 0,
) {
    const response = await apiClient.post<ApiResponse<CmsProducerMedia>>(
        `/api/v1/cms/producers/${producerId}/media`,
        {
            mediaAssetId,
            mediaRole,
            displayOrder,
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
    displayOrder = 0,
) {
    if (!nextImage?.file) {
        if (!nextImage && previousImage?.id) {
            await removeProducerMedia(producerId, previousImage.id)
        }

        return
    }

    const mediaAsset = await uploadProducerMediaAsset(nextImage.file, mediaRole)

    if (previousImage?.id) {
        await removeProducerMedia(producerId, previousImage.id)
    }

    try {
        await attachProducerMedia(
            producerId,
            mediaAsset.id,
            mediaRole,
            displayOrder,
        )
    } catch (error) {
        if (previousImage?.mediaAssetId) {
            try {
                await attachProducerMedia(
                    producerId,
                    previousImage.mediaAssetId,
                    mediaRole,
                    previousImage.displayOrder ?? displayOrder,
                )
            } catch {
                throw error
            }
        }

        throw error
    }
}

export async function syncProducerGalleryMedia(
    producerId: string,
    previousImages: ProducerImage[],
    nextImages: ProducerImage[],
) {
    const nextIds = new Set(
        nextImages
            .map((image) => image.id)
            .filter((id): id is string => Boolean(id)),
    )

    const removedImages = previousImages.filter(
        (image) => image.id && !nextIds.has(image.id),
    )

    const newImages = nextImages.filter((image) => image.file)
    const attachedMediaIds: string[] = []

    try {
        for (const image of newImages) {
            if (!image.file) {
                continue
            }

            const mediaAsset = await uploadProducerMediaAsset(
                image.file,
                "GALLERY_IMAGE",
            )
            const displayOrder = nextImages.findIndex(
                (candidate) => candidate === image,
            )
            const attachedMedia = await attachProducerMedia(
                producerId,
                mediaAsset.id,
                "GALLERY_IMAGE",
                displayOrder,
            )

            attachedMediaIds.push(attachedMedia.id)
        }
    } catch (error) {
        for (const attachedMediaId of attachedMediaIds) {
            try {
                await removeProducerMedia(producerId, attachedMediaId)
            } catch {
                continue
            }
        }

        throw error
    }

    for (const image of removedImages) {
        if (image.id) {
            await removeProducerMedia(producerId, image.id)
        }
    }
}
