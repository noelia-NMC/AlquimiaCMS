import { apiClient } from "../../../services/apiClient"
import type {
    OnboardingActionType,
    OnboardingImage,
    OnboardingListParams,
    OnboardingLocalizedContent,
    OnboardingPage,
    OnboardingSlideDraft,
    OnboardingSlideListItem,
    OnboardingSlideRecord,
} from "../types/onboarding.types"
import { createEmptyOnboardingContent } from "../utils/onboardingHelpers"

interface ApiResponse<T> {
    success: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
}

interface ApiPage<T> {
    items?: T[]
    content?: T[]
    page?: number
    number?: number
    size?: number
    totalElements?: number
    totalPages?: number
    first?: boolean
    last?: boolean
}

interface ApiMedia {
    id?: string
    mediaAssetId?: string
    url?: string
    mimeType?: string
    width?: number
    height?: number
    altText?: string
    caption?: string
    isPublic?: boolean
    isActive?: boolean
    media?: ApiMedia
}

interface ApiTranslation {
    languageCode?: string
    title?: string
    description?: string
    primaryActionLabel?: string
    secondaryActionLabel?: string
}

interface ApiAction {
    type?: OnboardingActionType
    label?: string
}

interface ApiSlide {
    id?: string
    slideId?: string
    code?: string
    title?: string
    description?: string
    mainImage?: ApiMedia | null
    mainMedia?: ApiMedia | null
    mainMediaAsset?: ApiMedia | null
    media?: ApiMedia | null
    image?: ApiMedia | null
    mainMediaAssetId?: string | null
    primaryActionType?: OnboardingActionType
    primaryActionLabel?: string
    secondaryActionType?: OnboardingActionType | null
    secondaryActionLabel?: string | null
    primaryAction?: ApiAction | null
    secondaryAction?: ApiAction | null
    displayOrder?: number
    isActive?: boolean
    active?: boolean
    translations?: ApiTranslation[]
    createdAt?: string
    updatedAt?: string
}

interface ApiMediaAsset extends ApiMedia {
    id: string
}

const ONBOARDING_BASE = "/api/v1/cms/app/onboarding"

function mapImage(media?: ApiMedia | null): OnboardingImage | null {
    if (!media) {
        return null
    }

    const source = media.media || media
    const id = source.id || source.mediaAssetId || media.id || media.mediaAssetId

    if (!id) {
        return null
    }

    return {
        id,
        url: source.url || "",
        mimeType: source.mimeType || "image/*",
        width: source.width,
        height: source.height,
        altText: source.altText || "",
        caption: source.caption || "",
        isPublic: source.isPublic,
        isActive: source.isActive,
    }
}

function findMedia(slide: ApiSlide) {
    const media =
        slide.mainImage ||
        slide.mainMedia ||
        slide.mainMediaAsset ||
        slide.media ||
        slide.image

    if (media) {
        const mappedMedia = mapImage(media)

        if (mappedMedia) {
            return mappedMedia
        }
    }

    if (slide.mainMediaAssetId) {
        return mapImage({
            id: slide.mainMediaAssetId,
            url: media?.url,
            mimeType: media?.mimeType,
            width: media?.width,
            height: media?.height,
            altText: media?.altText,
            caption: media?.caption,
            isPublic: media?.isPublic,
            isActive: media?.isActive,
        })
    }

    return null
}

function mapTranslation(translation?: ApiTranslation): OnboardingLocalizedContent {
    return {
        title: translation?.title || "",
        description: translation?.description || "",
        primaryActionLabel: translation?.primaryActionLabel || "",
        secondaryActionLabel: translation?.secondaryActionLabel || "",
    }
}

function getPrimaryActionType(slide: ApiSlide): OnboardingActionType {
    return slide.primaryActionType || slide.primaryAction?.type || "NEXT"
}

function getSecondaryActionType(slide: ApiSlide): OnboardingActionType | null {
    return slide.secondaryActionType || slide.secondaryAction?.type || null
}

function mapSummary(slide: ApiSlide): OnboardingSlideListItem {
    return {
        id: slide.id || slide.slideId || slide.code || "",
        code: slide.code || "SIN_CODIGO",
        title: slide.title || "Sin título",
        description: slide.description || "",
        mainImage: findMedia(slide),
        primaryActionType: getPrimaryActionType(slide),
        primaryActionLabel:
            slide.primaryActionLabel || slide.primaryAction?.label || "",
        secondaryActionType: getSecondaryActionType(slide),
        secondaryActionLabel:
            slide.secondaryActionLabel || slide.secondaryAction?.label || "",
        displayOrder: slide.displayOrder ?? 0,
        isActive: slide.isActive ?? slide.active ?? false,
        createdAt: slide.createdAt || "",
        updatedAt: slide.updatedAt || "",
    }
}

