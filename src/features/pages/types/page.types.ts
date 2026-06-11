export type PageStatus = "active" | "inactive"

export type PageFilter = "active" | "inactive" | "all"

export type SectionLanguage = "es" | "en"

export type PageTypeLevel = "ONE_LEVEL" | "ZERO_LEVEL"

export type CommonTypeGroupCode = string

export type SectionTemplateCategory =
    | "hero"
    | "carousel"
    | "cards"
    | "banner"
    | "text"
    | "gallery"

export type SectionParameterType = "text" | "textarea" | "image" | "url"

export type AlignmentValue = "LEFT" | "CENTER" | "RIGHT" | ""

export interface ApiResponse<T> {
    success: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
}

export type ApiMaybeResponse<T> = ApiResponse<T> | T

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

export interface PageDetail {
    page: CmsPage
    sections: PageSection[]
    rawPage: unknown
}

export interface PageStatusOption {
    id: string
    code: string
    label: string
    value: PageStatus
}

export interface CommonTypeGroup {
    id: string
    code: string
    description: string | null
}

export interface CommonTypeOption {
    id: string
    code: string
    description: string | null
    displayOrder: number
}

export interface BuilderTextTranslation {
    title?: string
    subtitle?: string
    description?: string
    content?: string
}

export interface BuilderTexts {
    es?: BuilderTextTranslation
    en?: BuilderTextTranslation
    [languageCode: string]: BuilderTextTranslation | undefined
}

export interface BuilderImage {
    id: string
    url: string
    altText: string
    caption: string
    imageRole: string
    imageRoleId: string
    displayOrder: number
    mediaType: string
}

export interface BuilderAction {
    id: string
    label: string
    hoverText: string
    url: string
    actionType: string
    actionTypeId: string
    linkType: string
    linkTypeId: string
    linkTarget: string
    linkTargetId: string
    displayOrder: number
}

export type BuilderLink = BuilderAction

export interface SectionCard {
    id: string
    title: string
    subtitle: string
    content: string
    order: number
    isVisible: boolean
    status: PageStatus
    alignment: AlignmentValue
    color: string
    background: string
    texts: BuilderTexts
    images: BuilderImage[]
    actions: BuilderAction[]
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

    title: string
    subtitle: string
    description: string
    content: string

    alignment: AlignmentValue
    color: string
    background: string
    texts: BuilderTexts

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
    sectionContent: SectionContent
    cards: SectionCard[]
    images: BuilderImage[]
    actions: BuilderAction[]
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
    displayOrder: number
    isVisible: boolean
    alignment: AlignmentValue
    color: string
    background: string
    titleEs: string
    subtitleEs: string
    contentEs: string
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