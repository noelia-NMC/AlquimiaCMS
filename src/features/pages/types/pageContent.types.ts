import type { PageTypeLevel } from "./page.types"

export interface SectionBaseContentFormValues {
    name: string
    title: string
    description: string
    titleEn: string
    descriptionEn: string
    displayTypeId: string
    displayOrder: number
    isVisible: boolean
    typeLevel: PageTypeLevel
}

export interface CardContentFormValues {
    title: string
    subtitle: string
    content: string
    titleEs: string
    subtitleEs: string
    contentEs: string
    displayOrder: number
    isVisible: boolean
}

export interface ActionContentFormValues {
    label: string
    labelEs: string
    url: string
    actionTypeId: string
    linkTypeId: string
    linkTargetId: string
    displayOrder: number
}

export interface MediaContentFormValues {
    url: string
    altText: string
    caption: string
    imageRoleId: string
    displayOrder: number
    file: File | null
    previewUrl: string
}