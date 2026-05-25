export type PageStatus = "active" | "inactive"

export type PageFilter = "active" | "inactive" | "all"

export type SectionLanguage = "es" | "en"

export type PageTypeLevel = "ONE_LEVEL" | "ZERO_LEVEL"

export type CommonTypeGroupCode =
    | "DISPLAY_TYPE"
    | "LINK_TARGET"
    | "LINK_TYPE"
    | "MENU_TYPE"
    | "RENDER_LEVEL_TYPE"
    | "ROLE_MEDIA"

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
    path: string
    name: string
    title: string
    description: string
    unit: string
    order: number
    status: PageStatus
    slug: string
    statusId?: string
    typeLevel: PageTypeLevel
}

export interface PageStatusOption {
    id: string
    code: string
    label: string
    value: PageStatus
}

export interface CommonTypeOption {
    id: string
    code: string
    description: string | null
    displayOrder: number
}

export interface BuilderImage {
    id: string
    url: string
    altText: string
    caption: string
    imageRole: string
    displayOrder: number
    mediaType: string
}

export interface BuilderLink {
    id: string
    label: string
    url: string
    linkType: string
    linkTarget: string
    displayOrder: number
}

export interface SectionCard {
    id: string
    title: string
    subtitle: string
    content: string
    order: number
    isVisible: boolean
    status: PageStatus
    images: BuilderImage[]
    links: BuilderLink[]
}

export interface CardTranslation {
    id: string
    languageCode: SectionLanguage | string
    languageName: string
    title: string
    subtitle: string
    content: string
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
    displayTypeId?: string
    displayTypeCode?: string
    order: number
    isVisible: boolean
    status: PageStatus
    typeLevel: PageTypeLevel
    content: SectionContent
    cards: SectionCard[]
    images: BuilderImage[]
    links: BuilderLink[]
}

export interface PageFormValues {
    path: string
    name: string
    title: string
    description: string
    status: PageStatus
}

export interface CardFormValues {
    title: string
    subtitle: string
    content: string
}

export interface CardMediaFormValues {
    file: File | null
    previewUrl: string
    altText: string
    caption: string
    imageRoleId: string
}

export interface CardLinkFormValues {
    label: string
    url: string
    linkTypeId: string
    linkTargetId: string
}