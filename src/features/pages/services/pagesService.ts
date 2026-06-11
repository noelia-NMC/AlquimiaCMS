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
    title: string
    description: string
}

function createPageBody(payload: CreatePagePayload) {
    return {
        path: payload.path,
        name: payload.name,
        statusId: payload.statusId,
        title: payload.title,
        description: payload.description,
        typeLevel: payload.typeLevel,
        images: payload.images ?? [],
        actions: payload.actions ?? [],
    }
}

export async function getPages(): Promise<CmsPage[]> {
    const response = await apiClient.get<ApiResponse<ApiBuilderPage[]>>(
        "/api/v1/builder-site/pages",
    )

    return (response.data.data ?? [])
        .map(mapApiPageToCmsPage)
        .sort((firstPage, secondPage) => {
            return firstPage.name.localeCompare(secondPage.name)
        })
}

export async function getPageById(id: string): Promise<PageDetail> {
    const response = await apiClient.get<ApiResponse<ApiBuilderPage>>(
        `/api/v1/builder-site/pages/${id}`,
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
    )

    return mapApiPageToCmsPage(unwrapApiData(response.data))
}

export async function updatePage(id: string, payload: UpdatePagePayload) {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderPage>>(
        `/api/v1/builder-site/pages/${id}`,
        createPageBody(payload),
    )

    return mapApiPageToCmsPage(unwrapApiData(response.data))
}

export async function deletePage(id: string) {
    await apiClient.delete(`/api/v1/builder-site/pages/${id}`)
}

export async function publishPage(id: string) {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderPage>>(
        `/api/v1/builder-site/pages/${id}/publish`,
    )

    return mapApiPageToCmsPage(unwrapApiData(response.data))
}

export async function getPageTranslations(id: string) {
    const response = await apiClient.get<ApiResponse<unknown[]>>(
        `/api/v1/builder-site/pages/${id}/translations`,
    )

    return response.data.data ?? []
}

export async function upsertPageTranslation(
    id: string,
    langCode: string,
    payload: PageTranslationPayload,
) {
    const response = await apiClient.put<ApiResponse<unknown>>(
        `/api/v1/builder-site/pages/${id}/translations/${langCode}`,
        payload,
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