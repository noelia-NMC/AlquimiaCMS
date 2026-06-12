import type { ApiResponse } from "../types/section.types"

export function normalizeString(value: unknown, fallback = "") {
    if (typeof value === "string") {
        return value
    }

    if (value === null || value === undefined) {
        return fallback
    }

    return String(value)
}

export function normalizeNullableString(value: unknown) {
    if (typeof value === "string") {
        return value
    }

    return null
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

export function normalizeArray<T>(value: T[] | T | null | undefined): T[] {
    if (!value) {
        return []
    }

    return Array.isArray(value) ? value : [value]
}

export function removeEmptyValues<T extends Record<string, unknown>>(payload: T) {
    const cleanPayload: Record<string, unknown> = {}

    Object.entries(payload).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") {
            return
        }

        cleanPayload[key] = value
    })

    return cleanPayload
}

export function unwrapApiData<T>(payload: ApiResponse<T> | T): T {
    if (
        typeof payload === "object" &&
        payload !== null &&
        "data" in payload
    ) {
        return (payload as ApiResponse<T>).data
    }

    return payload as T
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

    if (error instanceof Error && error.message) {
        return error.message
    }

    return fallback
}