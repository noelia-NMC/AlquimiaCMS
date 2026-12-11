import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    MediaAssetResponse,
    ProductDetailResponse,
    ProductMediaAttachRequest,
    ProductMediaResponse,
    ProductMediaRole,
} from "../types/product.types"
import { validateProductImageFile } from "../utils/productValidation"
import {
    optimizeProductImageForUpload,
    type ProductImageOptimizationPreset,
} from "../utils/productImageOptimization"

const MEDIA_ASSETS_ENDPOINT = "/api/v1/cms/media/assets"
const PRODUCTS_ENDPOINT = "/api/v1/cms/products"

export interface ProductMediaUploadOptions {
    folder?: string
    altText?: string
    caption?: string
    optimizationPreset?: ProductImageOptimizationPreset
}

export interface ProductMediaReplaceOptions extends ProductMediaUploadOptions {
    displayOrder?: number
    previousProductMediaId?: string | null
}

function cleanOptionalText(value?: string) {
    const cleanValue = value?.trim()
    return cleanValue || undefined
}

export async function uploadMediaAsset(
    file: File,
    options: ProductMediaUploadOptions = {},
) {
    const validationError = validateProductImageFile(file)

    if (validationError) {
        throw new Error(validationError)
    }

    const uploadFile = file.type.startsWith("image/")
        ? await optimizeProductImageForUpload(
              file,
              options.optimizationPreset ?? "MAIN",
          )
        : file
    const optimizedValidationError = validateProductImageFile(uploadFile)

    if (optimizedValidationError) {
        throw new Error(optimizedValidationError)
    }

    const formData = new FormData()
    formData.append("file", uploadFile)

    const response = await apiClient.post<ApiResponse<MediaAssetResponse>>(
        `${MEDIA_ASSETS_ENDPOINT}/upload`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
            params: {
                folder: cleanOptionalText(options.folder) ?? "products",
                altText: cleanOptionalText(options.altText),
                caption: cleanOptionalText(options.caption),
            },
        },
    )

    return response.data.data
}

export async function attachMediaToProduct(
    productId: string,
    request: ProductMediaAttachRequest,
) {
    const response = await apiClient.post<ApiResponse<ProductMediaResponse>>(
        `${PRODUCTS_ENDPOINT}/${productId}/media`,
        request,
    )

    return response.data.data
}

export async function getProductMediaAssets(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductDetailResponse>>(
        `${PRODUCTS_ENDPOINT}/${productId}`,
    )

    return response.data.data.mediaItems ?? []
}

export async function removeMediaFromProduct(
    productId: string,
    productMediaId: string,
) {
    await apiClient.delete(
        `${PRODUCTS_ENDPOINT}/${productId}/media/${productMediaId}`,
    )
}

export async function uploadAndAttachProductMedia(
    productId: string,
    file: File,
    imageRole: ProductMediaRole,
    options: ProductMediaUploadOptions & { displayOrder?: number } = {},
) {
    const mediaAsset = await uploadMediaAsset(file, {
        ...options,
        optimizationPreset: imageRole,
    })

    return attachMediaToProduct(productId, {
        mediaAssetId: mediaAsset.id,
        imageRole,
        displayOrder: Math.max(0, Math.trunc(options.displayOrder ?? 0)),
        isActive: true,
    })
}

export async function replaceProductMedia(
    productId: string,
    file: File,
    imageRole: ProductMediaRole,
    options: ProductMediaReplaceOptions = {},
) {
    const attachedMedia = await uploadAndAttachProductMedia(
        productId,
        file,
        imageRole,
        options,
    )

    if (
        options.previousProductMediaId &&
        options.previousProductMediaId !== attachedMedia.id
    ) {
        await removeMediaFromProduct(
            productId,
            options.previousProductMediaId,
        )
    }

    return attachedMedia
}
