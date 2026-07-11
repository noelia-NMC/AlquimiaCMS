import { apiClient } from "../../../services/apiClient"
import type {
    ProductCategoryOption,
    ProductImage,
    ProductPayload,
    ProductProducerOption,
    ProductRecord,
    ProductStatus,
    ProductType,
} from "../types/product.types"
import { uploadProductImages } from "./productMediaService"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

interface ApiPage<T> {
    items: T[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

type CmsProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED"

interface CmsCategoryItem {
    id: string
    name: string
}

interface CmsProducerItem {
    id: string
    name: string
}

interface CmsProductMediaItem {
    id: string
    imageRole: string
    displayOrder?: number
    media?: {
        id: string
        url?: string
        fileName?: string
        originalFileName?: string
        width?: number
        height?: number
        sizeBytes?: number
    }
}

interface CmsProductSummary {
    id: string
    primaryCategoryId?: string
    primaryCategoryName?: string
    producerId?: string | null
    producerName?: string | null
    slug?: string
    sku?: string
    name?: string
    shortDescription?: string
    productType?: ProductType
    status: CmsProductStatus
    regularPrice?: number
    isFeatured?: boolean
    displayOrder?: number
    mainMedia?: {
        url?: string
        altText?: string
    } | null
    publishedAt?: string | null
}

interface CmsProductDetail extends CmsProductSummary {
    description?: string
    content?: string
    translations?: Array<{
        languageCode: string
        slug?: string
        name?: string
        shortDescription?: string
        description?: string
        content?: string
    }>
    mediaItems?: CmsProductMediaItem[]
}

function formatDate(value?: string | null) {
    if (!value) {
        return "Sin publicar"
    }

    return new Intl.DateTimeFormat("es-BO", {
        month: "long",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date(value))
}

function mapStatusFromApi(status: CmsProductStatus): ProductStatus {
    if (status === "PUBLISHED") {
        return "published"
    }

    if (status === "ARCHIVED") {
        return "archived"
    }

    return "draft"
}

function mapStatusToApi(status: ProductStatus): CmsProductStatus {
    if (status === "published") {
        return "PUBLISHED"
    }

    if (status === "archived") {
        return "ARCHIVED"
    }

    return "DRAFT"
}

function mapMediaItemToImage(mediaItem?: CmsProductMediaItem | null): ProductImage | null {
    const media = mediaItem?.media

    if (!media?.url) {
        return null
    }

    return {
        id: mediaItem?.id,
        mediaAssetId: media.id,
        name: media.originalFileName || media.fileName || "Imagen del producto",
        dimensions:
            media.width && media.height
                ? `${media.width} x ${media.height}`
                : "Imagen cargada",
        size: media.sizeBytes
            ? `${Math.max(1, Math.round(media.sizeBytes / 1024))} kB`
            : "Tamaño no disponible",
        url: media.url,
    }
}

function getMainImage(product: CmsProductDetail | CmsProductSummary): ProductImage | null {
    if ("mediaItems" in product) {
        const mediaItem = product.mediaItems
            ?.slice()
            .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
            .find((item) => item.imageRole === "MAIN")

        const image = mapMediaItemToImage(mediaItem)

        if (image) {
            return image
        }
    }

    if (product.mainMedia?.url) {
        return {
            name: product.mainMedia.altText || "Imagen principal",
            dimensions: "Imagen cargada",
            size: "Tamaño no disponible",
            url: product.mainMedia.url,
        }
    }

    return null
}

function getHoverImage(product: CmsProductDetail | CmsProductSummary): ProductImage | null {
    if (!("mediaItems" in product)) {
        return null
    }

    const mediaItem = product.mediaItems
        ?.slice()
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        .find((item) =>
            ["HOVER", "GALLERY", "THUMBNAIL"].includes(item.imageRole),
        )

    return mapMediaItemToImage(mediaItem)
}

function mapProductFromApi(product: CmsProductDetail | CmsProductSummary): ProductRecord {
    const spanishTranslation =
        "translations" in product
            ? product.translations?.find((translation) => translation.languageCode === "es")
            : null

    return {
        id: product.id,
        primaryCategoryId: product.primaryCategoryId || "",
        producerId: product.producerId || "",
        name: {
            en: product.name || "",
            es: spanishTranslation?.name || "",
        },
        slug: {
            en: product.slug || "",
            es: spanishTranslation?.slug || "",
        },
        category: product.primaryCategoryName || "",
        producer: product.producerName || "",
        sku: product.sku || "",
        productType: product.productType || "STANDARD",
        price: String(product.regularPrice ?? ""),
        shortDescription: {
            en: product.shortDescription || "",
            es: spanishTranslation?.shortDescription || "",
        },
        description: {
            en: "description" in product ? product.description || "" : "",
            es: spanishTranslation?.description || "",
        },
        content: {
            en: "content" in product ? product.content || "" : "",
            es: spanishTranslation?.content || "",
        },
        isFeatured: Boolean(product.isFeatured),
        displayOrder: String(product.displayOrder ?? 0),
        relatedProducts: [],
        publishedAt: formatDate(product.publishedAt),
        status: mapStatusFromApi(product.status),
        mainImage: getMainImage(product),
        hoverImage: getHoverImage(product),
    }
}

function hydrateProductRelations(
    product: ProductRecord,
    categories: ProductCategoryOption[],
    producers: ProductProducerOption[],
): ProductRecord {
    const category = categories.find((item) => item.id === product.primaryCategoryId)
    const producer = producers.find((item) => item.id === product.producerId)

    return {
        ...product,
        category: category?.name || product.category,
        producer: producer?.name || product.producer,
    }
}

async function rollbackCreatedProduct(productId: string) {
    try {
        await deleteProduct(productId)
    } catch {//si falla elrollback, no hacemos nada ya que el error original es más relevante para el usuario

    }
}

function createProductRequest(payload: ProductPayload) {
    return {
        primaryCategoryId: payload.primaryCategoryId,
        producerId: payload.producerId || null,
        slug: payload.slug.en,
        sku: payload.sku,
        name: payload.name.en,
        shortDescription: payload.shortDescription.en,
        description: payload.description.en,
        content: payload.content.en,
        productType: payload.productType,
        status: mapStatusToApi(payload.status),
        regularPrice: Number(payload.price || 0),
        currencyCode: "BOB",
        trackInventory: false,
        inventoryQuantity: 0,
        allowBackorder: false,
        isFeatured: payload.isFeatured,
        displayOrder: Number(payload.displayOrder || 0),
    }
}

function createTranslationRequest(payload: ProductPayload) {
    return {
        slug: payload.slug.es,
        name: payload.name.es,
        shortDescription: payload.shortDescription.es,
        description: payload.description.es,
        content: payload.content.es,
    }
}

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

export async function getProductCategories() {
    const response = await apiClient.get<ApiResponse<ApiPage<CmsCategoryItem>>>(
        "/api/v1/cms/product-categories",
        {
            params: {
                page: 0,
                size: 100,
                sortBy: "displayOrder",
                sortDir: "asc",
            },
        },
    )

    return response.data.data.items.map<ProductCategoryOption>((category) => ({
        id: category.id,
        name: category.name,
    }))
}

export async function getProductProducers() {
    const response = await apiClient.get<ApiResponse<ApiPage<CmsProducerItem>>>(
        "/api/v1/cms/producers",
        {
            params: {
                page: 0,
                size: 100,
                sortBy: "displayOrder",
                sortDir: "asc",
            },
        },
    )

    return response.data.data.items.map<ProductProducerOption>((producer) => ({
        id: producer.id,
        name: producer.name,
    }))
}

export async function getProducts() {
    const [productsResponse, categories, producers] = await Promise.all([
        apiClient.get<ApiResponse<ApiPage<CmsProductSummary>>>(
            "/api/v1/cms/products",
            {
                params: {
                    page: 0,
                    size: 100,
                    sortBy: "displayOrder",
                    sortDir: "asc",
                },
            },
        ),
        getProductCategories(),
        getProductProducers(),
    ])

    const products = productsResponse.data.data.items

    const detailedProducts = await Promise.all(
        products.map(async (product) => {
            try {
                return await getProductById(product.id)
            } catch {
                return mapProductFromApi(product)
            }
        }),
    )

    return detailedProducts.map((product) =>
        hydrateProductRelations(product, categories, producers),
    )
}

export async function getProductById(id: string) {
    const [productResponse, categories, producers] = await Promise.all([
        apiClient.get<ApiResponse<CmsProductDetail>>(`/api/v1/cms/products/${id}`),
        getProductCategories(),
        getProductProducers(),
    ])

    const product = mapProductFromApi(productResponse.data.data)

    return hydrateProductRelations(product, categories, producers)
}

export async function createProduct(payload: ProductPayload) {
    let createdProductId = ""

    try {
        const response = await apiClient.post<ApiResponse<CmsProductDetail>>(
            "/api/v1/cms/products",
            createProductRequest(payload),
        )

        const product = response.data.data
        createdProductId = product.id

        await apiClient.put(
            `/api/v1/cms/products/${product.id}/translations/es`,
            createTranslationRequest(payload),
        )

        await uploadProductImages(product.id, payload)

        return getProductById(product.id)
    } catch (error) {
        if (createdProductId) {
            await rollbackCreatedProduct(createdProductId)
        }

        throw error
    }
}

export async function updateProduct(id: string, payload: ProductPayload) {
    await apiClient.put<ApiResponse<CmsProductDetail>>(
        `/api/v1/cms/products/${id}`,
        createProductRequest(payload),
    )

    await apiClient.put(
        `/api/v1/cms/products/${id}/translations/es`,
        createTranslationRequest(payload),
    )

    await uploadProductImages(id, payload)

    return getProductById(id)
}

export async function deleteProduct(id: string) {
    await apiClient.delete(`/api/v1/cms/products/${id}`)
}

export async function publishProduct(id: string) {
    const response = await apiClient.patch<ApiResponse<CmsProductDetail>>(
        `/api/v1/cms/products/${id}/publish`,
    )

    return mapProductFromApi(response.data.data)
}

export async function unpublishProduct(id: string) {
    const response = await apiClient.patch<ApiResponse<CmsProductDetail>>(
        `/api/v1/cms/products/${id}/unpublish`,
    )

    return mapProductFromApi(response.data.data)
}

export async function archiveProduct(id: string) {
    const response = await apiClient.patch<ApiResponse<CmsProductDetail>>(
        `/api/v1/cms/products/${id}/archive`,
    )

    return mapProductFromApi(response.data.data)
}

export async function removeProductMedia(productId: string, productMediaId: string) {
    await apiClient.delete(`/api/v1/cms/products/${productId}/media/${productMediaId}`)
}