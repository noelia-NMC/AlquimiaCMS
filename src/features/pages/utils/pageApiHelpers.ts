import type {
    AlignmentValue,
    ApiMaybeResponse,
    ApiResponse,
    PageStatus,
    PageTypeLevel,
} from "../types/page.types"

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

export function normalizeTypeLevel(value?: unknown): PageTypeLevel {
    const normalizedValue = normalizeString(value, "ONE_LEVEL")
        .trim()
        .toUpperCase()

    return normalizedValue === "ZERO_LEVEL" ? "ZERO_LEVEL" : "ONE_LEVEL"
}

export function normalizeAlignment(value?: unknown): AlignmentValue {
    const normalizedValue = normalizeString(value)
        .trim()
        .toUpperCase()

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

export function normalizeSlugFromPath(path?: string) {
    if (!path) {
        return ""
    }

    return path.replace(/^\/+/, "")
}

export function mapStatusCodeToPageStatus(status?: string): PageStatus {
    const normalizedStatus = normalizeString(status).trim().toUpperCase()

    if (
        normalizedStatus === "ACTIVE" ||
        normalizedStatus === "PUBLISHED" ||
        normalizedStatus === "ENABLED"
    ) {
        return "active"
    }

    return "inactive"
}

export function createPagePathFromName(name: string) {
    const slug = name
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")

    return slug ? `/${slug}` : ""
}

export function createPageTitleFromName(name: string) {
    const normalizedName = name.trim()

    return normalizedName ? `${normalizedName} | Alquimia` : ""
}