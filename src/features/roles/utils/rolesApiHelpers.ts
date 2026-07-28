import axios from "axios"

export function normalizeString(value: unknown) {
    return typeof value === "string" ? value : ""
}

export function normalizeBoolean(value: unknown, fallback = false) {
    return typeof value === "boolean" ? value : fallback
}

export function normalizeNumber(value: unknown, fallback = 0) {
    return typeof value === "number" && Number.isFinite(value)
        ? value
        : fallback
}

export function getRolesErrorMessage(error: unknown, fallback: string) {
    if (axios.isAxiosError(error)) {
        const responseMessage = error.response?.data?.message

        if (typeof responseMessage === "string" && responseMessage.trim()) {
            return responseMessage
        }

        if (error.response?.status === 401) {
            return "Tu sesión expiró. Vuelve a iniciar sesión."
        }

        if (error.response?.status === 403) {
            return "No tienes permisos para administrar roles."
        }

        if (error.response?.status === 404) {
            return "No se encontró el rol solicitado."
        }

        if (error.response?.status === 409) {
            return "Ya existe un rol con ese código."
        }
    }

    return fallback
}
