export type AuthRole = "admin" | "editor" | "viewer"

export interface AuthUser {
    id: string
    fullName: string
    email: string
    role: AuthRole
}

export interface LoginCredentials {
    email: string
    password: string
}