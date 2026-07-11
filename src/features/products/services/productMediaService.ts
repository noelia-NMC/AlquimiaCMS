import { apiClient } from "../../../services/apiClient"
import type { ProductPayload } from "../types/product.types"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

interface MediaAssetResponse {
    id: string
    mediaType: string
    storageProvider: string
    bucketName: string
    objectKey: string
    url: string
    fileName: string
    originalFileName: string
    mimeType: string
    sizeBytes: number
    width: number | null
    height: number | null
    durationSeconds: number | null
    posterMediaAssetId: string | null
    posterUrl: string | null
    altText: string | null
    caption: string | null
    isPublic: boolean
    isActive: boolean
}

export type ProductImageRole = "MAIN" | "GALLERY" | "THUMBNAIL" | "BANNER"

export interface ProductMediaRecord {
    id: string
    imageRole: ProductImageRole
    displayOrder: number
    isActive: boolean
    media: MediaAssetResponse
}

async function uploadMediaAsset(file: File) {
    const formData = new FormData()
    formData.append("file", file)

    const response = await apiClient.post<ApiResponse<MediaAssetResponse>>(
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

async function attachMediaToProduct(
    productId: string,
    mediaAssetId: string,
    imageRole: ProductImageRole,
    displayOrder: number,
) {
    const response = await apiClient.post<ApiResponse<ProductMediaRecord>>(
        `/api/v1/cms/products/${productId}/media`,
        {
            mediaAssetId,
            imageRole,
            displayOrder,
            isActive: true,
        },
    )

    return response.data.data
}

export async function getProductMediaAssets(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductMediaRecord[]>>(
        `/api/v1/cms/products/${productId}/media`,
    )

    return response.data.data
}

export async function removeMediaFromProduct(
    productId: string,
    productMediaId: string,
) {
    await apiClient.delete(
        `/api/v1/cms/products/${productId}/media/${productMediaId}`,
    )
}

export async function uploadProductImages(
    productId: string,
    payload: ProductPayload,
) {
    if (payload.mainImage?.file) {
        const media = await uploadMediaAsset(payload.mainImage.file)
        await attachMediaToProduct(productId, media.id, "MAIN", 0)
    }

    if (payload.hoverImage?.file) {
        const media = await uploadMediaAsset(payload.hoverImage.file)
        await attachMediaToProduct(productId, media.id, "GALLERY", 1)
    }
}