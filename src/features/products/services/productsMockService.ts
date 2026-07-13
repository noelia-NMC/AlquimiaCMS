import { createProductSlug, createEmptyProductPayload } from "../utils/productHelpers"
import type { ProductPayload, ProductRecord } from "../types/product.types"

export { createProductSlug, createEmptyProductPayload }

export function mapProductToPayload(product: ProductRecord): ProductPayload {
    return {
        primaryCategoryId: product.primaryCategoryId,
        producerId: product.producerId,
        name: product.name,
        slug: product.slug,
        category: product.category,
        producer: product.producer,
        sku: product.sku,
        productType: product.productType,
        price: product.price,
        shortDescription: product.shortDescription,
        description: product.description,
        content: product.content,
        isFeatured: product.isFeatured,
        displayOrder: product.displayOrder,
        relatedProducts: product.relatedProducts,
        status: product.status,
        mainImage: product.mainImage,
        hoverImage: product.hoverImage,
    }
}

export async function getMockProducts(): Promise<ProductRecord[]> {
    return []
}

export async function createMockProduct(payload: ProductPayload): Promise<ProductRecord> {
    return {
        id: crypto.randomUUID(),
        primaryCategoryId: payload.primaryCategoryId,
        producerId: payload.producerId,
        name: payload.name,
        slug: payload.slug,
        category: payload.category,
        producer: payload.producer,
        sku: payload.sku,
        productType: payload.productType,
        price: payload.price,
        shortDescription: payload.shortDescription,
        description: payload.description,
        content: payload.content,
        isFeatured: payload.isFeatured,
        displayOrder: payload.displayOrder,
        relatedProducts: payload.relatedProducts,
        publishedAt: "Sin publicar",
        status: payload.status,
        mainImage: payload.mainImage,
        hoverImage: payload.hoverImage,
    }
}

export async function updateMockProduct(
    id: string,
    payload: ProductPayload,
): Promise<ProductRecord> {
    return {
        id,
        primaryCategoryId: payload.primaryCategoryId,
        producerId: payload.producerId,
        name: payload.name,
        slug: payload.slug,
        category: payload.category,
        producer: payload.producer,
        sku: payload.sku,
        productType: payload.productType,
        price: payload.price,
        shortDescription: payload.shortDescription,
        description: payload.description,
        content: payload.content,
        isFeatured: payload.isFeatured,
        displayOrder: payload.displayOrder,
        relatedProducts: payload.relatedProducts,
        publishedAt: "Sin publicar",
        status: payload.status,
        mainImage: payload.mainImage,
        hoverImage: payload.hoverImage,
    }
}

export async function deleteMockProduct() {
    return undefined
}