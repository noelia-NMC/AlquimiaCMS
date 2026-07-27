export type AuthRole = string

export interface AuthMenuItem {
    icon?: string
    title: string
    subtitle?: string
    path: string
    section?: string
    sortOrder?: number
    children?: AuthMenuItem[]
    [key: string]: unknown
}

export interface AuthUser {
    id: string
    token: string
    username: string
    fullName: string
    email: string
    role: AuthRole
    roles: AuthRole[]
    menus: AuthMenuItem[]
}

export interface LoginCredentials {
    email: string
    password: string
    rememberMe?: boolean
}

export interface LoginApiData {
    token: string
    username: string
    email: string
    roles: AuthRole[]
    menus: AuthMenuItem[]
}

export interface LoginApiResponse {
    success: boolean
    code?: string
    message?: string
    data?: LoginApiData
    timestamp?: string
}

export interface AuthMeApiData {
    userId: string
    username: string
    email: string
    roles: AuthRole[]
    menus: AuthMenuItem[]
}

export interface AuthMeApiResponse {
    success: boolean
    code?: string
    message?: string
    data?: AuthMeApiData
    timestamp?: string
}
