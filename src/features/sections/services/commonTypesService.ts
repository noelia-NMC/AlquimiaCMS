import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    CommonTypeGroup,
    CommonTypeOption,
} from "../types/section.types"
import { normalizeNumber, normalizeNullableString } from "../utils/apiHelpers"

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

type CommonTypeGroupPurpose =
    | "action"
    | "linkType"
    | "linkTarget"
    | "mediaRole"

let commonTypeGroupsCache: CommonTypeGroup[] | null = null
const commonTypesCache = new Map<string, CommonTypeOption[]>()

function normalizeCode(value: string) {
    return value.trim().toUpperCase()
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
        description: normalizeNullableString(type.description),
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

async function getCachedCommonTypeGroups() {
    if (commonTypeGroupsCache) {
        return commonTypeGroupsCache
    }

    const response = await apiClient.get<ApiResponse<ApiCommonTypeGroup[]>>(
        "/api/v1/common/type-groups",
    )

    commonTypeGroupsCache = (response.data.data ?? []).map(mapCommonTypeGroup)

    return commonTypeGroupsCache
}

function findGroupByPurpose(
    groups: CommonTypeGroup[],
    purpose: CommonTypeGroupPurpose,
) {
    const normalizedGroups = groups.map((group) => ({
        ...group,
        normalizedCode: normalizeCode(group.code),
        normalizedDescription: normalizeCode(group.description ?? ""),
    }))

    if (purpose === "action") {
        return (
            normalizedGroups.find((group) => group.normalizedCode === "ACTION_TYPE") ??
            normalizedGroups.find((group) =>
                group.normalizedCode.includes("ACTION"),
            ) ??
            null
        )
    }

    if (purpose === "linkType") {
        return (
            normalizedGroups.find((group) => group.normalizedCode === "LINK_TYPE") ??
            normalizedGroups.find((group) => {
                return (
                    group.normalizedCode.includes("LINK") &&
                    group.normalizedCode.includes("TYPE")
                )
            }) ??
            null
        )
    }

    if (purpose === "linkTarget") {
        return (
            normalizedGroups.find(
                (group) => group.normalizedCode === "LINK_TARGET",
            ) ??
            normalizedGroups.find((group) => {
                return (
                    group.normalizedCode.includes("LINK") &&
                    group.normalizedCode.includes("TARGET")
                )
            }) ??
            null
        )
    }

    if (purpose === "mediaRole") {
        return (
            normalizedGroups.find((group) => {
                return (
                    group.normalizedCode === "IMAGE_ROLE" ||
                    group.normalizedCode === "MEDIA_ROLE" ||
                    group.normalizedCode === "ROLE_MEDIA"
                )
            }) ??
            normalizedGroups.find((group) => {
                return (
                    (group.normalizedCode.includes("IMAGE") ||
                        group.normalizedCode.includes("MEDIA")) &&
                    group.normalizedCode.includes("ROLE")
                )
            }) ??
            null
        )
    }

    return null
}

async function getCommonTypesFromResolvedGroup(
    purpose: CommonTypeGroupPurpose,
) {
    try {
        const groups = await getCachedCommonTypeGroups()
        const group = findGroupByPurpose(groups, purpose)

        if (!group) {
            return []
        }

        return await getCommonTypesByGroup(group.code)
    } catch {
        return []
    }
}

export async function getCommonTypeGroups() {
    return getCachedCommonTypeGroups()
}

export async function getCommonTypesByGroup(code: string) {
    const normalizedCode = normalizeCode(code)

    if (commonTypesCache.has(normalizedCode)) {
        return commonTypesCache.get(normalizedCode) ?? []
    }

    const response = await apiClient.get<ApiResponse<ApiCommonType[]>>(
        `/api/v1/common/type-groups/${code}/types`,
    )

    const types = sortCommonTypes((response.data.data ?? []).map(mapCommonType))

    commonTypesCache.set(normalizedCode, types)

    return types
}

export async function getCommonTypesByGroupSafe(code: string) {
    try {
        return await getCommonTypesByGroup(code)
    } catch {
        return []
    }
}

export async function getSectionDisplayTypes() {
    const groups = await getCachedCommonTypeGroups()

    const contentGroups = groups.filter((group) =>
        normalizeCode(group.code).startsWith("CONTENT_"),
    )

    const responses = await Promise.all(
        contentGroups.map((group) => getCommonTypesByGroupSafe(group.code)),
    )

    const uniqueTypes = new Map<string, CommonTypeOption>()

    responses.flat().forEach((type) => {
        uniqueTypes.set(type.id, type)
    })

    return sortCommonTypes(Array.from(uniqueTypes.values()))
}

export function getRenderLevelTypes() {
    const renderLevels: CommonTypeOption[] = [
        {
            id: "ONE_LEVEL",
            code: "ONE_LEVEL",
            description: "Render con cards o contenido compuesto",
            displayOrder: 1,
        },
        {
            id: "ZERO_LEVEL",
            code: "ZERO_LEVEL",
            description: "Render directo de sección",
            displayOrder: 2,
        },
    ]

    return renderLevels
}

export async function getActionTypes() {
    return getCommonTypesFromResolvedGroup("action")
}

export async function getLinkTypes() {
    return getCommonTypesFromResolvedGroup("linkType")
}

export async function getLinkTargetTypes() {
    return getCommonTypesFromResolvedGroup("linkTarget")
}

export async function getRoleMediaTypes() {
    return getCommonTypesFromResolvedGroup("mediaRole")
}