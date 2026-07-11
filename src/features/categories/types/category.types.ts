export type CategoryLanguage = "es" | "en"

export interface CategoryLocalizedField {
    es: string
    en: string
}

export interface CategoryImage {
    id?: string
    mediaAssetId?: string
    file?: File
    name: string
    dimensions: string
    size: string
    url?: string
}

export interface CategoryRecord {
    id: string
    parentId: string
    parentName: string
    slug: CategoryLocalizedField
    name: CategoryLocalizedField
    description: CategoryLocalizedField
    displayOrder: string
    isActive: boolean
    isVisible: boolean
    mainImage: CategoryImage | null
    createdAt: string
    updatedAt: string
}

export interface CategoryPayload {
    parentId: string
    slug: CategoryLocalizedField
    name: CategoryLocalizedField
    description: CategoryLocalizedField
    displayOrder: string
    isActive: boolean
    isVisible: boolean
    mainImage: CategoryImage | null
}