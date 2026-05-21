export type PageStatus = "active" | "inactive"

export type PageFilter = "active" | "inactive" | "all"

export type SectionLanguage = "es" | "en"

export type SectionTemplateCategory =
    | "hero"
    | "carousel"
    | "cards"
    | "banner"
    | "text"
    | "gallery"

export type SectionParameterType = "text" | "textarea" | "image" | "url"

export interface LocalizedTextValue {
    es: string
    en: string
}

export type SectionContentValue = string | LocalizedTextValue

export type SectionContent = Record<string, SectionContentValue>

export interface CmsPage {
    id: string
    name: string
    description: string
    unit: string
    order: number
    status: PageStatus
    slug: string
}

export interface SectionParameterDefinition {
    id: string
    label: string
    type: SectionParameterType
    required?: boolean
    localized?: boolean
    helperText?: string
}

export interface SectionTemplate {
    id: string
    name: string
    category: SectionTemplateCategory
    description: string
    previewTitle: string
    previewDescription: string
    parameters: SectionParameterDefinition[]
}

export interface PageSection {
    id: string
    name: string
    pageId: string
    pageName: string
    unit: string
    template: string
    templateId: string
    templateCategory: SectionTemplateCategory
    order: number
    status: PageStatus
    content: SectionContent
}

export interface PageFormValues {
    name: string
    description: string
    status: PageStatus
}