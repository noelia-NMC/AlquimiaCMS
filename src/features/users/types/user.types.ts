export type UsersTab = "users" | "persons"

export type UserFilter = "active" | "inactive" | "all"

export interface ApiResponse<T> {
    success: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
}

export type ApiMaybeResponse<T> = ApiResponse<T> | T

export interface ApiIamUser {
    id?: string
    personId?: string
    username?: string
    isActive?: boolean
    isVerified?: boolean
    lastLogin?: string | null
    createdAt?: string | null
    createdBy?: string | null
}

export interface ApiIamPerson {
    id?: string
    firstName?: string
    lastName?: string
    email?: string
    phone?: string
    birthDate?: string | null
    createdAt?: string | null
    createdBy?: string | null
}

export interface IamUser {
    id: string
    personId: string
    username: string
    isActive: boolean
    isVerified: boolean
    lastLogin: string
    createdAt: string
    createdBy: string
}

export interface IamPerson {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string
    birthDate: string
    createdAt: string
    createdBy: string
}

export interface UserFormValues {
    personId: string
    username: string
    password: string
}

export interface PersonFormValues {
    firstName: string
    lastName: string
    email: string
    phone: string
    birthDate: string
}