import type {
    ApiCommonType,
    ApiTypeGroup,
    CommonType,
    TypeGroup,
} from "../types/typeGroup.types"
import {
    normalizeBoolean,
    normalizeNumber,
    normalizeString,
} from "./typeGroupApiHelpers"

export function mapApiTypeGroup(group: ApiTypeGroup): TypeGroup {
    return {
        id: normalizeString(group.id),
        code: normalizeString(group.code),
        description: normalizeString(group.description),
    }
}

export function mapApiCommonType(type: ApiCommonType): CommonType {
    return {
        id: normalizeString(type.id),
        code: normalizeString(type.code),
        description: normalizeString(type.description),
        displayOrder: normalizeNumber(type.displayOrder, 0),
        isActive: normalizeBoolean(type.isActive, true),
    }
}

export function sortTypeGroups(groups: TypeGroup[]) {
    return [...groups].sort((firstGroup, secondGroup) =>
        firstGroup.code.localeCompare(secondGroup.code),
    )
}

export function sortCommonTypes(types: CommonType[]) {
    return [...types].sort((firstType, secondType) => {
        if (firstType.displayOrder !== secondType.displayOrder) {
            return firstType.displayOrder - secondType.displayOrder
        }

        return firstType.code.localeCompare(secondType.code)
    })
}