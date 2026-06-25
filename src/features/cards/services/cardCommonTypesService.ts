import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    CommonTypeGroup,
    CommonTypeOption,
} from "../types/card.types"
import { normalizeNumber } from "../utils/cardApiHelpers"

interface ApiCommonTypeGroup {
    id: string
    code: string
    description?: string | null
}

interface ApiCommonType {
    id: string
    code: string
    description?: string | null
    displayOrder?: number | null
}

function mapCommonTypeGroup(group: ApiCommonTypeGroup): CommonTypeGroup {
    return {
        id: group.id,
        code: group.code,
        description: group.description ?? null,
    }
}

function mapCommonType(type: ApiCommonType): CommonTypeOption {
    return {
        id: type.id,
        code: type.code,
        description: type.description ?? null,
        displayOrder: normalizeNumber(type.displayOrder, 0),
    }
}

function sortCommonTypes(types: CommonTypeOption[]) {
    return [...types].sort((firstType, secondType) => {
        if (firstType.displayOrder !== secondType.displayOrder) {
            return firstType.displayOrder - secondType.displayOrder
        }

        return firstType.code.localeCompare(secondType.code)
    })
}

function normalizeCode(value: string) {
    return value.trim().toUpperCase()
}

function findGroupCode(
    groups: CommonTypeGroup[],
    exactCodes: string[],
    includesAll: string[],
) {
    const normalizedExactCodes = exactCodes.map(normalizeCode)

    const exactGroup = groups.find((group) =>
        normalizedExactCodes.includes(normalizeCode(group.code)),
    )

    if (exactGroup) {
        return exactGroup.code
    }

    const normalizedTokens = includesAll.map(normalizeCode)

    const includedGroup = groups.find((group) => {
        const normalizedGroupCode = normalizeCode(group.code)

        return normalizedTokens.every((token) => normalizedGroupCode.includes(token))
    })

    return includedGroup?.code ?? ""
}

export async function getCommonTypeGroups() {
    const response = await apiClient.get<ApiResponse<ApiCommonTypeGroup[]>>(
        "/api/v1/common/type-groups",
    )

    return (response.data.data ?? []).map(mapCommonTypeGroup)
}

export async function getCommonTypesByGroup(code: string) {
    const response = await apiClient.get<ApiResponse<ApiCommonType[]>>(
        `/api/v1/common/type-groups/${code}/types`,
    )

    return sortCommonTypes((response.data.data ?? []).map(mapCommonType))
}

async function getCommonTypesByResolvedGroup(
    exactCodes: string[],
    includesAll: string[],
) {
    try {
        const groups = await getCommonTypeGroups()
        const groupCode = findGroupCode(groups, exactCodes, includesAll)

        if (!groupCode) {
            return []
        }

        return await getCommonTypesByGroup(groupCode)
    } catch {
        return []
    }
}

export async function getRoleMediaTypes() {
    return getCommonTypesByResolvedGroup(
        ["ROLE_MEDIA", "MEDIA_ROLE", "IMAGE_ROLE"],
        ["ROLE", "MEDIA"],
    )
}

export async function getActionTypes() {
    return getCommonTypesByResolvedGroup(
        ["ACTION_TYPE", "ACTIONS_TYPE"],
        ["ACTION", "TYPE"],
    )
}

export async function getLinkTypes() {
    return getCommonTypesByResolvedGroup(
        ["LINK_TYPE", "URL_TYPE"],
        ["LINK", "TYPE"],
    )
}

export async function getLinkTargetTypes() {
    return getCommonTypesByResolvedGroup(
        ["LINK_TARGET", "TARGET_TYPE"],
        ["LINK", "TARGET"],
    )
}