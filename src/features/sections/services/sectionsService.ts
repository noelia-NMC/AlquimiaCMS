import { apiClient } from "../../../services/apiClient"
import type {
    ApiBuilderSection,
    ApiMaybeResponse,
    ApiResponse,
    BuilderSection,
    BuilderSectionTexts,
    SectionFormValues,
    SectionRenderLevel,
} from "../types/section.types"
import { unwrapApiData } from "../utils/apiHelpers"
import { mapApiSection } from "../utils/sectionMappers"

interface CreateSectionPayload {
    name: string
    title: string
    description: string
    displayTypeId?: string
    displayOrder: number
    isVisible: boolean
    typeLevel: string
    pageId?: string
    texts?: BuilderSectionTexts
}

interface UpdateSectionPayload {
    name: string
    title: string
    description: string
    displayTypeId?: string
    displayOrder: number
    isVisible: boolean
    typeLevel: string
    texts?: BuilderSectionTexts
}

const cmsHeaders = {
    "X-User": "system",
}

function hasSpanishValues(values: SectionFormValues) {
    return values.titleEs.trim() || values.descriptionEs.trim()
}

function hasEnglishValues(values: SectionFormValues) {
    return values.titleEn.trim() || values.descriptionEn.trim()
}

function getBaseTitle(values: SectionFormValues) {
    return values.titleEs.trim() || values.title.trim() || values.titleEn.trim()
}

function getBaseDescription(values: SectionFormValues) {
    return (
        values.descriptionEs.trim() ||
        values.description.trim() ||
        values.descriptionEn.trim()
    )
}

function createSectionTexts(
    values: SectionFormValues,
    baseTitle: string,
    baseDescription: string,
): BuilderSectionTexts | undefined {
    const titleEs = values.titleEs.trim() || values.title.trim()
    const descriptionEs =
        values.descriptionEs.trim() || values.description.trim()

    const titleEn = values.titleEn.trim()
    const descriptionEn = values.descriptionEn.trim()

    const hasAnyText =
        baseTitle ||
        baseDescription ||
        titleEs ||
        descriptionEs ||
        titleEn ||
        descriptionEn

    if (!hasAnyText) {
        return undefined
    }

    const texts: BuilderSectionTexts = {
        default: {
            title: baseTitle,
            description: baseDescription,
        },
    }

    if (hasSpanishValues(values) || titleEs || descriptionEs) {
        texts.es = {
            title: titleEs,
            description: descriptionEs,
        }
    }

    if (hasEnglishValues(values)) {
        texts.en = {
            title: titleEn,
            description: descriptionEn,
        }
    }

    return texts
}

function createSectionBody(payload: CreateSectionPayload | UpdateSectionPayload) {
    const body: Record<string, unknown> = {
        name: payload.name,
        title: payload.title,
        description: payload.description,
        displayOrder: payload.displayOrder,
        isVisible: payload.isVisible,
        typeLevel: payload.typeLevel,
    }

    if (payload.displayTypeId?.trim()) {
        body.displayTypeId = payload.displayTypeId.trim()
    }

    if (payload.texts) {
        body.texts = payload.texts
    }

    return body
}

function createLangParams(lang?: string) {
    const normalizedLang = lang?.trim().toLowerCase()

    if (!normalizedLang) {
        return {
            lang: "es",
        }
    }

    return {
        lang: normalizedLang,
    }
}

function sortSections(sections: BuilderSection[]) {
    return [...sections].sort((firstSection, secondSection) => {
        if (firstSection.displayOrder !== secondSection.displayOrder) {
            return firstSection.displayOrder - secondSection.displayOrder
        }

        return firstSection.name.localeCompare(secondSection.name)
    })
}

export function createEmptySectionFormValues(): SectionFormValues {
    return {
        name: "",

        title: "",
        description: "",

        titleEs: "",
        descriptionEs: "",

        titleEn: "",
        descriptionEn: "",

        displayTypeId: "",
        displayOrder: 1,
        isVisible: true,
        typeLevel: "ONE_LEVEL",
        pageId: "",
    }
}

export function createSectionPayloadFromForm(values: SectionFormValues) {
    const title = getBaseTitle(values)
    const description = getBaseDescription(values)

    return {
        name: values.name.trim(),
        title,
        description,
        displayTypeId: values.displayTypeId?.trim() || undefined,
        displayOrder: values.displayOrder,
        isVisible: values.isVisible,
        typeLevel: values.typeLevel,
        pageId: values.pageId?.trim() || undefined,
        texts: createSectionTexts(values, title, description),
    }
}

export function mapSectionToFormValues(section: BuilderSection): SectionFormValues {
    const titleDefault = section.texts?.default?.title ?? section.title
    const descriptionDefault =
        section.texts?.default?.description ?? section.description

    return {
        name: section.name,

        title: titleDefault ?? "",
        description: descriptionDefault ?? "",

        titleEs: section.texts?.es?.title ?? titleDefault ?? "",
        descriptionEs:
            section.texts?.es?.description ?? descriptionDefault ?? "",

        titleEn: section.texts?.en?.title ?? "",
        descriptionEn: section.texts?.en?.description ?? "",

        displayTypeId: section.displayTypeId,
        displayOrder: section.displayOrder,
        isVisible: section.isVisible,
        typeLevel: section.typeLevel,
        pageId: section.pageId,
    }
}

export async function getSections() {
    const response = await apiClient.get<ApiResponse<ApiBuilderSection[]>>(
        "/api/v1/builder-site/sections",
        {
            headers: cmsHeaders,
        },
    )

    return sortSections((response.data.data ?? []).map(mapApiSection))
}

export async function getPublicSectionById(sectionId: string) {
    const response = await apiClient.get<ApiResponse<ApiBuilderSection>>(
        `/api/public/sections/${sectionId}`,
    )

    return mapApiSection(response.data.data)
}

export async function getSectionById(sectionId: string, lang = "es") {
    const response = await apiClient.get<ApiResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${sectionId}`,
        {
            headers: cmsHeaders,
            params: createLangParams(lang),
        },
    )

    return mapApiSection(response.data.data)
}

export async function createSection(
    payload: CreateSectionPayload,
): Promise<BuilderSection> {
    const url = payload.pageId
        ? `/api/v1/builder-site/pages/${payload.pageId}/sections`
        : "/api/v1/builder-site/sections"

    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderSection>>(
        url,
        createSectionBody(payload),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiSection(unwrapApiData(response.data))
}

export async function updateSection(
    sectionId: string,
    payload: UpdateSectionPayload,
): Promise<BuilderSection> {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${sectionId}`,
        createSectionBody(payload),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiSection(unwrapApiData(response.data))
}

export async function deleteSection(sectionId: string) {
    await apiClient.delete(`/api/v1/builder-site/sections/${sectionId}`, {
        headers: cmsHeaders,
    })
}

export async function assignSectionToPage(sectionId: string, pageId: string) {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${sectionId}/assign`,
        {
            pageId,
        },
        {
            headers: cmsHeaders,
        },
    )

    return mapApiSection(unwrapApiData(response.data))
}

export async function removeSectionFromPage(sectionId: string, pageId: string) {
    await apiClient.delete(
        `/api/v1/builder-site/sections/${sectionId}/pages/${pageId}`,
        {
            headers: cmsHeaders,
        },
    )
}

export function normalizeSectionRenderLevel(value: string): SectionRenderLevel {
    return value === "ZERO_LEVEL" ? "ZERO_LEVEL" : "ONE_LEVEL"
}