import type {
    ApiMaybeResponse,
    ApiResponse,
    CardAlignmentValue,
} from "../types/card.types"

export function normalizeArray<T>(value: T[] | T | null | undefined): T[] {
    if (!value) {
        return []
    }

    return Array.isArray(value) ? value : [value]
}

export function normalizeString(value: unknown, fallback = "") {
    if (typeof value === "string") {
        return value
    }

    if (value === null || value === undefined) {
        return fallback
    }

    return String(value)
}

export function normalizeNumber(value: unknown, fallback = 0) {
    const parsedValue = Number(value)

    return Number.isFinite(parsedValue) ? parsedValue : fallback
}

export function normalizeBoolean(value: unknown, fallback = false) {
    if (typeof value === "boolean") {
        return value
    }

    return fallback
}

export function normalizeAlignment(value: unknown): CardAlignmentValue {
    const normalizedValue = normalizeString(value).trim().toUpperCase()

    if (normalizedValue === "LEFT") {
        return "LEFT"
    }

    if (normalizedValue === "CENTER") {
        return "CENTER"
    }

    if (normalizedValue === "RIGHT") {
        return "RIGHT"
    }

    return ""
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

export function removeEmptyValues<T extends Record<string, unknown>>(
    payload: T,
): Partial<T> {
    return Object.fromEntries(
        Object.entries(payload).filter(([, value]) => {
            return value !== undefined && value !== null && value !== ""
        }),
    ) as Partial<T>
}

export function getErrorMessage(error: unknown, fallbackMessage: string) {
    if (
        error &&
        typeof error === "object" &&
        "response" in error &&
        error.response &&
        typeof error.response === "object" &&
        "data" in error.response
    ) {
        const data = error.response.data as { message?: string }

        if (data.message) {
            return data.message
        }
    }

    if (error instanceof Error && error.message) {
        return error.message
    }

    return fallbackMessage
}