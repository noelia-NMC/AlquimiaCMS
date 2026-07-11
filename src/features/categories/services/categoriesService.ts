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
        name: media.originalFileName || media.fileName || media.altText || "Imagen de categoría",
        dimensions: media.width && media.height ? `${media.width} x ${media.height}` : "Imagen cargada",
        size: media.sizeBytes
            ? `${Math.max(1, Math.round(media.sizeBytes / 1024))} kB`
            : "Tamaño no disponible",
        url: media.url,
    }
}

function getMainImage(category: CmsCategorySummary | CmsCategoryDetail) {
    if ("mediaItems" in category) {
        const mainMedia = category.mediaItems?.find(
            (item) => item.mediaRole === "MAIN_IMAGE",
        )

        return mapMediaAsset(mainMedia)
    }

    return mapMediaAsset(category.mainMedia)
}

function mapCategoryFromApi(category: CmsCategorySummary | CmsCategoryDetail): CategoryRecord {
    const spanishTranslation =
        "translations" in category
            ? category.translations?.find((translation) => translation.languageCode === "es")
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
        isVisible: payload.isActive ? payload.isVisible : false,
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

async function uploadCategoryImage(categoryId: string, image: CategoryImage | null) {
    if (!image?.file) {
        return
    }

    const mediaAsset = await uploadCategoryMediaAsset(image.file)

    await attachCategoryMedia(categoryId, mediaAsset.id, "MAIN_IMAGE")
}

async function uploadCategoryImages(categoryId: string, payload: CategoryPayload) {
    await uploadCategoryImage(categoryId, payload.mainImage)
}

async function rollbackCreatedCategory(categoryId: string) {
    try {
        await deleteCategory(categoryId)
    } catch {
        //si falla elrollback, no hacemos nada ya que el error original es más relevante para el usuario
    }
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

export async function getCategories() {
    const response = await apiClient.get<ApiResponse<ApiPage<CmsCategorySummary>>>(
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

    const categories = response.data.data.items

    const detailedCategories = await Promise.all(
        categories.map(async (category) => {
            try {
                return await getCategoryById(category.id)
            } catch {
                return mapCategoryFromApi(category)
            }
        }),
    )

    return detailedCategories
}

export async function getCategoryById(id: string) {
    const response = await apiClient.get<ApiResponse<CmsCategoryDetail>>(
        `/api/v1/cms/product-categories/${id}`,
    )

    return mapCategoryFromApi(response.data.data)
}

export async function createCategory(payload: CategoryPayload) {
    let createdCategoryId = ""

    try {
        const response = await apiClient.post<ApiResponse<CmsCategoryDetail>>(
            "/api/v1/cms/product-categories",
            createCategoryRequest(payload),
        )

        const category = response.data.data
        createdCategoryId = category.id

        await apiClient.put(
            `/api/v1/cms/product-categories/${category.id}/translations/es`,
            createCategoryTranslationRequest(payload),
        )

        await uploadCategoryImages(category.id, payload)

        return getCategoryById(category.id)
    } catch (error) {
        if (createdCategoryId) {
            await rollbackCreatedCategory(createdCategoryId)
        }

        throw error
    }
}

export async function updateCategory(id: string, payload: CategoryPayload) {
    await apiClient.put<ApiResponse<CmsCategoryDetail>>(
        `/api/v1/cms/product-categories/${id}`,
        createCategoryRequest(payload),
    )

    await apiClient.put(
        `/api/v1/cms/product-categories/${id}/translations/es`,
        createCategoryTranslationRequest(payload),
    )

    await uploadCategoryImages(id, payload)

    return getCategoryById(id)
}

export async function deleteCategory(id: string) {
    await apiClient.delete(`/api/v1/cms/product-categories/${id}`)
}

export async function attachCategoryMedia(
    categoryId: string,
    mediaAssetId: string,
    mediaRole = "MAIN_IMAGE",
) {
    const response = await apiClient.post(
        `/api/v1/cms/product-categories/${categoryId}/media`,
        {
            mediaAssetId,
            mediaRole,
            displayOrder: 0,
            isActive: true,
        },
    )

    return response.data
}

export async function removeCategoryMedia(categoryId: string, categoryMediaId: string) {
    await apiClient.delete(
        `/api/v1/cms/product-categories/${categoryId}/media/${categoryMediaId}`,
    )
}