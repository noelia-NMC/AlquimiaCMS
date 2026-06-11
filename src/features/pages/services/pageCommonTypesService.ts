import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    CommonTypeGroup,
    CommonTypeOption,
} from "../types/page.types"
import { normalizeNumber } from "../utils/pageApiHelpers"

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

function findGroupCodeByCandidates(
    groups: CommonTypeGroup[],
    candidates: string[],
) {
    const normalizedCandidates = candidates.map(normalizeCode)

    return (
        groups.find((group) =>
            normalizedCandidates.includes(normalizeCode(group.code)),
        )?.code ?? ""
    )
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

export async function getCommonTypesByExistingGroup(candidates: string[]) {
    try {
        const groups = await getCommonTypeGroups()
        const groupCode = findGroupCodeByCandidates(groups, candidates)

        if (!groupCode) {
            return []
        }

        return await getCommonTypesByGroup(groupCode)
    } catch {
        return []
    }
}

export async function getPageSectionDisplayTypes() {
    const groups = await getCommonTypeGroups()

    const sectionGroups = groups.filter((group) => {
        const normalizedCode = normalizeCode(group.code)

        return normalizedCode.startsWith("CONTENT_")
    })

    const responses = await Promise.all(
        sectionGroups.map(async (group) => {
            try {
                return await getCommonTypesByGroup(group.code)
            } catch {
                return []
            }
        }),
    )

    const uniqueTypes = new Map<string, CommonTypeOption>()

    responses.flat().forEach((type) => {
        uniqueTypes.set(type.id, type)
    })

    return sortCommonTypes(Array.from(uniqueTypes.values()))
}

export async function getRoleMediaTypes() {
    return getCommonTypesByExistingGroup([
        "IMAGE_ROLE",
        "ROLE_MEDIA",
        "MEDIA_ROLE",
        "MEDIA_TYPE",
    ])
}

export async function getActionTypes() {
    return getCommonTypesByExistingGroup(["ACTION_TYPE"])
}

export async function getLinkTypes() {
    return getCommonTypesByExistingGroup(["LINK_TYPE"])
}

export async function getLinkTargetTypes() {
    return getCommonTypesByExistingGroup(["LINK_TARGET"])
}

export function findCommonTypeIdByValue(
    types: CommonTypeOption[],
    value?: string | null,
) {
    if (!value) {
        return ""
    }

    const normalizedValue = normalizeCode(value)

    return (
        types.find((type) => {
            const normalizedId = normalizeCode(type.id)
            const normalizedTypeCode = normalizeCode(type.code)
            const normalizedDescription = normalizeCode(type.description ?? "")

            return (
                normalizedId === normalizedValue ||
                normalizedTypeCode === normalizedValue ||
                normalizedDescription === normalizedValue
            )
        })?.id ?? ""
    )
}