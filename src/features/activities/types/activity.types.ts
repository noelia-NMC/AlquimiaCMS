export type ActivityType = "ACADEMY" | "EVENT"

export type ActivityStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED"

export type ActivityLanguage = "es" | "en"

export interface ActivityLocalizedContent {
    title: string
    shortDescription: string
    description: string
    content: string
    locationName: string
    locationAddress: string
    registrationLabel: string
}

export interface ActivityImage {
    id: string
    url: string
    mimeType: string
    width?: number
    height?: number
    altText: string
    caption: string
}

export interface ActivityRecord {
    id: string
    type: ActivityType
    slug: string
    contentByLanguage: Record<ActivityLanguage, ActivityLocalizedContent>
    mainImage: ActivityImage | null
    startAt: string
    endAt: string
    timezone: string
    mapsUrl: string
    price: string
    currencyCode: string
    registrationEnabled: boolean
    registrationUrl: string
    capacity: string
    isFeatured: boolean
    displayOrder: string
    status: ActivityStatus
    publishedAt: string
    createdAt: string
    updatedAt: string
}

export interface ActivityDraft extends ActivityRecord {
    imageFile: File | null
}

export interface ActivityListItem {
    id: string
    type: ActivityType
    slug: string
    title: string
    shortDescription: string
    startAt: string
    endAt: string
    locationName: string
    price: number
    currencyCode: string
    free: boolean
    registrationEnabled: boolean
    isFeatured: boolean
    displayOrder: number
    status: ActivityStatus
    mainImage: ActivityImage | null
    updatedAt: string
}

export interface ActivityPage {
    items: ActivityListItem[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

export interface ActivityListParams {
    type: ActivityType
    search?: string
    status?: ActivityStatus
    isFeatured?: boolean
    from?: string
    to?: string
    page?: number
    size?: number
    sortBy?: string
    sortDir?: "asc" | "desc"
}

export interface ActivityNotice {
    type: "success" | "error"
    message: string
}
