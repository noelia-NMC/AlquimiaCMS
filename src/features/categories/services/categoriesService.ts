import { apiClient } from "../../../services/apiClient"
import type {
    CategoryImage,
    CategoryPayload,
    CategoryRecord,
} from "../types/category.types"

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

interface CmsMediaAsset {
    id: string
    mediaType: string
    url?: string
    fileName?: string
    originalFileName?: string
    mimeType?: string
    sizeBytes?: number
    width?: number
    height?: number
    altText?: string
    caption?: string
}

interface CmsCategoryMedia {
    id: string
    mediaRole: string
    displayOrder: number
    isActive: boolean
    media?: CmsMediaAsset
}

interface CmsCategorySummary {
    id: string
    parentId?: string | null
    parentName?: string | null
    slug?: string
    name?: string
    description?: string
    displayOrder?: number
    isActive: boolean
    isVisible: boolean
    mainMedia?: CmsCategoryMedia | null
    createdAt?: string
    updatedAt?: string
}

interface CmsCategoryDetail extends CmsCategorySummary {
    parentSlug?: string | null
    translations?: Array<{
        id: string
        languageId: string
        languageCode: string
        slug?: string
        name?: string
        description?: string
        createdAt: string
        updatedAt: string
    }>
    mediaItems?: CmsCategoryMedia[]
    createdBy?: string
    updatedBy?: string
}

export interface CategoryListParams {
    search?: string
    isActive?: boolean
    isVisible?: boolean
    parentId?: string
    page?: number
    size?: number
    sortBy?: string
    sortDir?: "asc" | "desc"
}

