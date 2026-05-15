import axios from "axios"
import { apiClient } from "../../../services/apiClient"
import type {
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

    return menus as AuthMenuItem[]
}

function getErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        const responseData = error.response?.data as Partial<LoginApiResponse> | undefined

        if (responseData?.message) {
            return responseData.message
        }

        if (error.response?.status === 401) {
            return "Credenciales incorrectas."
        }

        if (error.response?.status === 403) {
            return "No tienes permisos para acceder al CMS."
        }

        if (error.response?.status && error.response.status >= 500) {
            return "El servidor no pudo procesar el inicio de sesión."
        }

        return error.message || "No se pudo iniciar sesión."
    }

    if (error instanceof Error) {
        return error.message
    }

    return "No se pudo iniciar sesión."
}

async function login(credentials: LoginCredentials): Promise<AuthUser> {
    try {
        const response = await apiClient.post<LoginApiResponse>("/api/v1/iam/auth/login", {
            email: credentials.email.trim(),
            password: credentials.password,
        })

        const responseBody = response.data

        if (!responseBody.success) {
            throw new Error(responseBody.message || "No se pudo iniciar sesión.")
        }

        if (!responseBody.data?.token) {
            throw new Error("La respuesta de autenticación no contiene token.")
        }

        const roles = normalizeRoles(responseBody.data.roles)
        const menus = normalizeMenus(responseBody.data.menus)
        const primaryRole = roles[0] ?? "USER"
        const username = responseBody.data.username || responseBody.data.email

        return {
            id: username,
            token: responseBody.data.token,
            username,
            fullName: username,
            email: responseBody.data.email,
            role: primaryRole,
            roles,
            menus,
        }
    } catch (error) {
        throw new Error(getErrorMessage(error))
    }
}

export const authService = {
    login,
}