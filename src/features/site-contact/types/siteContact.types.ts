export type ContactLanguage = "es" | "en"

export type ContactSection =
    | "GENERAL"
    | "CHANNELS"
    | "SOCIAL"
    | "LOCATIONS"
    | "GALLERY"

export type ContactChannelType =
    | "EMAIL"
    | "PHONE"
    | "WHATSAPP"
    | "ADDRESS"
    | "WEBSITE"
    | "OTHER"

export type ContactSocialPlatform =
    | "INSTAGRAM"
    | "FACEBOOK"
    | "TIKTOK"
    | "YOUTUBE"
    | "LINKEDIN"
    | "X"
    | "WHATSAPP"
    | "OTHER"

export interface ContactTranslation {
    id: string
    languageCode: string
    languageName: string
    title: string
    socialTitle: string
    galleryTitle: string
    createdAt: string
    updatedAt: string
}

export interface ContactChannel {
    id: string
    channelType: ContactChannelType
    label: string
    value: string
    url: string
    displayOrder: number
    isVisible: boolean
    createdAt: string
    updatedAt: string
}

export interface ContactSocialLink {
    id: string
    platform: ContactSocialPlatform
    displayName: string
    handle: string
    url: string
    displayOrder: number
    isVisible: boolean
    createdAt: string
    updatedAt: string
}

export interface ContactLocation {
    id: string
    code: string
    name: string
    address: string
    latitude: number
    longitude: number
    mapsUrl: string
    isPrimary: boolean
    displayOrder: number
    isVisible: boolean
    createdAt: string
    updatedAt: string
}

export interface ContactMediaAsset {
    id: string
    mediaType: "IMAGE" | "VIDEO"
    url: string
    fileName: string
    originalFileName: string
    mimeType: string
    sizeBytes: number
    width?: number
    height?: number
    altText: string
    caption: string
    isPublic: boolean
    isActive: boolean
}

export interface ContactGalleryItem {
    id: string
    mediaAssetId: string
    media: ContactMediaAsset | null
    altText: string
    caption: string
    displayOrder: number
    isVisible: boolean
    createdAt: string
    updatedAt: string
}

export interface SiteContact {
    id: string
    code: string
    title: string
    socialTitle: string
    galleryTitle: string
    isActive: boolean
    mapEnabled: boolean
    mapZoom: number
    translations: ContactTranslation[]
    channels: ContactChannel[]
    socialLinks: ContactSocialLink[]
    locations: ContactLocation[]
    gallery: ContactGalleryItem[]
    createdAt: string
    createdBy: string
    updatedAt: string
    updatedBy: string
}

export interface ContactGeneralDraft {
    title: string
    socialTitle: string
    galleryTitle: string
    isActive: boolean
    mapEnabled: boolean
    mapZoom: string
    englishTitle: string
    englishSocialTitle: string
    englishGalleryTitle: string
}

export interface ContactChannelDraft {
    channelType: ContactChannelType
    label: string
    value: string
    url: string
    displayOrder: string
    isVisible: boolean
}

export interface ContactSocialDraft {
    platform: ContactSocialPlatform
    displayName: string
    handle: string
    url: string
    displayOrder: string
    isVisible: boolean
}

export interface ContactLocationDraft {
    code: string
    name: string
    address: string
    latitude: string
    longitude: string
    mapsUrl: string
    isPrimary: boolean
    displayOrder: string
    isVisible: boolean
}

export interface ContactGalleryDraft {
    mediaAssetId: string
    media: ContactMediaAsset | null
    file: File | null
    altText: string
    caption: string
    displayOrder: string
    isVisible: boolean
}

export interface ContactNotice {
    type: "success" | "error"
    message: string
}

export type ContactDeleteKind = "CHANNEL" | "SOCIAL" | "LOCATION" | "GALLERY"

export interface ContactDeleteTarget {
    kind: ContactDeleteKind
    id: string
    label: string
}
