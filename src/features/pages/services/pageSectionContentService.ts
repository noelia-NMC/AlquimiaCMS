import { apiClient } from "../../../services/apiClient"
import type {
    ApiMaybeResponse,
    ApiResponse,
    BuilderAction,
    BuilderImage,
    BuilderTexts,
    CmsPage,
    PageSection,
    PageTypeLevel,
} from "../types/page.types"
import {
    removeEmptyValues,
    unwrapApiData,
} from "../utils/pageApiHelpers"
import type {
    ApiBuilderAction,
    ApiBuilderImage,
    ApiBuilderSection,
} from "../utils/pageMappers"
import {
    mapApiAction,
    mapApiImage,
    mapApiSectionToPageSection,
} from "../utils/pageMappers"

interface PageSectionContentPayload {
    name: string
    title: string
    description: string
    displayTypeId?: string
    displayOrder: number
    isVisible: boolean
    typeLevel: PageTypeLevel
    texts?: BuilderTexts
}

interface PageCardContentPayload {
    title: string
    subtitle: string
    content: string
    displayOrder: number
    isVisible: boolean
}

interface PageCardTranslationPayload {
    title: string
    subtitle: string
    content: string
}

interface PageActionContentPayload {
    label: string
    url: string
    displayOrder: number
    actionTypeId?: string
    linkTypeId?: string
    linkTargetId?: string
}

interface PageActionTranslationPayload {
    label: string
}

interface PageMediaContentPayload {
    url: string
    altText: string
    caption: string
    displayOrder: number
    imageRoleId?: string
}

interface MediaOwnerPayload {
    pageId?: string
    sectionId?: string
    cardId?: string
}

interface UploadMediaPayload extends MediaOwnerPayload {
    file: File
    altText: string
    caption: string
    imageRoleId?: string
    displayOrder: number
}

interface CreateActionPayload extends MediaOwnerPayload {
    label: string
    labelEs?: string
    url: string
    actionTypeId?: string
    linkTypeId?: string
    linkTargetId?: string
    displayOrder: number
}

interface ApiTranslation {
    id?: string
    languageCode?: string
    language?: string
    languageName?: string
    title?: string
    subtitle?: string
    content?: string
    label?: string
}

const cmsHeaders = {
    "X-User": "system",
}

function getLanguageCode(translation: ApiTranslation) {
    return String(translation.languageCode ?? translation.language ?? "").toLowerCase()
}

function createActionBody(payload: PageActionContentPayload | CreateActionPayload) {
    return {
        label: payload.label.trim(),
        url: payload.url.trim(),
        displayOrder: payload.displayOrder,
        ...(payload.actionTypeId ? { actionTypeId: payload.actionTypeId } : {}),
        ...(payload.linkTypeId ? { linkTypeId: payload.linkTypeId } : {}),
        ...(payload.linkTargetId ? { linkTargetId: payload.linkTargetId } : {}),
    }
}

function createOwnerParams(owner: MediaOwnerPayload) {
    return removeEmptyValues({
        pageId: owner.pageId,
        sectionId: owner.sectionId,
        cardId: owner.cardId,
    })
}

function createSectionTexts(payload: PageSectionContentPayload): BuilderTexts {
    const title = payload.title.trim()
    const description = payload.description.trim()

    return {
        ...payload.texts,
        default: {
            ...payload.texts?.default,
            title,
            description,
        },
    }
}

function createSectionBody(payload: PageSectionContentPayload) {
    return {
        name: payload.name.trim(),
        title: payload.title.trim(),
        description: payload.description.trim(),
        displayOrder: payload.displayOrder,
        isVisible: payload.isVisible,
        typeLevel: payload.typeLevel,
        texts: createSectionTexts(payload),
        ...(payload.displayTypeId ? { displayTypeId: payload.displayTypeId } : {}),
    }
}

function createCardBody(payload: PageCardContentPayload) {
    const title = payload.title.trim()
    const subtitle = payload.subtitle.trim()
    const content = payload.content.trim()

    return {
        displayOrder: payload.displayOrder,
        isVisible: payload.isVisible,
        texts: {
            default: {
                title,
                subtitle,
                content,
            },
        },
    }
}

export async function getPublicSectionContent(
    sectionId: string,
    page?: Pick<CmsPage, "id" | "name">,
): Promise<PageSection> {
    const response = await apiClient.get<ApiResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${sectionId}`,
        {
            headers: cmsHeaders,
        },
    )

    return mapApiSectionToPageSection(response.data.data, {
        id: page?.id ?? "",
        name: page?.name ?? "Página",
    })
}

export async function updatePageSectionContent(
    section: PageSection,
    payload: PageSectionContentPayload,
): Promise<PageSection> {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${section.id}`,
        createSectionBody(payload),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiSectionToPageSection(unwrapApiData(response.data), {
        id: section.pageId,
        name: section.pageName,
    })
}

