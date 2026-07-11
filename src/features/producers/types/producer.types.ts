export type ProducerLanguage = "es" | "en"

export type ProducerStatus = "draft" | "published"

export type ProducerMediaType = "IMAGE" | "VIDEO"

export interface ProducerLocalizedField {
    es: string
    en: string
}

export interface ProducerImage {
    id?: string
    mediaAssetId?: string
    file?: File
    mediaType?: ProducerMediaType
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
    altitudeMeters: string
    latitude: string
    longitude: string
    displayOrder: string
    isActive: boolean
    status: ProducerStatus
    mainImage: ProducerImage | null
    bannerImage: ProducerImage | null
    storyVideo: ProducerImage | null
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
    altitudeMeters: string
    latitude: string
    longitude: string
    displayOrder: string
    isActive: boolean
    status: ProducerStatus
    mainImage: ProducerImage | null
    bannerImage: ProducerImage | null
    storyVideo: ProducerImage | null
}