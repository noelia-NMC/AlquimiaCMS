import type {
    ActivityDraft,
    ActivityLanguage,
    ActivityLocalizedContent,
    ActivityRecord,
    ActivityType,
} from "../types/activity.types"

export function createEmptyLocalizedContent(): ActivityLocalizedContent {
    return {
        title: "",
        shortDescription: "",
        description: "",
        content: "",
        locationName: "",
        locationAddress: "",
        registrationLabel: "",
    }
}

export function createEmptyActivityDraft(type: ActivityType): ActivityDraft {
    return {
        id: "",
        type,
        slug: "",
        contentByLanguage: {
            es: createEmptyLocalizedContent(),
            en: createEmptyLocalizedContent(),
        },
        mainImage: null,
        imageFile: null,
        startAt: "",
        endAt: "",
        timezone: "America/La_Paz",
        mapsUrl: "",
        price: "0",
        currencyCode: "BOB",
        registrationEnabled: false,
        registrationUrl: "",
        capacity: "",
        isFeatured: false,
        displayOrder: "0",
        status: "DRAFT",
        publishedAt: "",
        createdAt: "",
        updatedAt: "",
    }
}

export function mapActivityToDraft(activity: ActivityRecord): ActivityDraft {
    return {
        ...activity,
        contentByLanguage: {
            es: { ...activity.contentByLanguage.es },
            en: { ...activity.contentByLanguage.en },
        },
        imageFile: null,
    }
}

export function createActivitySlug(value: string) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
}

export function hasActivityTranslation(draft: ActivityDraft) {
    return Object.values(draft.contentByLanguage.en).some((value) => value.trim())
}

export function clearActivityTranslation(draft: ActivityDraft): ActivityDraft {
    return {
        ...draft,
        contentByLanguage: {
            ...draft.contentByLanguage,
            en: createEmptyLocalizedContent(),
        },
    }
}

export function getActivityTypeLabel(type: ActivityType) {
    return type === "ACADEMY" ? "Academy" : "Eventos"
}

export function getActivitySingularLabel(type: ActivityType) {
    return type === "ACADEMY" ? "curso" : "evento"
}

export function getActivityLanguageLabel(language: ActivityLanguage) {
    return language === "es" ? "Español base" : "Inglés"
}

export function formatActivityDate(value: string) {
    if (!value) {
        return "Sin fecha"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return "Sin fecha"
    }

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/La_Paz",
    }).format(date)
}

export function formatActivityPrice(
    price: number | string,
    currencyCode: string,
) {
    const numericPrice = Number(price)

    if (!Number.isFinite(numericPrice) || numericPrice === 0) {
        return "Gratuito"
    }

    return new Intl.NumberFormat("es-BO", {
        style: "currency",
        currency: currencyCode || "BOB",
        minimumFractionDigits: 2,
    }).format(numericPrice)
}

export function toApiDateTime(value: string) {
    if (!value) {
        return ""
    }

    const normalizedValue = value.length === 16 ? `${value}:00` : value
    return `${normalizedValue}-04:00`
}
