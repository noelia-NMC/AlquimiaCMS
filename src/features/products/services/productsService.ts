import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    CommercePage,
    ProductCategoryOption,
    ProductDetailResponse,
    ProductListParams,
    ProductProducerOption,
    ProductRequest,
    ProductSectionSettings,
    ProductSectionSettingsPayload,
    ProductSummaryResponse,
    ProductTranslationRequest,
    ProductTranslationResponse,
} from "../types/product.types"

const PRODUCTS_ENDPOINT = "/api/v1/cms/products"
const CATEGORIES_ENDPOINT = "/api/v1/cms/product-categories"
const PRODUCERS_ENDPOINT = "/api/v1/cms/producers"

interface ProductCategorySummaryApi {
    id: string
    parentId: string | null
    parentName: string | null
    name: string
    isActive: boolean
    isVisible: boolean
}

interface ProductProducerSummaryApi {
    id: string
    name: string
    isActive: boolean
    isPublished: boolean
}

function createProductListParams(params: ProductListParams) {
    return {
        search: params.search?.trim() || undefined,
        status: params.status,
        productType: params.productType,
        primaryCategoryId: params.primaryCategoryId || undefined,
        producerId: params.producerId || undefined,
        isFeatured: params.isFeatured,
        page: params.page ?? 0,
        size: params.size ?? 10,
        sortBy: params.sortBy ?? "createdAt",
        sortDir: params.sortDir ?? "desc",
    }
}

async function getAllCategoryOptions() {
    const firstResponse = await apiClient.get<
        ApiResponse<CommercePage<ProductCategorySummaryApi>>
    >(CATEGORIES_ENDPOINT, {
        params: {
            page: 0,
            size: 100,
            sortBy: "displayOrder",
            sortDir: "asc",
        },
    })

    const firstPage = firstResponse.data.data
    const items = [...firstPage.items]

    for (let page = 1; page < firstPage.totalPages; page += 1) {
        const response = await apiClient.get<
            ApiResponse<CommercePage<ProductCategorySummaryApi>>
        >(CATEGORIES_ENDPOINT, {
            params: {
                page,
                size: 100,
                sortBy: "displayOrder",
                sortDir: "asc",
            },
        })

        items.push(...response.data.data.items)
    }

    return items
}

async function getAllProducerOptions() {
    const firstResponse = await apiClient.get<
        ApiResponse<CommercePage<ProductProducerSummaryApi>>
    >(PRODUCERS_ENDPOINT, {
        params: {
            page: 0,
            size: 100,
            sortBy: "displayOrder",
            sortDir: "asc",
        },
    })

    const firstPage = firstResponse.data.data
    const items = [...firstPage.items]

    for (let page = 1; page < firstPage.totalPages; page += 1) {
        const response = await apiClient.get<
            ApiResponse<CommercePage<ProductProducerSummaryApi>>
        >(PRODUCERS_ENDPOINT, {
            params: {
                page,
                size: 100,
                sortBy: "displayOrder",
                sortDir: "asc",
            },
        })

        items.push(...response.data.data.items)
    }

    return items
}

export async function getProducts(
    params: ProductListParams = {},
): Promise<CommercePage<ProductSummaryResponse>> {
    const response = await apiClient.get<
        ApiResponse<CommercePage<ProductSummaryResponse>>
    >(PRODUCTS_ENDPOINT, {
        params: createProductListParams(params),
    })

    return response.data.data
}

export async function getProductSectionSettings() {
    const response = await apiClient.get<ApiResponse<ProductSectionSettings>>(
        `${PRODUCTS_ENDPOINT}/section`,
    )

    return response.data.data
}

export async function updateProductSectionSettings(
    payload: ProductSectionSettingsPayload,
) {
    const response = await apiClient.put<ApiResponse<ProductSectionSettings>>(
        `${PRODUCTS_ENDPOINT}/section`,
        {
            title: payload.title.trim(),
            description: payload.description.trim() || null,
            orderSection: payload.orderSection,
        },
    )

    return response.data.data
}

export async function getProductById(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductDetailResponse>>(
        `${PRODUCTS_ENDPOINT}/${productId}`,
    )

    return response.data.data
}

export async function createProduct(request: ProductRequest) {
    const response = await apiClient.post<ApiResponse<ProductDetailResponse>>(
        PRODUCTS_ENDPOINT,
        request,
    )

    return response.data.data
}

export async function updateProduct(productId: string, request: ProductRequest) {
    const response = await apiClient.put<ApiResponse<ProductDetailResponse>>(
        `${PRODUCTS_ENDPOINT}/${productId}`,
        request,
    )

    return response.data.data
}

export async function deleteProduct(productId: string) {
    await apiClient.delete(`${PRODUCTS_ENDPOINT}/${productId}`)
}

export async function publishProduct(productId: string) {
    const response = await apiClient.patch<ApiResponse<ProductDetailResponse>>(
        `${PRODUCTS_ENDPOINT}/${productId}/publish`,
    )

    return response.data.data
}

export async function unpublishProduct(productId: string) {
    const response = await apiClient.patch<ApiResponse<ProductDetailResponse>>(
        `${PRODUCTS_ENDPOINT}/${productId}/unpublish`,
    )

    return response.data.data
}

export async function archiveProduct(productId: string) {
    const response = await apiClient.patch<ApiResponse<ProductDetailResponse>>(
        `${PRODUCTS_ENDPOINT}/${productId}/archive`,
    )

    return response.data.data
}

export async function getProductTranslations(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductTranslationResponse[]>>(
        `${PRODUCTS_ENDPOINT}/${productId}/translations`,
    )

    return response.data.data
}

export async function upsertProductTranslation(
    productId: string,
    languageCode: string,
    request: ProductTranslationRequest,
) {
    const response = await apiClient.put<ApiResponse<ProductTranslationResponse>>(
        `${PRODUCTS_ENDPOINT}/${productId}/translations/${languageCode}`,
        request,
    )

    return response.data.data
}

export async function getProductCategories(): Promise<ProductCategoryOption[]> {
    const categories = await getAllCategoryOptions()

    return categories.map((category) => ({
        id: category.id,
        name: category.name,
        parentId: category.parentId ?? null,
        parentName: category.parentName ?? null,
        isActive: category.isActive,
        isVisible: category.isVisible,
    }))
}

export async function getProductProducers(): Promise<ProductProducerOption[]> {
    const producers = await getAllProducerOptions()

    return producers.map((producer) => ({
        id: producer.id,
        name: producer.name,
        isActive: producer.isActive,
        isPublished: producer.isPublished,
    }))
}