function mapDetail(slide: ApiSlide): OnboardingSlideRecord {
    const englishTranslation = slide.translations?.find(
        (translation) => translation.languageCode?.toLowerCase() === "en",
    )

    return {
        id: slide.id || slide.slideId || "",
        code: slide.code || "",
        contentByLanguage: {
            es: {
                title: slide.title || "",
                description: slide.description || "",
                primaryActionLabel:
                    slide.primaryActionLabel || slide.primaryAction?.label || "",
                secondaryActionLabel:
                    slide.secondaryActionLabel || slide.secondaryAction?.label || "",
            },
            en: englishTranslation
                ? mapTranslation(englishTranslation)
                : createEmptyOnboardingContent(),
        },
        mainImage: findMedia(slide),
        primaryActionType: getPrimaryActionType(slide),
        secondaryActionType: getSecondaryActionType(slide),
        displayOrder: String(slide.displayOrder ?? 0),
        isActive: slide.isActive ?? slide.active ?? false,
        createdAt: slide.createdAt || "",
        updatedAt: slide.updatedAt || "",
    }
}

function createSlideRequest(
    draft: OnboardingSlideDraft,
    mainMediaAssetId?: string,
) {
    const base = draft.contentByLanguage.es

    return {
        code: draft.code.trim(),
        title: base.title.trim(),
        description: base.description.trim(),
        mainMediaAssetId: mainMediaAssetId || draft.mainImage?.id || null,
        primaryActionType: draft.primaryActionType,
        primaryActionLabel: base.primaryActionLabel.trim(),
        secondaryActionType: draft.secondaryActionType,
        secondaryActionLabel: draft.secondaryActionType
            ? base.secondaryActionLabel.trim()
            : null,
        displayOrder: Number(draft.displayOrder),
    }
}

function createTranslationRequest(draft: OnboardingSlideDraft) {
    const translation = draft.contentByLanguage.en

    return {
        title: translation.title.trim() || null,
        description: translation.description.trim() || null,
        primaryActionLabel: translation.primaryActionLabel.trim() || null,
        secondaryActionLabel: draft.secondaryActionType
            ? translation.secondaryActionLabel.trim() || null
            : null,
    }
}

export async function getOnboardingSlides(
    params: OnboardingListParams,
): Promise<OnboardingPage> {
    const response = await apiClient.get<
        ApiResponse<ApiPage<ApiSlide> | ApiSlide[]>
    >(ONBOARDING_BASE, {
        params: {
            search: params.search?.trim() || undefined,
            isActive: params.isActive,
            page: params.page ?? 0,
            size: params.size ?? 10,
            sortBy: params.sortBy || "displayOrder",
            sortDir: params.sortDir || "asc",
        },
    })
    const data = response.data.data

    if (Array.isArray(data)) {
        return {
            items: data.map(mapSummary),
            page: 0,
            size: data.length,
            totalElements: data.length,
            totalPages: data.length ? 1 : 0,
            first: true,
            last: true,
        }
    }

    const items = data.items || data.content || []
    const currentPage = data.page ?? data.number ?? params.page ?? 0
    const size = data.size ?? params.size ?? 10
    const totalElements = data.totalElements ?? items.length
    const totalPages =
        data.totalPages ?? (totalElements ? Math.ceil(totalElements / size) : 0)

    return {
        items: items.map(mapSummary),
        page: currentPage,
        size,
        totalElements,
        totalPages,
        first: data.first ?? currentPage === 0,
        last: data.last ?? currentPage >= totalPages - 1,
    }
}

export async function getOnboardingSlideById(slideId: string) {
    const response = await apiClient.get<ApiResponse<ApiSlide>>(
        `${ONBOARDING_BASE}/${slideId}`,
    )

    return mapDetail(response.data.data)
}

export async function uploadOnboardingImage(draft: OnboardingSlideDraft) {
    if (!draft.imageFile) {
        return draft.mainImage?.id
    }

    const formData = new FormData()
    formData.append("file", draft.imageFile)
    formData.append("folder", "app/onboarding")
    formData.append("altText", draft.contentByLanguage.es.title.trim())
    formData.append("caption", `Onboarding APP - ${draft.code.trim()}`)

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

export async function createOnboardingSlide(
    draft: OnboardingSlideDraft,
    mediaAssetId?: string,
) {
    const response = await apiClient.post<ApiResponse<ApiSlide>>(
        ONBOARDING_BASE,
        createSlideRequest(draft, mediaAssetId),
    )
    const slide = response.data.data
    const slideId = slide.id || slide.slideId

    if (!slideId) {
        throw new Error("El backend creó el slide, pero no devolvió su identificador.")
    }

    return slideId
}

export async function updateOnboardingSlide(
    slideId: string,
    draft: OnboardingSlideDraft,
    mediaAssetId?: string,
) {
    await apiClient.put(
        `${ONBOARDING_BASE}/${slideId}`,
        createSlideRequest(draft, mediaAssetId),
    )
}

export async function updateOnboardingTranslation(
    slideId: string,
    draft: OnboardingSlideDraft,
) {
    await apiClient.put(
        `${ONBOARDING_BASE}/${slideId}/translations/en`,
        createTranslationRequest(draft),
    )
}

export async function deleteOnboardingTranslation(slideId: string) {
    await apiClient.delete(`${ONBOARDING_BASE}/${slideId}/translations/en`)
}

export async function activateOnboardingSlide(slideId: string) {
    await apiClient.patch(`${ONBOARDING_BASE}/${slideId}/active`)
}

export async function deactivateOnboardingSlide(slideId: string) {
    await apiClient.patch(`${ONBOARDING_BASE}/${slideId}/inactive`)
}

export async function deleteOnboardingSlide(slideId: string) {
    await apiClient.delete(`${ONBOARDING_BASE}/${slideId}`)
}
