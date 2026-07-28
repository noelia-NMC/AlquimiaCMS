import { apiClient } from "../../../services/apiClient"
import type {
    ApiMaybeResponse,
    ApiResponse,
    CmsPage,
    PageDetail,
    PageTypeLevel,
} from "../types/page.types"
import {
    createPagePathFromName,
    createPageTitleFromName,
    unwrapApiData,
} from "../utils/pageApiHelpers"
import type { ApiBuilderPage } from "../utils/pageMappers"
import {
    mapApiPageSections,
    mapApiPageToCmsPage,
} from "../utils/pageMappers"
import {
    getPageStatuses,
    getStatusIdByPageStatus,
    getStatusLabel,
} from "./pageStatusService"

export interface CreatePagePayload {
    path: string
    name: string
    statusId: string
    title: string
    description: string
    typeLevel: PageTypeLevel
    images?: unknown[]
    actions?: unknown[]
}

export type UpdatePagePayload = CreatePagePayload

export interface PageTranslationPayload {
    title?: string
    description?: string
}

const cmsHeaders = {
    "X-User": "system",
}

function createLangParams(lang?: string) {
    const normalizedLang = lang?.trim().toLowerCase()

    if (!normalizedLang) {
        return undefined
    }

    return {
        lang: normalizedLang,
    }
}

function createPageBody(payload: CreatePagePayload) {
    const body: Record<string, unknown> = {
        path: payload.path.trim(),
        name: payload.name.trim(),
        statusId: payload.statusId,
        title: payload.title.trim(),
        description: payload.description.trim(),
        typeLevel: payload.typeLevel,
    }

    if (Array.isArray(payload.images) && payload.images.length > 0) {
        body.images = payload.images
    }

    if (Array.isArray(payload.actions) && payload.actions.length > 0) {
        body.actions = payload.actions
    }

    return body
}

export async function getPages(): Promise<CmsPage[]> {
    const response = await apiClient.get<ApiResponse<ApiBuilderPage[]>>(
        "/api/v1/builder-site/pages",
        {
            headers: cmsHeaders,
        },
    )

    return (response.data.data ?? [])
        .map(mapApiPageToCmsPage)
        .sort((firstPage, secondPage) => {
            return firstPage.name.localeCompare(secondPage.name)
        })
}

export async function getPageById(
    id: string,
    lang?: string,
): Promise<PageDetail> {
    const response = await apiClient.get<ApiResponse<ApiBuilderPage>>(
        `/api/v1/builder-site/pages/${id}`,
        {
            headers: cmsHeaders,
            params: createLangParams(lang),
        },
    )

    const rawPage = response.data.data

    return {
        page: mapApiPageToCmsPage(rawPage),
        sections: mapApiPageSections(rawPage),
        rawPage,
    }
}

export async function createPage(payload: CreatePagePayload) {
    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderPage>>(
        "/api/v1/builder-site/pages",
        createPageBody(payload),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiPageToCmsPage(unwrapApiData(response.data))
}

export async function updatePage(id: string, payload: UpdatePagePayload) {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderPage>>(
        `/api/v1/builder-site/pages/${id}`,
        createPageBody(payload),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiPageToCmsPage(unwrapApiData(response.data))
}

export async function deletePage(id: string) {
    await apiClient.delete(`/api/v1/builder-site/pages/${id}`, {
        headers: cmsHeaders,
    })
}

export async function publishPage(id: string) {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderPage>>(
        `/api/v1/builder-site/pages/${id}/publish`,
        undefined,
        {
            headers: cmsHeaders,
        },
    )

    return mapApiPageToCmsPage(unwrapApiData(response.data))
}

export async function getPageTranslations(id: string) {
    const response = await apiClient.get<ApiResponse<unknown[]>>(
        `/api/v1/builder-site/pages/${id}/translations`,
        {
            headers: cmsHeaders,
        },
    )

    return response.data.data ?? []
}

export async function upsertPageTranslation(
    id: string,
    langCode: string,
    payload: PageTranslationPayload,
) {
    const body: Record<string, unknown> = {}

    if (payload.title !== undefined) {
        body.title = payload.title.trim()
    }

    if (payload.description !== undefined) {
        body.description = payload.description.trim()
    }

    const response = await apiClient.put<ApiResponse<unknown>>(
        `/api/v1/builder-site/pages/${id}/translations/${langCode}`,
        body,
        {
            headers: cmsHeaders,
        },
    )

    return response.data.data
}

export {
    createPagePathFromName,
    createPageTitleFromName,
    getPageStatuses,
    getStatusIdByPageStatus,
    getStatusLabel,
}