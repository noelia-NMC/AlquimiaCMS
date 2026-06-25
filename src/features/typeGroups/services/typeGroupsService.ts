import { apiClient } from "../../../services/apiClient"
import type {
    ApiCommonType,
    ApiMaybeResponse,
    ApiResponse,
    ApiTypeGroup,
    CommonType,
    CommonTypeFormValues,
    TypeGroup,
    TypeGroupFormValues,
} from "../types/typeGroup.types"
import {
    normalizeCodeInput,
    removeEmptyValues,
    unwrapApiData,
} from "../utils/typeGroupApiHelpers"
import {
    mapApiCommonType,
    mapApiTypeGroup,
    sortCommonTypes,
    sortTypeGroups,
} from "../utils/typeGroupMappers"

function createTypeGroupPayload(values: TypeGroupFormValues) {
    return {
        code: normalizeCodeInput(values.code),
        description: values.description.trim(),
    }
}

function createCommonTypePayload(values: CommonTypeFormValues) {
    return removeEmptyValues({
        code: normalizeCodeInput(values.code),
        description: values.description.trim(),
        displayOrder: values.displayOrder,
        isActive: values.isActive,
    })
}

export function createEmptyTypeGroupFormValues(): TypeGroupFormValues {
    return {
        code: "",
        description: "",
    }
}

export function createEmptyCommonTypeFormValues(): CommonTypeFormValues {
    return {
        code: "",
        description: "",
        displayOrder: 0,
        isActive: true,
    }
}

export function mapTypeGroupToFormValues(
    group: TypeGroup,
): TypeGroupFormValues {
    return {
        code: group.code,
        description: group.description,
    }
}

export function mapCommonTypeToFormValues(
    type: CommonType,
): CommonTypeFormValues {
    return {
        code: type.code,
        description: type.description,
        displayOrder: type.displayOrder,
        isActive: type.isActive,
    }
}

export async function getTypeGroups(): Promise<TypeGroup[]> {
    const response = await apiClient.get<ApiResponse<ApiTypeGroup[]>>(
        "/api/v1/common/type-groups",
    )

    return sortTypeGroups((response.data.data ?? []).map(mapApiTypeGroup))
}

export async function createTypeGroup(
    values: TypeGroupFormValues,
): Promise<TypeGroup> {
    const response = await apiClient.post<ApiMaybeResponse<ApiTypeGroup>>(
        "/api/v1/common/type-groups",
        createTypeGroupPayload(values),
    )

    return mapApiTypeGroup(unwrapApiData(response.data))
}

export async function updateTypeGroup(
    groupId: string,
    values: TypeGroupFormValues,
): Promise<TypeGroup> {
    const response = await apiClient.put<ApiMaybeResponse<ApiTypeGroup>>(
        `/api/v1/common/type-groups/${groupId}`,
        createTypeGroupPayload(values),
    )

    return mapApiTypeGroup(unwrapApiData(response.data))
}

export async function deleteTypeGroup(groupId: string) {
    await apiClient.delete(`/api/v1/common/type-groups/${groupId}`)
}

export async function getTypesByGroupCode(
    groupCode: string,
): Promise<CommonType[]> {
    const response = await apiClient.get<ApiResponse<ApiCommonType[]>>(
        `/api/v1/common/type-groups/${groupCode}/types`,
    )

    return sortCommonTypes((response.data.data ?? []).map(mapApiCommonType))
}

export async function createTypeInsideGroup(
    groupCode: string,
    values: CommonTypeFormValues,
): Promise<CommonType> {
    const response = await apiClient.post<ApiMaybeResponse<ApiCommonType>>(
        `/api/v1/common/type-groups/${groupCode}/types`,
        createCommonTypePayload(values),
    )

    return mapApiCommonType(unwrapApiData(response.data))
}

export async function updateTypeInsideGroup(
    groupCode: string,
    typeId: string,
    values: CommonTypeFormValues,
): Promise<CommonType> {
    const response = await apiClient.put<ApiMaybeResponse<ApiCommonType>>(
        `/api/v1/common/type-groups/${groupCode}/types/${typeId}`,
        createCommonTypePayload(values),
    )

    return mapApiCommonType(unwrapApiData(response.data))
}

export async function deleteTypeInsideGroup(groupCode: string, typeId: string) {
    await apiClient.delete(
        `/api/v1/common/type-groups/${groupCode}/types/${typeId}`,
    )
}