export type ProductStatus = "published" | "draft"

export type ProductLanguage = "es" | "en"

export interface ProductLocalizedField {
    es: string
    en: string
}

export interface ProductImage {
    name: string
    dimensions: string
    size: string
}

export interface ProductRecord {
    id: string
    name: ProductLocalizedField
    slug: ProductLocalizedField
    category: string
    price: string
    description: ProductLocalizedField
    relatedProducts: string[]
    publishedAt: string
    status: ProductStatus
    mainImage: ProductImage | null
    hoverImage: ProductImage | null
}

export interface ProductPayload {
    name: ProductLocalizedField
    slug: ProductLocalizedField
    category: string
    price: string
    description: ProductLocalizedField
    relatedProducts: string[]
    status: ProductStatus
    mainImage: ProductImage | null
    hoverImage: ProductImage | null
}