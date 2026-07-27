export type LoyaltySection = "summary" | "tiers" | "settings"

export type LoyaltyMessageType = "success" | "error" | "confirm"

export interface LoyaltyTier {
    id: string
    code: string
    name: string
    minLifetimePoints: number
    sortOrder: number
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface LoyaltyTierPayload {
    name: string
    minLifetimePoints: number
    sortOrder: number
    isActive: boolean
}

export interface LoyaltySettings {
    id: string
    code: string
    pointsPerCurrencyUnit: number
    pointsRedemptionDescription: string
    purchasePointsPerCurrencyUnit: number
    purchasePointsDescription: string
    createdAt: string
    updatedAt: string
}

export interface LoyaltySettingsPayload {
    pointsPerCurrencyUnit: number
    purchasePointsPerCurrencyUnit: number
}

export interface LoyaltyTodaySummary {
    scansToday: number
    pointsGrantedToday: number
    lastScanAt: string | null
    lastCustomerCode: string | null
    lastCustomerName: string | null
    lastPointsGranted: number | null
    lastDescription: string | null
}

export interface LoyaltyTierRecalculation {
    processedAccounts: number
    updatedAccounts: number
}

export interface LoyaltyPageResponse<T> {
    items: T[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

export type LoyaltyTierCounts = Record<string, number>

export interface LoyaltyLoadingState {
    summary: boolean
    tiers: boolean
    settings: boolean
}

export interface LoyaltyErrorState {
    summary: string
    tiers: string
    settings: string
}
