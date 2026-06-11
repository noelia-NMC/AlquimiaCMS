export type SectionLanguage = "es" | "en"

export type SectionRenderLevel = "ONE_LEVEL" | "ZERO_LEVEL"

export type SectionFilter = "visible" | "hidden" | "all"

export interface ApiResponse<T> {
    success: boolean
    code?: string
    message: string
    data: T
    timestamp?: string
}

export type ApiMaybeResponse<T> = ApiResponse<T> | T

export interface ApiTranslation {
    id?: string
    languageCode?: string
    language?: string
    languageName?: string
    title?: string
    subtitle?: string
    content?: string
    description?: string
    label?: string
    actionId?: string
    cardId?: string
    sectionId?: string
}

export interface ApiBuilderMedia {
    id?: string
    url?: string
    altText?: string
    caption?: string
    imageRole?: string
    imageRoleId?: string
    displayOrder?: number | string | null
    mediaType?: string
}

export interface ApiBuilderAction {
    id?: string
    label?: string
    url?: string
    actionType?: string
    actionTypeId?: string
    linkType?: string
    linkTypeId?: string
    linkTarget?: string
    linkTargetId?: string
    displayOrder?: number | string | null
}

export interface BuilderCardTexts {
    es?: {
        title?: string
        subtitle?: string
        content?: string
    }
    en?: {
        title?: string
        subtitle?: string
        content?: string
    }
}

export interface BuilderSectionTexts {
    es?: {
        title?: string
        description?: string
    }
    en?: {
        title?: string
        description?: string
    }
}

export interface ApiBuilderCard {
    id?: string
    title?: string
    subtitle?: string
    content?: string
    displayOrder?: number | string | null
    order?: number | string | null
    isVisible?: boolean
    texts?: BuilderCardTexts
    images?: ApiBuilderMedia[]
    actions?: ApiBuilderAction[]
    links?: ApiBuilderAction[]
}

export interface ApiBuilderSection {
    id?: string
    name?: string
    title?: string
    description?: string
    pageId?: string
    pageName?: string
    displayType?: string
    displayTypeId?: string
    displayOrder?: number | string | null
    order?: number | string | null
    isVisible?: boolean
    typeLevel?: string
    texts?: BuilderSectionTexts
    cards?: ApiBuilderCard[]
    images?: ApiBuilderMedia[]
    actions?: ApiBuilderAction[]
    links?: ApiBuilderAction[]
}

export interface ApiBuilderPage {
    id?: string
    path?: string
    name?: string
    title?: string
    description?: string
    status?: string
    typeLevel?: string
    sections?: ApiBuilderSection[]
    images?: ApiBuilderMedia[]
    actions?: ApiBuilderAction[]
    links?: ApiBuilderAction[]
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

export interface SectionPageOption {
    id: string
    name: string
    path: string
    title?: string
    status?: string
}


export interface BuilderMedia {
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
    url: string
    actionType: string
    actionTypeId: string
    linkType: string
    linkTypeId: string
    linkTarget: string
    linkTargetId: string
    displayOrder: number
}

export interface BuilderCard {
    id: string
    title: string
    subtitle: string
    content: string
    displayOrder: number
    isVisible: boolean
    texts?: BuilderCardTexts
    images: BuilderMedia[]
    actions: BuilderAction[]
}

export interface BuilderSection {
    id: string
    name: string
    title: string
    description: string
    pageId: string
    pageName: string
    displayType: string
    displayTypeId: string
    displayOrder: number
    isVisible: boolean
    typeLevel: SectionRenderLevel
    texts: BuilderSectionTexts
    cards: BuilderCard[]
    images: BuilderMedia[]
    actions: BuilderAction[]
}

export interface BuilderPage {
    id: string
    path: string
    name: string
    title: string
    description: string
    status: string
    typeLevel: SectionRenderLevel
    sections: BuilderSection[]
    images: BuilderMedia[]
    actions: BuilderAction[]
}

export interface SectionFormValues {
    name: string

    title: string
    description: string

    titleEs: string
    descriptionEs: string

    titleEn: string
    descriptionEn: string

    displayTypeId: string
    displayOrder: number
    isVisible: boolean
    typeLevel: SectionRenderLevel
    pageId?: string
}

export interface CardFormValues {
    title: string
    subtitle: string
    content: string
    titleEs: string
    subtitleEs: string
    contentEs: string
    displayOrder: number
    isVisible: boolean
}

export interface CardTranslationValues {
    title: string
    subtitle: string
    content: string
}

export interface ActionFormValues {
    label: string
    labelEs: string
    url: string
    actionTypeId: string
    linkTypeId: string
    linkTargetId: string
    displayOrder: number
}

export interface MediaFormValues {
    file: File | null
    url: string
    altText: string
    caption: string
    imageRoleId: string
    displayOrder: number
}

export interface OwnerPayload {
    pageId?: string
    sectionId?: string
    cardId?: string
}

export interface SectionBehavior {
    supportsCards: boolean
    supportsMedia: boolean
    supportsActions: boolean
    helperText: string
}