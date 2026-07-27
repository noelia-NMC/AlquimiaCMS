import axios from "axios"
import { apiClient } from "../../../services/apiClient"
import type {
    AuthMeApiResponse,
    AuthMenuItem,
    AuthRole,
    AuthUser,
    LoginApiResponse,
    LoginCredentials,
} from "../types/auth.types"

function normalizeRoles(roles: unknown): AuthRole[] {
    if (!Array.isArray(roles)) {
        return []
    }

    return roles.filter((role): role is string => typeof role === "string")
}

function normalizeMenus(menus: unknown): AuthMenuItem[] {
    if (!Array.isArray(menus)) {
        return []
    }

    return menus.filter((menu): menu is AuthMenuItem => {
        if (!menu || typeof menu !== "object") {
            return false
        }

        const candidate = menu as Partial<AuthMenuItem>
        return typeof candidate.title === "string" && typeof candidate.path === "string"
    })
}

function getErrorMessage(error: unknown, fallback: string) {
    if (axios.isAxiosError(error)) {
        const responseData = error.response?.data as { message?: string } | undefined

        if (responseData?.message) {
            return responseData.message
        }

        if (error.response?.status === 401) {
            return "Tu sesión venció. Vuelve a iniciar sesión."
        }

        if (error.response?.status === 403) {
            return "No tienes permisos para acceder al CMS."
        }

        if (error.response?.status && error.response.status >= 500) {
            return "El servidor no pudo procesar la solicitud."
        }

        return error.message || fallback
    }

    if (error instanceof Error) {
        return error.message
    }

    return fallback
}

async function login(credentials: LoginCredentials): Promise<AuthUser> {
    try {
        const response = await apiClient.post<LoginApiResponse>("/api/v1/cms/auth/login", {
            email: credentials.email.trim(),
            password: credentials.password,
        })
        const responseBody = response.data

        if (!responseBody.success || !responseBody.data?.token) {
            throw new Error(responseBody.message || "No se pudo iniciar sesión.")
        }

        const roles = normalizeRoles(responseBody.data.roles)
        const menus = normalizeMenus(responseBody.data.menus)
        const username = responseBody.data.username || responseBody.data.email

        return {
            id: username,
            token: responseBody.data.token,
            username,
            fullName: username,
            email: responseBody.data.email,
            role: roles[0] ?? "USER",
            roles,
            menus,
        }
    } catch (error) {
        throw new Error(getErrorMessage(error, "No se pudo iniciar sesión."))
    }
}

async function getCurrentSession(currentUser: AuthUser): Promise<AuthUser> {
    try {
        const response = await apiClient.get<AuthMeApiResponse>("/api/v1/cms/auth/me")
        const responseBody = response.data

        if (!responseBody.success || !responseBody.data) {
            throw new Error(responseBody.message || "No se pudo obtener la sesión actual.")
        }

        const roles = normalizeRoles(responseBody.data.roles)
        const menus = normalizeMenus(responseBody.data.menus)

        return {
            ...currentUser,
            id: responseBody.data.userId || currentUser.id,
            username: responseBody.data.username || currentUser.username,
            fullName: responseBody.data.username || currentUser.fullName,
            email: responseBody.data.email || currentUser.email,
            role: roles[0] ?? currentUser.role,
            roles,
            menus,
        }
    } catch (error) {
        throw new Error(getErrorMessage(error, "No se pudo actualizar la sesión."))
    }
}

export const authService = {
    login,
    getCurrentSession,
}
