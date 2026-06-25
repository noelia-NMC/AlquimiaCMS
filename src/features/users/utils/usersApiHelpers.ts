import type { ApiMaybeResponse, ApiResponse, IamPerson } from "../types/user.types"

export function normalizeString(value: unknown, fallback = "") {
    if (typeof value === "string") {
        return value
    }

    if (value === null || value === undefined) {
        return fallback
    }

    return String(value)
}

export function normalizeBoolean(value: unknown, fallback = false) {
    if (typeof value === "boolean") {
        return value
    }

    return fallback
}

export function unwrapApiData<T>(response: ApiMaybeResponse<T>): T {
    if (
        response &&
        typeof response === "object" &&
        "data" in response &&
        "success" in response
    ) {
        return (response as ApiResponse<T>).data
    }

    return response as T
}

export function getErrorMessage(error: unknown, fallback: string) {
    if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof error.response === "object" &&
        error.response !== null &&
        "data" in error.response
    ) {
        const responseData = error.response.data

        if (
            typeof responseData === "object" &&
            responseData !== null &&
            "message" in responseData &&
            typeof responseData.message === "string"
        ) {
            return responseData.message
        }
    }

    return fallback
}

export function formatDateTime(value: string) {
    if (!value) {
        return "Sin registro"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return new Intl.DateTimeFormat("es-BO", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date)
}

export function formatDate(value: string) {
    if (!value) {
        return "Sin fecha"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return new Intl.DateTimeFormat("es-BO", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(date)
}

export function getPersonFullName(person?: IamPerson | null) {
    if (!person) {
        return "Persona no encontrada"
    }

    const fullName = `${person.firstName} ${person.lastName}`.trim()

    return fullName || "Persona sin nombre"
}