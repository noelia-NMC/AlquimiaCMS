import { apiClient } from "../../../services/apiClient"
import type {
    ApiMaybeResponse,
    ApiResponse,
    BuilderTexts,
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
    displayTypeId?: string
    displayOrder: number
    isVisible: boolean
    typeLevel: PageTypeLevel
    title?: string
    description?: string
    texts?: BuilderTexts
}

const cmsHeaders = {
    "X-User": "system",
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

function hasOwnValue(object: object, key: PropertyKey) {
    return Object.prototype.hasOwnProperty.call(object, key)
}

function normalizeTextForSave(value: string | undefined) {
    if (typeof value !== "string") {
        return undefined
    }

    return value.trim()
}

function createPreservedTexts(
    section: PageSection,
    incomingTexts?: BuilderTexts,
    rootTitle?: string,
    rootDescription?: string,
): BuilderTexts {
    const currentTexts: BuilderTexts = {
        ...section.texts,
    }

    const nextTexts: BuilderTexts = {
        ...currentTexts,
        ...incomingTexts,
    }

    const currentDefault = currentTexts.default ?? {}
    const incomingDefault = incomingTexts?.default ?? {}

    nextTexts.default = {
        ...currentDefault,
        ...incomingDefault,
    }

    if (rootTitle !== undefined) {
        nextTexts.default.title = rootTitle
    }

    if (rootDescription !== undefined) {
        nextTexts.default.description = rootDescription
    }

    return nextTexts
}

function createSectionUpdateBody(
    section: PageSection,
    payload: UpdatePageSectionPayload,
) {
    const body: Record<string, unknown> = {
        name: payload.name,
        displayOrder: payload.displayOrder,
        isVisible: payload.isVisible,
        typeLevel: payload.typeLevel,
    }

    if (payload.displayTypeId?.trim()) {
        body.displayTypeId = payload.displayTypeId.trim()
    }

    const hasTitle = hasOwnValue(payload, "title")
    const hasDescription = hasOwnValue(payload, "description")

    const rootTitle = hasTitle
        ? normalizeTextForSave(payload.title)
        : undefined

    const rootDescription = hasDescription
        ? normalizeTextForSave(payload.description)
        : undefined

    if (hasTitle) {
        body.title = rootTitle ?? ""
    }

    if (hasDescription) {
        body.description = rootDescription ?? ""
    }

    if (payload.texts) {
        body.texts = createPreservedTexts(
            section,
            payload.texts,
            rootTitle,
            rootDescription,
        )
    }

    return body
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
        {
            headers: cmsHeaders,
        },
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
        {
            headers: cmsHeaders,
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
        {
            headers: cmsHeaders,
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
        {
            headers: cmsHeaders,
        },
    )
}

export async function updateSection(
    section: PageSection,
    payload: UpdatePageSectionPayload,
): Promise<PageSection> {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${section.id}`,
        createSectionUpdateBody(section, payload),
        {
            headers: cmsHeaders,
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