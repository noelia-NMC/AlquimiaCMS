export type CoffeeStatus = "published" | "draft"
export type CoffeeLanguage = "es" | "en"

export interface CoffeeLocalizedField {
    es: string
    en: string
}

export interface CoffeeImage {
    name: string
    dimensions: string
    size: string
}

export interface CoffeeRecord {
    id: string
    name: CoffeeLocalizedField
    slug: CoffeeLocalizedField
    notes: CoffeeLocalizedField
    producer: string
    price: string
    variety: string
    process: string
    grind: string
    altitude: string
    fobPrice: string
    cuppingScore: string
    lotId: string
    purchaseDate: string
    acidity: number
    balance: number
    sweetness: number
    body: number
    recommendedEquipment: string[]
    relatedProducts: string[]
    publishedAt: string
    status: CoffeeStatus
    image: CoffeeImage | null
    sensoryProfileImage: CoffeeImage | null
}

export interface CoffeePayload {
    name: CoffeeLocalizedField
    slug: CoffeeLocalizedField
    notes: CoffeeLocalizedField
    producer: string
    price: string
    variety: string
    process: string
    grind: string
    altitude: string
    fobPrice: string
    cuppingScore: string
    lotId: string
    purchaseDate: string
    acidity: number
    balance: number
    sweetness: number
    body: number
    recommendedEquipment: string[]
    relatedProducts: string[]
    status: CoffeeStatus
    image: CoffeeImage | null
    sensoryProfileImage: CoffeeImage | null
}