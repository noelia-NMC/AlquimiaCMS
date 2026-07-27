import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    CommercePage,
    ProductOptionAssignmentRequest,
    ProductOptionAssignmentResponse,
    ProductOptionGroupPayload,
    ProductOptionGroupRequest,
    ProductOptionGroupResponse,
    ProductOptionValueRequest,
    SortDirection,
} from "../types/product.types"

const PRODUCTS_ENDPOINT = "/api/v1/cms/products"
const OPTION_GROUPS_ENDPOINT = `${PRODUCTS_ENDPOINT}/options/groups`
const OPTION_GROUP_PAGE_SIZE = 100

interface ProductOptionGroupListParams {
    search?: string
    isActive?: boolean
    page?: number
    size?: number
    sortBy?: "displayOrder" | "name" | "code" | "createdAt" | "updatedAt"
    sortDir?: SortDirection
}

function getOptionGroupEndpoint(groupId: string) {
    return `${OPTION_GROUPS_ENDPOINT}/${groupId}`
}

function getProductOptionAssignmentsEndpoint(productId: string) {
    return `${PRODUCTS_ENDPOINT}/${productId}/option-groups`
}

function getProductOptionAssignmentEndpoint(
    productId: string,
    optionGroupId: string,
) {
    return `${getProductOptionAssignmentsEndpoint(productId)}/${optionGroupId}`
}

function toNonNegativeInteger(value: string) {
    const numericValue = Number(value)

    if (!Number.isFinite(numericValue)) {
        return 0
    }

    return Math.max(0, Math.trunc(numericValue))
}

function toPositiveInteger(value: string) {
    return Math.max(1, toNonNegativeInteger(value))
}

function normalizeOptionValue(
    value: ProductOptionGroupPayload["values"][number],
): ProductOptionValueRequest {
    const priceDelta = Number(value.priceDelta)

    return {
        code: value.code.trim().toUpperCase(),
        label: value.label.trim(),
        description: value.description.trim() || undefined,
        priceDelta:
            Number.isFinite(priceDelta) && priceDelta >= 0 ? priceDelta : 0,
        isDefault: value.isDefault,
        displayOrder: toNonNegativeInteger(value.displayOrder),
        isActive: value.isActive,
    }
}

export function normalizeProductOptionGroupRequest(
    draft: ProductOptionGroupPayload,
): ProductOptionGroupRequest {
    const minSelections = toNonNegativeInteger(draft.minSelections)
    const maxSelections =
        draft.inputType === "SINGLE_SELECT"
            ? 1
            : toPositiveInteger(draft.maxSelections)

    return {
        code: draft.code.trim().toUpperCase(),
        name: draft.name.trim(),
        description: draft.description.trim() || undefined,
        inputType: draft.inputType,
        isRequired: draft.isRequired,
        minSelections,
        maxSelections,
        displayOrder: toNonNegativeInteger(draft.displayOrder),
        isActive: draft.isActive,
        values: draft.values.map(normalizeOptionValue),
    }
}

export function normalizeProductOptionAssignmentRequest(
    draft: ProductOptionAssignmentRequest,
): ProductOptionAssignmentRequest {
    const normalizedDraft: ProductOptionAssignmentRequest = {
        optionGroupId: draft.optionGroupId.trim(),
        isActive: draft.isActive ?? true,
    }

    if (draft.isRequiredOverride !== undefined) {
        normalizedDraft.isRequiredOverride = draft.isRequiredOverride
    }

    if (draft.displayOrderOverride !== undefined) {
        normalizedDraft.displayOrderOverride = Math.max(
            0,
            Math.trunc(draft.displayOrderOverride),
        )
    }

    return normalizedDraft
}

export async function getProductOptionGroups(
    params: ProductOptionGroupListParams = {},
) {
    const response = await apiClient.get<
        ApiResponse<CommercePage<ProductOptionGroupResponse>>
    >(OPTION_GROUPS_ENDPOINT, { params })

    return response.data.data
}

export async function getAllProductOptionGroups(
    params: Omit<ProductOptionGroupListParams, "page" | "size"> = {},
) {
    const groups: ProductOptionGroupResponse[] = []
    let page = 0
    let isLastPage = false

    while (!isLastPage) {
        const response = await getProductOptionGroups({
            ...params,
            page,
            size: OPTION_GROUP_PAGE_SIZE,
        })

        groups.push(...response.items)
        isLastPage = response.last || page + 1 >= response.totalPages
        page += 1
    }

    return groups
}

export async function getProductOptionGroup(groupId: string) {
    const response = await apiClient.get<
        ApiResponse<ProductOptionGroupResponse>
    >(getOptionGroupEndpoint(groupId))

    return response.data.data
}

export async function createProductOptionGroup(
    draft: ProductOptionGroupPayload,
) {
    const response = await apiClient.post<
        ApiResponse<ProductOptionGroupResponse>
    >(OPTION_GROUPS_ENDPOINT, normalizeProductOptionGroupRequest(draft))

    return response.data.data
}

export async function updateProductOptionGroup(
    groupId: string,
    draft: ProductOptionGroupPayload,
) {
    const response = await apiClient.put<
        ApiResponse<ProductOptionGroupResponse>
    >(
        getOptionGroupEndpoint(groupId),
        normalizeProductOptionGroupRequest(draft),
    )

    return response.data.data
}

export async function deleteProductOptionGroup(groupId: string) {
    await apiClient.delete(getOptionGroupEndpoint(groupId))
}

export async function getProductOptionAssignments(productId: string) {
    const response = await apiClient.get<
        ApiResponse<ProductOptionAssignmentResponse[]>
    >(getProductOptionAssignmentsEndpoint(productId))

    return response.data.data
}

export async function assignProductOptionGroup(
    productId: string,
    draft: ProductOptionAssignmentRequest,
) {
    const response = await apiClient.post<
        ApiResponse<ProductOptionAssignmentResponse>
    >(
        getProductOptionAssignmentsEndpoint(productId),
        normalizeProductOptionAssignmentRequest(draft),
    )

    return response.data.data
}

export async function removeProductOptionGroup(
    productId: string,
    optionGroupId: string,
) {
    await apiClient.delete(
        getProductOptionAssignmentEndpoint(productId, optionGroupId),
    )
}
