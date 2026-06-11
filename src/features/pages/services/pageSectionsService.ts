import { apiClient } from "../../../services/apiClient"
import type {
    ApiMaybeResponse,
    ApiResponse,
    CmsPage,
    CommonTypeOption,
    PageSection,
    PageTypeLevel,
} from "../types/page.types"
import { unwrapApiData } from "../utils/pageApiHelpers"
import type { ApiBuilderSection } from "../utils/pageMappers"
import { mapApiSectionToPageSection } from "../utils/pageMappers"
import { findCommonTypeIdByValue } from "./pageCommonTypesService"

interface CreatePageSectionPayload {
    name: string
    displayTypeId: string
    displayOrder: number
    isVisible: boolean
    typeLevel: PageTypeLevel
}

interface UpdatePageSectionPayload {
    name: string
    displayTypeId: string
    displayOrder: number
    isVisible: boolean
    typeLevel: PageTypeLevel
}

function createPageInfo(page: CmsPage) {
    return {
        id: page.id,
        name: page.name,
    }
}

function createFallbackPageInfo(pageId: string) {
    return {
        id: pageId,
        name: "Página",
    }
}

function sortPageSections(sections: PageSection[]) {
    return [...sections].sort((firstSection, secondSection) => {
        if (firstSection.order !== secondSection.order) {
            return firstSection.order - secondSection.order
        }

        return firstSection.name.localeCompare(secondSection.name)
    })
}

export function createSectionNameFromDisplayType(displayType: CommonTypeOption) {
    const readableName = displayType.code
        .trim()
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\s+/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())

    return readableName || "Nueva sección"
}

export function getDisplayTypeIdForSection(
    displayTypes: CommonTypeOption[],
    section: PageSection,
) {
    if (section.displayTypeId) {
        return section.displayTypeId
    }

    return findCommonTypeIdByValue(
        displayTypes,
        section.displayTypeCode ?? section.template,
    )
}

export async function getSectionsCatalog() {
    const response = await apiClient.get<ApiResponse<ApiBuilderSection[]>>(
        "/api/v1/builder-site/sections",
    )

    const sections = (response.data.data ?? []).map((section) =>
        mapApiSectionToPageSection(section, {
            id: "",
            name: "Secciones",
        }),
    )

    return sortPageSections(sections)
}

export async function createSectionForPage(
    page: CmsPage,
    payload: CreatePageSectionPayload,
): Promise<PageSection> {
    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/pages/${page.id}/sections`,
        {
            name: payload.name,
            displayTypeId: payload.displayTypeId,
            displayOrder: payload.displayOrder,
            isVisible: payload.isVisible,
            typeLevel: payload.typeLevel,
        },
    )

    return mapApiSectionToPageSection(
        unwrapApiData(response.data),
        createPageInfo(page),
    )
}

export async function assignSectionToPage(
    sectionId: string,
    pageId: string,
): Promise<PageSection> {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${sectionId}/assign`,
        {
            pageId,
        },
    )

    return mapApiSectionToPageSection(
        unwrapApiData(response.data),
        createFallbackPageInfo(pageId),
    )
}

export async function removeSectionFromPage(sectionId: string, pageId: string) {
    await apiClient.delete(
        `/api/v1/builder-site/sections/${sectionId}/pages/${pageId}`,
    )
}

export async function updateSection(
    section: PageSection,
    payload: UpdatePageSectionPayload,
): Promise<PageSection> {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${section.id}`,
        {
            name: payload.name,
            displayTypeId: payload.displayTypeId,
            displayOrder: payload.displayOrder,
            isVisible: payload.isVisible,
            typeLevel: payload.typeLevel,
        },
    )

    return mapApiSectionToPageSection(unwrapApiData(response.data), {
        id: section.pageId,
        name: section.pageName,
    })
}

export async function updatePageSectionOrder(
    section: PageSection,
    displayTypes: CommonTypeOption[],
    nextOrder: number,
) {
    const displayTypeId = getDisplayTypeIdForSection(displayTypes, section)

    if (!displayTypeId) {
        throw new Error(
            `No se pudo resolver el displayTypeId de la sección ${section.name}.`,
        )
    }

    return updateSection(section, {
        name: section.name,
        displayTypeId,
        displayOrder: nextOrder,
        isVisible: section.isVisible,
        typeLevel: section.typeLevel,
    })
}