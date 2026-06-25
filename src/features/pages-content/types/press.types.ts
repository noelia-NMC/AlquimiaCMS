export type PressStatus = "published" | "draft"

export type PressLanguage = "es" | "en"

export interface PressImage {
    name: string
    dimensions: string
    size: string
}

export interface PressLocalizedField {
    es: string
    en: string
}

export interface PressRecord {
    id: string
    name: PressLocalizedField
    slug: PressLocalizedField
    newsLink: string
    publishedAt: string
    status: PressStatus
    image: PressImage | null
}

export interface PressPayload {
    name: PressLocalizedField
    slug: PressLocalizedField
    newsLink: string
    status: PressStatus
    image: PressImage | null
}