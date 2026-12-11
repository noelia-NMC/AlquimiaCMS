export type ProducerLanguage = "es" | "en"

export type ProducerStatus = "draft" | "published"

export type ProducerMediaRole =
    | "MAIN_IMAGE"
    | "BANNER_IMAGE"
    | "GALLERY_IMAGE"
    | "PROFILE_IMAGE"
    | "FARM_IMAGE"
    | "STORY_VIDEO"

export type ProducerMediaType = "IMAGE" | "VIDEO"

export interface ProducerLocalizedField {
    es: string
    en: string
}

export interface ProducerImage {
    id?: string
    mediaAssetId?: string
    mediaRole?: ProducerMediaRole
    mediaType?: ProducerMediaType
    displayOrder?: number
    file?: File
    name: string
    dimensions: string
    size: string
    url?: string
    posterUrl?: string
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
    altitudeMasl: string
    latitude: string
    longitude: string
    websiteUrl: string
    instagramUrl: string
    displayOrder: string
    isActive: boolean
    status: ProducerStatus
    mainImage: ProducerImage | null
    profileImage: ProducerImage | null
    bannerImage: ProducerImage | null
    farmImage: ProducerImage | null
    storyVideo: ProducerImage | null
    galleryImages: ProducerImage[]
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
    altitudeMasl: string
    latitude: string
    longitude: string
    websiteUrl: string
    instagramUrl: string
    displayOrder: string
    isActive: boolean
    status: ProducerStatus
    mainImage: ProducerImage | null
    profileImage: ProducerImage | null
    bannerImage: ProducerImage | null
    farmImage: ProducerImage | null
    storyVideo: ProducerImage | null
    galleryImages: ProducerImage[]
}

export type ProducerProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED"

export interface ProducerProductRecord {
    id: string
    primaryCategorySlug: string
    primaryCategoryName: string
    producerId: string | null
    producerName: string | null
    slug: string
    sku: string | null
    name: string
    productType: string
    status: ProducerProductStatus
    regularPrice: number
    currencyCode: string
    inventoryQuantity: number
    displayOrder: number
}

export interface ProducerProductsPage {
    items: ProducerProductRecord[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

export interface ProducerSectionSettings {
    id?: string
    code: "PRODUCERS"
    title: string
    description: string
    orderSection: number
    createdAt?: string
    updatedAt?: string
}

export interface ProducerSectionSettingsPayload {
    title: string
    description: string
    orderSection: number
}
