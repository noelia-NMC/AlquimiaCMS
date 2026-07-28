import { apiClient } from "../../../services/apiClient"
import type {
    ApiCmsMenu,
    ApiCmsRole,
    ApiPage,
    ApiResponse,
    CmsMenu,
    CmsRole,
    RoleFormValues,
    RolesPageData,
    RolesQueryParams,
} from "../types/role.types"
import {
    normalizeBoolean,
    normalizeNumber,
    normalizeString,
} from "../utils/rolesApiHelpers"


interface CmsAccessMenuPayload {
    icon?: string
    title: string
    subtitle?: string
    path: string
    sortOrder?: number
    isActive?: boolean
}

const REQUIRED_ROLES_MENU: CmsAccessMenuPayload = {
    icon: "shield-check",
    title: "Roles",
    subtitle: "General",
    path: "/roles",
    sortOrder: 20,
    isActive: true,
}

function normalizeComparableText(value: string) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase()
}

function isRolesMenu(menu: CmsMenu) {
    const title = normalizeComparableText(menu.title)
    const path = normalizeComparableText(menu.path)

    return title === "roles" || path === "/roles"
}

function mapApiMenu(menu: ApiCmsMenu): CmsMenu {
    return {
        id: normalizeString(menu.id),
        icon: normalizeString(menu.icon),
        title: normalizeString(menu.title),
        subtitle: normalizeString(menu.subtitle),
        path: normalizeString(menu.path),
        section: normalizeString(menu.section) || normalizeString(menu.subtitle),
        sortOrder: normalizeNumber(menu.sortOrder),
        isActive: normalizeBoolean(menu.isActive, true),
        createdAt: normalizeString(menu.createdAt),
        updatedAt: normalizeString(menu.updatedAt),
    }
}

function mapApiRole(role: ApiCmsRole): CmsRole {
    return {
        id: normalizeString(role.id),
        systemCode: normalizeString(role.systemCode),
        code: normalizeString(role.code),
        name: normalizeString(role.name),
        description: normalizeString(role.description),
        isSystem: normalizeBoolean(role.isSystem),
        menus: (role.menus ?? []).map(mapApiMenu),
        createdAt: normalizeString(role.createdAt),
        updatedAt: normalizeString(role.updatedAt),
    }
}

function createRolePayload(values: RoleFormValues) {
    return {
        code: values.code.trim().toUpperCase().replace(/\s+/g, "_"),
        name: values.name.trim(),
        description: values.description.trim() || null,
    }
}

export function createEmptyRoleFormValues(): RoleFormValues {
    return {
        code: "",
        name: "",
        description: "",
    }
}

export function mapRoleToFormValues(role: CmsRole): RoleFormValues {
    return {
        code: role.code,
        name: role.name,
        description: role.description,
    }
}

export async function getRoles(
    params: RolesQueryParams,
): Promise<RolesPageData> {
    const response = await apiClient.get<
        ApiResponse<ApiPage<ApiCmsRole>>
    >("/api/v1/cms/access/roles", {
        params,
    })

    const pageData = response.data.data

    return {
        items: (pageData.items ?? []).map(mapApiRole),
        page: normalizeNumber(pageData.page),
        size: normalizeNumber(pageData.size, params.size ?? 10),
        totalElements: normalizeNumber(pageData.totalElements),
        totalPages: Math.max(1, normalizeNumber(pageData.totalPages, 1)),
        first: normalizeBoolean(pageData.first, true),
        last: normalizeBoolean(pageData.last, true),
    }
}

export async function getRoleById(roleId: string): Promise<CmsRole> {
    const response = await apiClient.get<ApiResponse<ApiCmsRole>>(
        `/api/v1/cms/access/roles/${roleId}`,
    )

    return mapApiRole(response.data.data)
}

export async function createRole(values: RoleFormValues): Promise<CmsRole> {
    const response = await apiClient.post<ApiResponse<ApiCmsRole>>(
        "/api/v1/cms/access/roles",
        createRolePayload(values),
    )

    return mapApiRole(response.data.data)
}

