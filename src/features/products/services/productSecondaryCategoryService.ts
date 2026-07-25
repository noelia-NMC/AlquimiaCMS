import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    ProductCategoryAssignmentRequest,
    ProductCategoryAssignmentResponse,
} from "../types/product.types"

const PRODUCTS_ENDPOINT = "/api/v1/cms/products"

function getSecondaryCategoriesEndpoint(productId: string) {
    return `${PRODUCTS_ENDPOINT}/${productId}/categories`
}

function getSecondaryCategoryEndpoint(productId: string, categoryId: string) {
    return `${getSecondaryCategoriesEndpoint(productId)}/${categoryId}`
}

function toNonNegativeInteger(value: number | undefined) {
    if (value === undefined || !Number.isFinite(value)) {
        return 0
    }

    return Math.max(0, Math.trunc(value))
}

export function normalizeProductCategoryAssignmentRequest(
    draft: ProductCategoryAssignmentRequest,
): ProductCategoryAssignmentRequest {
    return {
        categoryId: draft.categoryId.trim(),
        displayOrder: toNonNegativeInteger(draft.displayOrder),
    }
}

export async function getProductSecondaryCategories(productId: string) {
    const response = await apiClient.get<
        ApiResponse<ProductCategoryAssignmentResponse[]>
    >(getSecondaryCategoriesEndpoint(productId))

    return response.data.data
}

export async function createProductSecondaryCategory(
    productId: string,
    draft: ProductCategoryAssignmentRequest,
) {
    const response = await apiClient.post<
        ApiResponse<ProductCategoryAssignmentResponse>
    >(
        getSecondaryCategoriesEndpoint(productId),
        normalizeProductCategoryAssignmentRequest(draft),
    )

    return response.data.data
}

export async function updateProductSecondaryCategory(
    productId: string,
    categoryId: string,
    draft: ProductCategoryAssignmentRequest,
) {
    const normalizedDraft = normalizeProductCategoryAssignmentRequest({
        ...draft,
        categoryId,
    })
    const response = await apiClient.put<
        ApiResponse<ProductCategoryAssignmentResponse>
    >(
        getSecondaryCategoryEndpoint(productId, categoryId),
        normalizedDraft,
    )

    return response.data.data
}

export async function deleteProductSecondaryCategory(
    productId: string,
    categoryId: string,
) {
    await apiClient.delete(getSecondaryCategoryEndpoint(productId, categoryId))
}