export interface CategoryPage {
    items: CategoryRecord[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

function formatDate(value?: string) {
    if (!value) {
        return ""
    }

    return new Intl.DateTimeFormat("es-BO", {
        month: "long",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date(value))
}

function mapMediaAsset(mediaItem?: CmsCategoryMedia | null): CategoryImage | null {
    const media = mediaItem?.media

    if (!media?.url) {
        return null
    }

    return {
        id: mediaItem?.id,
        mediaAssetId: media.id,
        name:
            media.originalFileName ||
            media.fileName ||
            media.altText ||
            "Imagen de categoría",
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

function getMainImage(
    category: CmsCategorySummary | CmsCategoryDetail,
): CategoryImage | null {
    if ("mediaItems" in category) {
        const mainImage = category.mediaItems?.find(
            (item) => item.mediaRole === "MAIN_IMAGE",
        )

        return mapMediaAsset(mainImage)
    }

    return mapMediaAsset(category.mainMedia)
}

function mapCategoryFromApi(
    category: CmsCategorySummary | CmsCategoryDetail,
): CategoryRecord {
    const spanishTranslation =
        "translations" in category
            ? category.translations?.find(
                (translation) => translation.languageCode.toLowerCase() === "es",
            )
            : null

    return {
        id: category.id,
        parentId: category.parentId || "",
        parentName: category.parentName || "",
        slug: {
            en: category.slug || "",
            es: spanishTranslation?.slug || "",
        },
        name: {
            en: category.name || "",
            es: spanishTranslation?.name || "",
        },
        description: {
            en: category.description || "",
            es: spanishTranslation?.description || "",
        },
        displayOrder: String(category.displayOrder ?? 0),
        isActive: category.isActive,
        isVisible: category.isVisible,
        mainImage: getMainImage(category),
        createdAt: formatDate(category.createdAt),
        updatedAt: formatDate(category.updatedAt),
    }
}

function createCategoryRequest(payload: CategoryPayload) {
    return {
        parentId: payload.parentId || null,
        slug: payload.slug.en,
        name: payload.name.en,
        description: payload.description.en,
        displayOrder: Number(payload.displayOrder || 0),
        isActive: payload.isActive,
        isVisible: payload.isVisible,
    }
}

function createCategoryTranslationRequest(payload: CategoryPayload) {
    return {
        slug: payload.slug.es,
        name: payload.name.es,
        description: payload.description.es,
    }
}

async function uploadCategoryMediaAsset(file: File) {
    const formData = new FormData()
    formData.append("file", file)

    const response = await apiClient.post<ApiResponse<CmsMediaAsset>>(
        "/api/v1/cms/media/assets/upload",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        },
    )

    return response.data.data
}

export function mapCategoryToPayload(category: CategoryRecord): CategoryPayload {
    return {
        parentId: category.parentId,
        slug: category.slug,
        name: category.name,
        description: category.description,
        displayOrder: category.displayOrder,
        isActive: category.isActive,
        isVisible: category.isVisible,
        mainImage: category.mainImage,
    }
}

export async function getCategories(
    params: CategoryListParams = {},
): Promise<CategoryPage> {
    const response = await apiClient.get<ApiResponse<ApiPage<CmsCategorySummary>>>(
        "/api/v1/cms/product-categories",
        {
            params: {
                search: params.search?.trim() || undefined,
                isActive: params.isActive,
                isVisible: params.isVisible,
                parentId: params.parentId || undefined,
                page: params.page ?? 0,
                size: params.size ?? 10,
                sortBy: params.sortBy || "displayOrder",
                sortDir: params.sortDir || "asc",
            },
        },
    )

    const page = response.data.data

    return {
        ...page,
        items: page.items.map(mapCategoryFromApi),
    }
}

export async function getCategoryOptions() {
    const categories: CategoryRecord[] = []
    let currentPage = 0
    let totalPages = 1

    while (currentPage < totalPages) {
        const response = await getCategories({
            page: currentPage,
            size: 100,
            sortBy: "displayOrder",
            sortDir: "asc",
        })

        categories.push(...response.items)
        totalPages = response.totalPages
        currentPage += 1
    }

    return categories
}

export async function getCategoryById(id: string) {
    const response = await apiClient.get<ApiResponse<CmsCategoryDetail>>(
        `/api/v1/cms/product-categories/${id}`,
    )

    return mapCategoryFromApi(response.data.data)
}

export async function createCategory(payload: CategoryPayload) {
    const response = await apiClient.post<ApiResponse<CmsCategoryDetail>>(
        "/api/v1/cms/product-categories",
        createCategoryRequest(payload),
    )

    return mapCategoryFromApi(response.data.data)
}

export async function updateCategory(id: string, payload: CategoryPayload) {
    const response = await apiClient.put<ApiResponse<CmsCategoryDetail>>(
        `/api/v1/cms/product-categories/${id}`,
        createCategoryRequest(payload),
    )

    return mapCategoryFromApi(response.data.data)
}

export async function updateCategorySpanishTranslation(
    id: string,
    payload: CategoryPayload,
) {
    await apiClient.put(
        `/api/v1/cms/product-categories/${id}/translations/es`,
        createCategoryTranslationRequest(payload),
    )
}

export async function deleteCategory(id: string) {
    await apiClient.delete(`/api/v1/cms/product-categories/${id}`)
}

export async function attachCategoryMedia(
    categoryId: string,
    mediaAssetId: string,
) {
    const response = await apiClient.post<ApiResponse<CmsCategoryMedia>>(
        `/api/v1/cms/product-categories/${categoryId}/media`,
        {
            mediaAssetId,
            mediaRole: "MAIN_IMAGE",
            displayOrder: 0,
            isActive: true,
        },
    )

    return response.data.data
}

export async function removeCategoryMedia(
    categoryId: string,
    categoryMediaId: string,
) {
    await apiClient.delete(
        `/api/v1/cms/product-categories/${categoryId}/media/${categoryMediaId}`,
    )
}

export async function replaceCategoryMedia(
    categoryId: string,
    previousImage: CategoryImage | null,
    nextImage: CategoryImage | null,
) {
    if (!nextImage?.file) {
        if (!nextImage && previousImage?.id) {
            await removeCategoryMedia(categoryId, previousImage.id)
        }

        return
    }

    const mediaAsset = await uploadCategoryMediaAsset(nextImage.file)

    if (previousImage?.id) {
        await removeCategoryMedia(categoryId, previousImage.id)
    }

    try {
        await attachCategoryMedia(categoryId, mediaAsset.id)
    } catch (error) {
        if (previousImage?.mediaAssetId) {
            try {
                await attachCategoryMedia(categoryId, previousImage.mediaAssetId)
            } catch {
                throw error
            }
        }

        throw error
    }
}