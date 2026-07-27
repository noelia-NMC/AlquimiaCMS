export type ProducerLanguage = "es" | "en"

export type ProducerStatus = "draft" | "published"

export interface ProducerLocalizedField {
    es: string
    en: string
}

export interface ProducerImage {
    id?: string
    mediaAssetId?: string
    file?: File
    name: string
    dimensions: string
    size: string
    url?: string
}

export interface ProducerRecord {
    id: string
    slug: ProducerLocalizedField
    name: ProducerLocalizedField
    shortDescription: ProducerLocalizedField
    description: ProducerLocalizedField
    story: ProducerLocalizedField
    farmName: ProducerLocalizedField
    region: ProducerLocalizedField
    department: ProducerLocalizedField
    city: ProducerLocalizedField
    country: ProducerLocalizedField
    websiteUrl: string
    instagramUrl: string
    displayOrder: string
    isActive: boolean
    status: ProducerStatus
    mainImage: ProducerImage | null
    bannerImage: ProducerImage | null
    createdAt: string
    updatedAt: string
}

export interface ProducerPayload {
    slug: ProducerLocalizedField
    name: ProducerLocalizedField
    shortDescription: ProducerLocalizedField
    description: ProducerLocalizedField
    story: ProducerLocalizedField
    farmName: ProducerLocalizedField
    region: ProducerLocalizedField
    department: ProducerLocalizedField
    city: ProducerLocalizedField
    country: ProducerLocalizedField
    websiteUrl: string
    instagramUrl: string
    displayOrder: string
    isActive: boolean
    status: ProducerStatus
    mainImage: ProducerImage | null
    bannerImage: ProducerImage | null
}