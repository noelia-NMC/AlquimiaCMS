export type ProductStatus = "published" | "draft" | "archived"

export type ProductLanguage = "es" | "en"

export type ProductType = "STANDARD" | "VARIABLE"

export interface ProductLocalizedField {
    es: string
    en: string
}

export interface ProductImage {
    id?: string
    mediaAssetId?: string
    name: string
    dimensions: string
    size: string
    url?: string
    file?: File
}

export interface ProductCategoryOption {
    id: string
    name: string
}

export interface ProductProducerOption {
    id: string
    name: string
}

export interface ProductRecord {
    id: string
    primaryCategoryId: string
    producerId: string
    name: ProductLocalizedField
    slug: ProductLocalizedField
    category: string
    producer: string
    sku: string
    productType: ProductType
    price: string
    shortDescription: ProductLocalizedField
    description: ProductLocalizedField
    content: ProductLocalizedField
    isFeatured: boolean
    displayOrder: string
    relatedProducts: string[]
    publishedAt: string
    status: ProductStatus
    mainImage: ProductImage | null
    hoverImage: ProductImage | null
}

export interface ProductPayload {
    primaryCategoryId: string
    producerId: string
    name: ProductLocalizedField
    slug: ProductLocalizedField
    category: string
    producer: string
    sku: string
    productType: ProductType
    price: string
    shortDescription: ProductLocalizedField
    description: ProductLocalizedField
    content: ProductLocalizedField
    isFeatured: boolean
    displayOrder: string
    relatedProducts: string[]
    status: ProductStatus
    mainImage: ProductImage | null
    hoverImage: ProductImage | null
}