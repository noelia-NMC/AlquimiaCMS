export interface CmsAssignedRole {
    id: string
    code: string
    name: string
    description: string
    isSystem: boolean
}

export interface CmsAccessUser {
    id: string
    personId: string
    username: string
    firstName: string
    lastName: string
    email: string
    phone: string
    isActive: boolean
    isVerified: boolean
    lastLogin: string
    roles: CmsAssignedRole[]
    createdAt: string
    updatedAt: string
}

export interface CmsRoleOption extends CmsAssignedRole {}

export interface UserFormValues {
    firstName: string
    lastName: string
    email: string
    phone: string
    username: string
    password: string
    isActive: boolean
    roleIds: string[]
}

export interface UsersFilters {
    search: string
    isActive: "all" | "true" | "false"
}

export interface UsersQueryParams {
    search?: string
    isActive?: boolean
    page?: number
    size?: number
    sortBy?: string
    sortDir?: "asc" | "desc"
}

export interface UsersPageData {
    items: CmsAccessUser[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

export interface ApiResponse<T> {
    success?: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
}

export interface ApiPage<T> {
    items?: T[] | null
    page?: number | null
    size?: number | null
    totalElements?: number | null
    totalPages?: number | null
    first?: boolean | null
    last?: boolean | null
}

export interface ApiCmsAssignedRole {
    id?: string | null
    code?: string | null
    name?: string | null
    description?: string | null
    isSystem?: boolean | null
}

export interface ApiCmsAccessUser {
    id?: string | null
    personId?: string | null
    username?: string | null
    firstName?: string | null
    lastName?: string | null
    email?: string | null
    phone?: string | null
    isActive?: boolean | null
    isVerified?: boolean | null
    lastLogin?: string | null
    roles?: ApiCmsAssignedRole[] | null
    createdAt?: string | null
    updatedAt?: string | null
}

export interface ApiCmsRole {
    id?: string | null
    code?: string | null
    name?: string | null
    description?: string | null
    isSystem?: boolean | null
}

export interface ApiCmsUserRolesResponse {
    userId?: string | null
    username?: string | null
    email?: string | null
    roles?: ApiCmsAssignedRole[] | null
}

export interface NoticeMessage {
    type: "success" | "error"
    message: string
}