export async function updateRole(
    roleId: string,
    values: RoleFormValues,
): Promise<CmsRole> {
    const response = await apiClient.put<ApiResponse<ApiCmsRole>>(
        `/api/v1/cms/access/roles/${roleId}`,
        createRolePayload(values),
    )

    return mapApiRole(response.data.data)
}

export async function deleteRole(roleId: string) {
    await apiClient.delete(`/api/v1/cms/access/roles/${roleId}`)
}

export async function getRoleMenus(roleId: string): Promise<CmsMenu[]> {
    const response = await apiClient.get<ApiResponse<ApiCmsRole>>(
        `/api/v1/cms/access/roles/${roleId}/menus`,
    )

    return (response.data.data.menus ?? []).map(mapApiMenu)
}

export async function assignMenusToRole(
    roleId: string,
    menuIds: string[],
): Promise<CmsRole> {
    const response = await apiClient.put<ApiResponse<ApiCmsRole>>(
        `/api/v1/cms/access/roles/${roleId}/menus`,
        { menuIds },
    )

    return mapApiRole(response.data.data)
}

export async function getCmsMenus(
    options: { onlyActive?: boolean } = {},
): Promise<CmsMenu[]> {
    const response = await apiClient.get<
        ApiResponse<ApiPage<ApiCmsMenu>>
    >("/api/v1/cms/access/menus", {
        params: {
            ...(options.onlyActive ? { isActive: true } : {}),
            page: 0,
            size: 100,
            sortBy: "sortOrder",
            sortDir: "asc",
        },
    })

    return (response.data.data.items ?? [])
        .map(mapApiMenu)
        .sort((firstMenu, secondMenu) => {
            const sectionComparison = firstMenu.section.localeCompare(
                secondMenu.section,
            )

            if (sectionComparison !== 0) {
                return sectionComparison
            }

            return firstMenu.sortOrder - secondMenu.sortOrder
        })
}

export async function getAllActiveMenus(): Promise<CmsMenu[]> {
    return getCmsMenus({ onlyActive: true })
}

export async function createAccessMenu(
    payload: CmsAccessMenuPayload,
): Promise<CmsMenu> {
    const response = await apiClient.post<ApiResponse<ApiCmsMenu>>(
        "/api/v1/cms/access/menus",
        payload,
    )

    return mapApiMenu(response.data.data)
}

export async function updateAccessMenu(
    menuId: string,
    payload: CmsAccessMenuPayload,
): Promise<CmsMenu> {
    const response = await apiClient.put<ApiResponse<ApiCmsMenu>>(
        `/api/v1/cms/access/menus/${menuId}`,
        payload,
    )

    return mapApiMenu(response.data.data)
}

export async function getActiveMenusEnsuringRoles(): Promise<CmsMenu[]> {
    const allMenus = await getCmsMenus()
    const existingRolesMenu = allMenus.find(isRolesMenu)

    if (!existingRolesMenu) {
        await createAccessMenu(REQUIRED_ROLES_MENU)
    } else if (!existingRolesMenu.isActive) {
        await updateAccessMenu(existingRolesMenu.id, {
            icon: existingRolesMenu.icon || REQUIRED_ROLES_MENU.icon,
            title: existingRolesMenu.title || REQUIRED_ROLES_MENU.title,
            subtitle:
                existingRolesMenu.subtitle || REQUIRED_ROLES_MENU.subtitle,
            path: existingRolesMenu.path || REQUIRED_ROLES_MENU.path,
            sortOrder:
                existingRolesMenu.sortOrder || REQUIRED_ROLES_MENU.sortOrder,
            isActive: true,
        })
    }

    const activeMenus = await getAllActiveMenus()

    if (!activeMenus.some(isRolesMenu)) {
        throw new Error(
            "El backend no devolvió el menú Roles entre los menús activos.",
        )
    }

    return activeMenus
}