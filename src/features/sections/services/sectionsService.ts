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
import { removeEmptyValues, unwrapApiData } from "../utils/apiHelpers"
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

function hasEnglishValues(values: SectionFormValues) {
    return values.titleEn.trim() || values.descriptionEn.trim()
}

function createSectionTexts(values: SectionFormValues): BuilderSectionTexts | undefined {
    if (!hasEnglishValues(values)) {
        return undefined
    }

    return {
        en: {
            title: values.titleEn.trim(),
            description: values.descriptionEn.trim(),
        },
    }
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
    return {
        name: values.name.trim(),
        title: getBaseTitle(values),
        description: getBaseDescription(values),
        displayTypeId: values.displayTypeId?.trim() || undefined,
        displayOrder: values.displayOrder,
        isVisible: values.isVisible,
        typeLevel: values.typeLevel,
        pageId: values.pageId?.trim() || undefined,
        texts: createSectionTexts(values),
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

function createSectionBody(payload: CreateSectionPayload | UpdateSectionPayload) {
    return removeEmptyValues({
        name: payload.name,
        title: payload.title,
        description: payload.description,
        displayTypeId: payload.displayTypeId,
        displayOrder: payload.displayOrder,
        isVisible: payload.isVisible,
        typeLevel: payload.typeLevel,
        texts: payload.texts,
    })
}

export async function getSections() {
    const response = await apiClient.get<ApiResponse<ApiBuilderSection[]>>(
        "/api/v1/builder-site/sections",
    )

    return sortSections((response.data.data ?? []).map(mapApiSection))
}

export async function getPublicSectionById(sectionId: string) {
    const response = await apiClient.get<ApiResponse<ApiBuilderSection>>(
        `/api/public/sections/${sectionId}`,
    )

    return mapApiSection(response.data.data)
}

export async function getSectionById(sectionId: string) {
    try {
        return await getPublicSectionById(sectionId)
    } catch {
        const sections = await getSections()
        const foundSection = sections.find((section) => section.id === sectionId)

        if (!foundSection) {
            throw new Error("Sección no encontrada.")
        }

        return foundSection
    }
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
    )

    return mapApiSection(unwrapApiData(response.data))
}

export async function deleteSection(sectionId: string) {
    await apiClient.delete(`/api/v1/builder-site/sections/${sectionId}`)
}

export async function assignSectionToPage(sectionId: string, pageId: string) {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${sectionId}/assign`,
        {
            pageId,
        },
    )

    return mapApiSection(unwrapApiData(response.data))
}

export async function removeSectionFromPage(sectionId: string, pageId: string) {
    await apiClient.delete(
        `/api/v1/builder-site/sections/${sectionId}/pages/${pageId}`,
    )
}

export function normalizeSectionRenderLevel(value: string): SectionRenderLevel {
    return value === "ZERO_LEVEL" ? "ZERO_LEVEL" : "ONE_LEVEL"
}