export async function updatePageCardContent(
    cardId: string,
    payload: PageCardContentPayload,
) {
    const response = await apiClient.put<ApiResponse<unknown>>(
        `/api/v1/builder-site/cards/${cardId}`,
        createCardBody(payload),
        {
            headers: cmsHeaders,
        },
    )

    return response.data.data
}

export async function getPageCardTranslations(cardId: string) {
    const response = await apiClient.get<ApiResponse<ApiTranslation[]>>(
        `/api/v1/builder-site/cards/${cardId}/translations`,
        {
            headers: cmsHeaders,
        },
    )

    return response.data.data ?? []
}

export async function getPageCardTranslationByLanguage(
    cardId: string,
    langCode: string,
) {
    const translations = await getPageCardTranslations(cardId)

    return (
        translations.find(
            (translation) => getLanguageCode(translation) === langCode.toLowerCase(),
        ) ?? null
    )
}

export async function upsertPageCardTranslation(
    cardId: string,
    langCode: string,
    payload: PageCardTranslationPayload,
) {
    const response = await apiClient.put<ApiResponse<unknown>>(
        `/api/v1/builder-site/cards/${cardId}/translations/${langCode}`,
        {
            title: payload.title.trim(),
            subtitle: payload.subtitle.trim(),
            content: payload.content.trim(),
        },
        {
            headers: cmsHeaders,
        },
    )

    return response.data.data
}

export async function createPageAction(
    payload: CreateActionPayload,
): Promise<BuilderAction> {
    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderAction>>(
        "/api/cms/actions",
        createActionBody(payload),
        {
            params: createOwnerParams({
                pageId: payload.pageId,
                sectionId: payload.sectionId,
                cardId: payload.cardId,
            }),
            headers: cmsHeaders,
        },
    )

    const action = mapApiAction(unwrapApiData(response.data))

    if (payload.labelEs?.trim()) {
        await upsertPageActionTranslation(action.id, "es", {
            label: payload.labelEs,
        })
    }

    return action
}

export async function updatePageActionContent(
    actionId: string,
    payload: PageActionContentPayload,
) {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderAction>>(
        `/api/cms/actions/${actionId}`,
        createActionBody(payload),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiAction(unwrapApiData(response.data))
}

export async function deletePageAction(actionId: string) {
    await apiClient.delete(`/api/cms/actions/${actionId}`, {
        headers: cmsHeaders,
    })
}

export async function getPageActionTranslations(actionId: string) {
    const response = await apiClient.get<ApiResponse<ApiTranslation[]>>(
        `/api/cms/actions/${actionId}/translations`,
        {
            headers: cmsHeaders,
        },
    )

    return response.data.data ?? []
}

export async function getPageActionTranslationByLanguage(
    actionId: string,
    langCode: string,
) {
    const translations = await getPageActionTranslations(actionId)

    return (
        translations.find(
            (translation) => getLanguageCode(translation) === langCode.toLowerCase(),
        ) ?? null
    )
}

export async function upsertPageActionTranslation(
    actionId: string,
    langCode: string,
    payload: PageActionTranslationPayload,
) {
    const response = await apiClient.put<ApiResponse<unknown>>(
        `/api/cms/actions/${actionId}/translations/${langCode}`,
        {
            label: payload.label.trim(),
        },
        {
            headers: cmsHeaders,
        },
    )

    return response.data.data
}

export async function updatePageMediaContent(
    mediaId: string,
    payload: PageMediaContentPayload,
) {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderImage>>(
        `/api/cms/images/${mediaId}`,
        removeEmptyValues({
            url: payload.url.trim(),
            altText: payload.altText.trim(),
            caption: payload.caption.trim(),
            imageRoleId: payload.imageRoleId,
            displayOrder: payload.displayOrder,
        }),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiImage(unwrapApiData(response.data))
}

export async function uploadPageMedia(
    payload: UploadMediaPayload,
): Promise<BuilderImage> {
    const formData = new FormData()

    formData.append("file", payload.file)

    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderImage>>(
        "/api/cms/media/upload",
        formData,
        {
            params: removeEmptyValues({
                altText: payload.altText.trim(),
                caption: payload.caption.trim(),
                imageRoleId: payload.imageRoleId,
                displayOrder: payload.displayOrder,
                pageId: payload.pageId,
                sectionId: payload.sectionId,
                cardId: payload.cardId,
            }),
            headers: {
                ...cmsHeaders,
                "Content-Type": "multipart/form-data",
            },
        },
    )

    return mapApiImage(unwrapApiData(response.data))
}

export async function uploadPageReplacementMedia(
    payload: UploadMediaPayload,
): Promise<BuilderImage> {
    return uploadPageMedia(payload)
}

export async function deletePageMedia(mediaId: string) {
    await apiClient.delete(`/api/cms/images/${mediaId}`, {
        headers: cmsHeaders,
    })
}