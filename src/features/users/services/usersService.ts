import { apiClient } from "../../../services/apiClient"
import type {
    ApiCmsAccessUser,
    ApiCmsAssignedRole,
    ApiCmsRole,
    ApiCmsUserRolesResponse,
    ApiPage,
    ApiResponse,
    CmsAccessUser,
    CmsAssignedRole,
    CmsRoleOption,
    UserFormValues,
    UsersPageData,
    UsersQueryParams,
} from "../types/user.types"
import {
    normalizeBoolean,
    normalizeNumber,
    normalizeString,
} from "../utils/usersApiHelpers"

function mapAssignedRole(role: ApiCmsAssignedRole | ApiCmsRole): CmsAssignedRole {
    return {
        id: normalizeString(role.id),
        code: normalizeString(role.code),
        name: normalizeString(role.name),
        description: normalizeString(role.description),
        isSystem: normalizeBoolean(role.isSystem),
    }
}

function mapApiUser(user: ApiCmsAccessUser): CmsAccessUser {
    return {
        id: normalizeString(user.id),
        personId: normalizeString(user.personId),
        username: normalizeString(user.username),
        firstName: normalizeString(user.firstName),
        lastName: normalizeString(user.lastName),
        email: normalizeString(user.email),
        phone: normalizeString(user.phone),
        isActive: normalizeBoolean(user.isActive, true),
        isVerified: normalizeBoolean(user.isVerified),
        lastLogin: normalizeString(user.lastLogin),
        roles: (user.roles ?? []).map(mapAssignedRole),
        createdAt: normalizeString(user.createdAt),
        updatedAt: normalizeString(user.updatedAt),
    }
}

function createBasePayload(values: UserFormValues) {
    return {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim() || null,
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim() || null,
        username: values.username.trim().toLowerCase(),
        isActive: values.isActive,
        roleIds: values.roleIds,
    }
}

export function createEmptyUserFormValues(): UserFormValues {
    return {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        username: "",
        password: "",
        isActive: true,
        roleIds: [],
    }
}

export function mapUserToFormValues(user: CmsAccessUser): UserFormValues {
    return {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        username: user.username,
        password: "",
        isActive: user.isActive,
        roleIds: user.roles.map((role) => role.id),
    }
}

export async function getCmsUsers(
    params: UsersQueryParams,
): Promise<UsersPageData> {
    const response = await apiClient.get<
        ApiResponse<ApiPage<ApiCmsAccessUser>>
    >("/api/v1/cms/access/users", { params })

    const pageData = response.data.data

    return {
        items: (pageData.items ?? []).map(mapApiUser),
        page: normalizeNumber(pageData.page),
        size: normalizeNumber(pageData.size, params.size ?? 10),
        totalElements: normalizeNumber(pageData.totalElements),
        totalPages: Math.max(1, normalizeNumber(pageData.totalPages, 1)),
        first: normalizeBoolean(pageData.first, true),
        last: normalizeBoolean(pageData.last, true),
    }
}

export async function getCmsUserById(userId: string): Promise<CmsAccessUser> {
    const response = await apiClient.get<ApiResponse<ApiCmsAccessUser>>(
        `/api/v1/cms/access/users/${userId}`,
    )

    return mapApiUser(response.data.data)
}

export async function createCmsUser(
    values: UserFormValues,
): Promise<CmsAccessUser> {
    const response = await apiClient.post<ApiResponse<ApiCmsAccessUser>>(
        "/api/v1/cms/access/users",
        {
            ...createBasePayload(values),
            password: values.password,
        },
    )

    return mapApiUser(response.data.data)
}

export async function updateCmsUser(
    userId: string,
    values: UserFormValues,
): Promise<CmsAccessUser> {
    const response = await apiClient.put<ApiResponse<ApiCmsAccessUser>>(
        `/api/v1/cms/access/users/${userId}`,
        createBasePayload(values),
    )

    return mapApiUser(response.data.data)
}

export async function deleteCmsUser(userId: string) {
    await apiClient.delete(`/api/v1/cms/access/users/${userId}`)
}

export async function updateCmsUserStatus(
    userId: string,
    isActive: boolean,
): Promise<CmsAccessUser> {
    const response = await apiClient.patch<ApiResponse<ApiCmsAccessUser>>(
        `/api/v1/cms/access/users/${userId}/status`,
        { isActive },
    )

    return mapApiUser(response.data.data)
}

export async function updateCmsUserPassword(
    userId: string,
    password: string,
): Promise<CmsAccessUser> {
    const response = await apiClient.patch<ApiResponse<ApiCmsAccessUser>>(
        `/api/v1/cms/access/users/${userId}/password`,
        { password },
    )

    return mapApiUser(response.data.data)
}

export async function getCmsUserRoles(userId: string): Promise<CmsAssignedRole[]> {
    const response = await apiClient.get<
        ApiResponse<ApiCmsUserRolesResponse>
    >(`/api/v1/cms/access/users/${userId}/roles`)

    return (response.data.data.roles ?? []).map(mapAssignedRole)
}

export async function assignRolesToCmsUser(
    userId: string,
    roleIds: string[],
): Promise<CmsAssignedRole[]> {
    const response = await apiClient.put<
        ApiResponse<ApiCmsUserRolesResponse>
    >(`/api/v1/cms/access/users/${userId}/roles`, { roleIds })

    return (response.data.data.roles ?? []).map(mapAssignedRole)
}

export async function getAllCmsRoles(): Promise<CmsRoleOption[]> {
    const response = await apiClient.get<ApiResponse<ApiPage<ApiCmsRole>>>(
        "/api/v1/cms/access/roles",
        {
            params: {
                page: 0,
                size: 100,
                sortBy: "name",
                sortDir: "asc",
            },
        },
    )

    return (response.data.data.items ?? [])
        .map(mapAssignedRole)
        .filter((role) => role.id)
}
