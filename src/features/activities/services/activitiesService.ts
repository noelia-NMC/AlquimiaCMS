import { apiClient } from "../../../services/apiClient"
import type {
    ActivityDraft,
    ActivityImage,
    ActivityListItem,
    ActivityListParams,
    ActivityLocalizedContent,
    ActivityPage,
    ActivityRecord,
    ActivityStatus,
    ActivityType,
} from "../types/activity.types"
import {
    createEmptyLocalizedContent,
    toApiDateTime,
} from "../utils/activityHelpers"

interface ApiResponse<T> {
    success: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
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

interface ApiMedia {
    id?: string
    url?: string
    mimeType?: string
    width?: number
    height?: number
    altText?: string
    caption?: string
}

interface ApiTranslation {
    languageCode?: string
    title?: string
    shortDescription?: string
    description?: string
    content?: string
    locationName?: string
    locationAddress?: string
    registrationLabel?: string
}

interface ApiActivitySummary {
    id?: string
    activityId?: string
    type?: ActivityType
    slug: string
    title?: string
    shortDescription?: string
    startAt?: string
    endAt?: string
    locationName?: string
    price?: number
    currencyCode?: string
    free?: boolean
    registrationEnabled?: boolean
    isFeatured?: boolean
    displayOrder?: number
    status?: ActivityStatus
    mainImage?: ApiMedia | null
    updatedAt?: string
}

interface ApiActivityDetail extends ApiActivitySummary {
    id: string
    type: ActivityType
    description?: string
    content?: string
    timezone?: string
    locationAddress?: string
    mapsUrl?: string
    registrationLabel?: string
    registrationUrl?: string
    capacity?: number
    publishedAt?: string
    translations?: ApiTranslation[]
    createdAt?: string
}

interface ApiMediaAsset extends ApiMedia {
    id: string
    mediaType?: string
    originalFileName?: string
    fileName?: string
    sizeBytes?: number
}

const ACTIVITIES_BASE = "/api/v1/cms/site/activities"

function mapImage(media?: ApiMedia | null): ActivityImage | null {
    if (!media?.id || !media.url) {
        return null
    }

    return {
        id: media.id,
        url: media.url,
        mimeType: media.mimeType || "image/*",
        width: media.width,
        height: media.height,
        altText: media.altText || "",
        caption: media.caption || "",
    }
}

function toLocalDateTime(value?: string) {
    if (!value) {
        return ""
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return ""
    }

    const parts = new Intl.DateTimeFormat("en-CA", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: "America/La_Paz",
    }).formatToParts(date)
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))

    return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`
}

function mapTranslation(translation?: ApiTranslation): ActivityLocalizedContent {
    return {
        title: translation?.title || "",
        shortDescription: translation?.shortDescription || "",
        description: translation?.description || "",
        content: translation?.content || "",
        locationName: translation?.locationName || "",
        locationAddress: translation?.locationAddress || "",
        registrationLabel: translation?.registrationLabel || "",
    }
}

function mapSummary(
    activity: ApiActivitySummary,
    fallbackType: ActivityType,
): ActivityListItem {
    return {
        id: activity.id || activity.activityId || activity.slug,
        type: activity.type || fallbackType,
        slug: activity.slug,
        title: activity.title || "Sin título",
        shortDescription: activity.shortDescription || "",
        startAt: activity.startAt || "",
        endAt: activity.endAt || "",
        locationName: activity.locationName || "",
        price: Number(activity.price || 0),
        currencyCode: activity.currencyCode || "BOB",
        free: activity.free ?? Number(activity.price || 0) === 0,
        registrationEnabled: activity.registrationEnabled ?? false,
        isFeatured: activity.isFeatured ?? false,
        displayOrder: activity.displayOrder ?? 0,
        status: activity.status || "DRAFT",
        mainImage: mapImage(activity.mainImage),
        updatedAt: activity.updatedAt || "",
    }
}

function mapDetail(activity: ApiActivityDetail): ActivityRecord {
    const englishTranslation = activity.translations?.find(
        (translation) => translation.languageCode?.toLowerCase() === "en",
    )

    return {
        id: activity.id,
        type: activity.type,
        slug: activity.slug,
        contentByLanguage: {
            es: {
                title: activity.title || "",
                shortDescription: activity.shortDescription || "",
                description: activity.description || "",
                content: activity.content || "",
                locationName: activity.locationName || "",
                locationAddress: activity.locationAddress || "",
                registrationLabel: activity.registrationLabel || "",
            },
            en: englishTranslation
                ? mapTranslation(englishTranslation)
                : createEmptyLocalizedContent(),
        },
        mainImage: mapImage(activity.mainImage),
        startAt: toLocalDateTime(activity.startAt),
        endAt: toLocalDateTime(activity.endAt),
        timezone: activity.timezone || "America/La_Paz",
        mapsUrl: activity.mapsUrl || "",
        price: String(activity.price ?? 0),
        currencyCode: activity.currencyCode || "BOB",
        registrationEnabled: activity.registrationEnabled ?? false,
        registrationUrl: activity.registrationUrl || "",
        capacity: activity.capacity === undefined ? "" : String(activity.capacity),
        isFeatured: activity.isFeatured ?? false,
        displayOrder: String(activity.displayOrder ?? 0),
        status: activity.status || "DRAFT",
        publishedAt: activity.publishedAt || "",
        createdAt: activity.createdAt || "",
        updatedAt: activity.updatedAt || "",
    }
}

function createRequest(draft: ActivityDraft, mainMediaAssetId?: string) {
    const baseContent = draft.contentByLanguage.es

    return {
        type: draft.type,
        slug: draft.slug,
        title: baseContent.title,
        shortDescription: baseContent.shortDescription || null,
        description: baseContent.description || null,
        content: baseContent.content || null,
        mainMediaAssetId: mainMediaAssetId || draft.mainImage?.id || null,
        startAt: toApiDateTime(draft.startAt),
        endAt: toApiDateTime(draft.endAt),
        timezone: draft.timezone,
        locationName: baseContent.locationName,
        locationAddress: baseContent.locationAddress,
        mapsUrl: draft.mapsUrl || null,
        price: Number(draft.price || 0),
        currencyCode: draft.currencyCode.toUpperCase(),
        registrationEnabled: draft.registrationEnabled,
        registrationLabel: draft.registrationEnabled
            ? baseContent.registrationLabel
            : null,
        registrationUrl: draft.registrationEnabled
            ? draft.registrationUrl
            : null,
        capacity: draft.capacity ? Number(draft.capacity) : null,
        isFeatured: draft.isFeatured,
        displayOrder: Number(draft.displayOrder || 0),
    }
}

function createTranslationRequest(draft: ActivityDraft) {
    const translation = draft.contentByLanguage.en

    return {
        title: translation.title || null,
        shortDescription: translation.shortDescription || null,
        description: translation.description || null,
        content: translation.content || null,
        locationName: translation.locationName || null,
        locationAddress: translation.locationAddress || null,
        registrationLabel: translation.registrationLabel || null,
    }
}

export async function getActivities(params: ActivityListParams): Promise<ActivityPage> {
    const response = await apiClient.get<ApiResponse<ApiPage<ApiActivitySummary>>>(
        ACTIVITIES_BASE,
        {
            params: {
                search: params.search?.trim() || undefined,
                type: params.type,
                status: params.status,
                isFeatured: params.isFeatured,
                from: params.from,
                to: params.to,
                page: params.page ?? 0,
                size: params.size ?? 10,
                sortBy: params.sortBy || "updatedAt",
                sortDir: params.sortDir || "desc",
            },
        },
    )
    const page = response.data.data

    return {
        ...page,
        items: page.items.map((activity) => mapSummary(activity, params.type)),
    }
}

export async function getActivityById(activityId: string) {
    const response = await apiClient.get<ApiResponse<ApiActivityDetail>>(
        `${ACTIVITIES_BASE}/${activityId}`,
    )

    return mapDetail(response.data.data)
}

export async function uploadActivityImage(draft: ActivityDraft) {
    if (!draft.imageFile) {
        return draft.mainImage?.id
    }

    const baseContent = draft.contentByLanguage.es
    const formData = new FormData()
    formData.append("file", draft.imageFile)
    formData.append("folder", draft.type === "ACADEMY" ? "academy" : "events")
    formData.append("altText", baseContent.title)
    formData.append(
        "caption",
        draft.type === "ACADEMY"
            ? "Imagen principal del curso"
            : "Imagen principal del evento",
    )

    const response = await apiClient.post<ApiResponse<ApiMediaAsset>>(
        "/api/v1/cms/media/assets/upload",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        },
    )

    return response.data.data.id
}

export async function createActivity(draft: ActivityDraft, mediaAssetId?: string) {
    const response = await apiClient.post<ApiResponse<ApiActivityDetail>>(
        ACTIVITIES_BASE,
        createRequest(draft, mediaAssetId),
    )

    return mapDetail(response.data.data)
}

export async function updateActivity(
    activityId: string,
    draft: ActivityDraft,
    mediaAssetId?: string,
) {
    const response = await apiClient.put<ApiResponse<ApiActivityDetail>>(
        `${ACTIVITIES_BASE}/${activityId}`,
        createRequest(draft, mediaAssetId),
    )

    return mapDetail(response.data.data)
}

export async function updateActivityTranslation(
    activityId: string,
    draft: ActivityDraft,
) {
    await apiClient.put(
        `${ACTIVITIES_BASE}/${activityId}/translations/en`,
        createTranslationRequest(draft),
    )
}

export async function deleteActivityTranslation(activityId: string) {
    await apiClient.delete(`${ACTIVITIES_BASE}/${activityId}/translations/en`)
}

export async function changeActivityStatus(
    activityId: string,
    status: ActivityStatus,
) {
    const response = await apiClient.patch<ApiResponse<ApiActivityDetail>>(
        `${ACTIVITIES_BASE}/${activityId}/status`,
        { status },
    )

    return mapDetail(response.data.data)
}

export async function deleteActivity(activityId: string) {
    await apiClient.delete(`${ACTIVITIES_BASE}/${activityId}`)
}
