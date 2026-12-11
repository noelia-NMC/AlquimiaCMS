export type OnboardingActionType = "NEXT" | "CREATE_ACCOUNT" | "LOGIN" | "SKIP"

export type OnboardingLanguage = "es" | "en"

export type OnboardingActiveFilter = "ALL" | "ACTIVE" | "INACTIVE"

export type OnboardingSortField =
    | "displayOrder"
    | "code"
    | "title"
    | "isActive"
    | "createdAt"
    | "updatedAt"

export interface OnboardingLocalizedContent {
    title: string
    description: string
    primaryActionLabel: string
    secondaryActionLabel: string
}

export interface OnboardingImage {
    id: string
    url: string
    mimeType: string
    width?: number
    height?: number
    altText: string
    caption: string
    isPublic?: boolean
    isActive?: boolean
}

export interface OnboardingSlideRecord {
    id: string
    code: string
    contentByLanguage: Record<OnboardingLanguage, OnboardingLocalizedContent>
    mainImage: OnboardingImage | null
    primaryActionType: OnboardingActionType
    secondaryActionType: OnboardingActionType | null
    displayOrder: string
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface OnboardingSlideDraft extends OnboardingSlideRecord {
    imageFile: File | null
}

export interface OnboardingSlideListItem {
    id: string
    code: string
    title: string
    description: string
    mainImage: OnboardingImage | null
    primaryActionType: OnboardingActionType
    primaryActionLabel: string
    secondaryActionType: OnboardingActionType | null
    secondaryActionLabel: string
    displayOrder: number
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface OnboardingPage {
    items: OnboardingSlideListItem[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

export interface OnboardingListParams {
    search?: string
    isActive?: boolean
    page?: number
    size?: number
    sortBy?: OnboardingSortField
    sortDir?: "asc" | "desc"
}

export interface OnboardingNotice {
    type: "success" | "error"
    message: string
}
