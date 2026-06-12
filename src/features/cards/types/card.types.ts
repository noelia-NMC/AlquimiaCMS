export type CardLanguage = "en" | "es"

export type CardFilter = "visible" | "hidden" | "all"

export type CardAlignment = "LEFT" | "CENTER" | "RIGHT"

export type CardAlignmentValue = CardAlignment | ""

export interface ApiResponse<T> {
    success: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
}

export type ApiMaybeResponse<T> = ApiResponse<T> | T

export interface CardTextValue {
    title?: string | null
    subtitle?: string | null
    summary?: string | null
    content?: string | null
}

export interface CardTexts {
    default?: CardTextValue
    es?: CardTextValue
    en?: CardTextValue
    [languageCode: string]: CardTextValue | undefined
}

export interface ApiTranslation {
    id?: string
    languageCode?: string
    language?: string
    languageName?: string
    title?: string
    subtitle?: string
    summary?: string
    content?: string
    label?: string
    actionId?: string
    cardId?: string
}

export interface ApiBuilderMedia {
    id?: string
    url?: string | null
    altText?: string | null
    caption?: string | null
    imageRole?: string | null
    imageRoleId?: string | null
    displayOrder?: number | string | null
    mediaType?: string | null
}

export interface ApiBuilderAction {
    id?: string
    label?: string | null
    url?: string | null
    actionType?: string | null
    actionTypeId?: string | null
    linkType?: string | null
    linkTypeId?: string | null
    linkTarget?: string | null
    linkTargetId?: string | null
    displayOrder?: number | string | null
}

export interface ApiCardSection {
    id?: string
    name?: string
    displayType?: string
    displayTypeId?: string
}

export interface ApiBuilderCard {
    id?: string
    title?: string | null
    subtitle?: string | null
    summary?: string | null
    content?: string | null
    displayOrder?: number | string | null
    order?: number | string | null
    isVisible?: boolean
    alignment?: string | null
    color?: string | null
    background?: string | null
    texts?: CardTexts
    images?: ApiBuilderMedia[] | ApiBuilderMedia
    actions?: ApiBuilderAction[] | ApiBuilderAction
    links?: ApiBuilderAction[] | ApiBuilderAction
    sections?: ApiCardSection[] | ApiCardSection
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

export interface CardSection {
    id: string
    name: string
    displayType: string
    displayTypeId: string
}

export interface BuilderCard {
    id: string
    title: string
    subtitle: string
    summary: string
    content: string
    displayOrder: number
    isVisible: boolean
    alignment: CardAlignmentValue
    color: string
    background: string
    texts: CardTexts
    images: BuilderMedia[]
    actions: BuilderAction[]
    sections: CardSection[]
}

export interface CardTranslationValues {
    title: string
    subtitle: string
    content: string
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
    alignment: CardAlignmentValue
    color: string
    background: string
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