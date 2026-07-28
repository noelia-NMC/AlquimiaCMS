import axios from "axios"

export function normalizeString(value: unknown, fallback = "") {
    return typeof value === "string" ? value : fallback
}

export function normalizeBoolean(value: unknown, fallback = false) {
    return typeof value === "boolean" ? value : fallback
}

export function normalizeNumber(value: unknown, fallback = 0) {
    return typeof value === "number" && Number.isFinite(value)
        ? value
        : fallback
}

export function getErrorMessage(error: unknown, fallback: string) {
    if (axios.isAxiosError(error)) {
        const responseData = error.response?.data as
            | { message?: string; error?: string }
            | undefined

        return responseData?.message || responseData?.error || fallback
    }

    if (error instanceof Error && error.message) {
        return error.message
    }

    return fallback
}

export function formatDateTime(value: string) {
    if (!value) {
        return "Sin registro"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return "Sin registro"
    }

    return new Intl.DateTimeFormat("es-BO", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date)
}

export function getUserFullName(firstName: string, lastName: string) {
    return [firstName, lastName].filter(Boolean).join(" ").trim() || "Sin nombre"
}
