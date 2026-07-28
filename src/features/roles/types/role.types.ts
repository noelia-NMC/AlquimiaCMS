export interface CmsRole {
    id: string
    systemCode: string
    code: string
    name: string
    description: string
    isSystem: boolean
    menus: CmsMenu[]
    createdAt: string
    updatedAt: string
}

export interface CmsMenu {
    id: string
    icon: string
    title: string
    subtitle: string
    path: string
    section: string
    sortOrder: number
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface RoleFormValues {
    code: string
    name: string
    description: string
}

export interface RoleFilters {
    search: string
    isSystem: "all" | "true" | "false"
}

export interface RolesPageData {
    items: CmsRole[]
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

export interface ApiCmsRole {
    id?: string
    systemCode?: string | null
    code?: string | null
    name?: string | null
    description?: string | null
    isSystem?: boolean | null
    menus?: ApiCmsMenu[] | null
    createdAt?: string | null
    updatedAt?: string | null
}

export interface ApiCmsMenu {
    id?: string
    icon?: string | null
    title?: string | null
    subtitle?: string | null
    path?: string | null
    section?: string | null
    sortOrder?: number | null
    isActive?: boolean | null
    createdAt?: string | null
    updatedAt?: string | null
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

export interface RolesQueryParams {
    search?: string
    isSystem?: boolean
    page?: number
    size?: number
    sortBy?: string
    sortDir?: "asc" | "desc"
}
