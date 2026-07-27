export type CustomerOnboardingStatus =
    | "PREFERENCES_PENDING"
    | "COMPLETED"

export type CustomerTierCode =
    | "BRONZE"
    | "SILVER"
    | "GOLD"
    | "PLATINUM"
    | string

export interface CustomerSummary {
    customerProfileId: string
    userId: string
    fullName: string
    email: string
    phone: string
    onboardingStatus: CustomerOnboardingStatus | string
    isActive: boolean
    isVerified: boolean
    tierCode: CustomerTierCode
    tierName: string
    availablePoints: number
    lifetimePoints: number
    redeemedPoints: number
    totalOrders: number
    completedOrdersTotal: number
    lastOrderAt: string | null
    createdAt: string
}

export interface CustomerRecentOrder {
    orderId: string
    orderNumber: string
    status: string
    paymentStatus: string
    total: number
    currencyCode: string
    pointsRedeemed: number
    pointsToEarn: number
    orderedAt: string
}

export interface CustomerDetail extends CustomerSummary {
    lastLogin: string | null
    completedOrders: number
    cancelledOrders: number
    activeOrders: number
    updatedAt: string
    recentOrders: CustomerRecentOrder[]
}

export interface CustomerLoyaltyTransaction {
    id: string
    orderId: string | null
    orderNumber: string | null
    transactionType: string
    points: number
    balanceAfter: number
    lifetimePointsAfter: number
    tierCode: string
    description: string
    sourceType: string
    sourceReference: string | null
    purchaseAmount: number | null
    occurredAt: string
}

export interface CustomersQuery {
    search?: string
    onboardingStatus?: CustomerOnboardingStatus
    tierCode?: string
    page?: number
    size?: number
}

export interface PageResponse<T> {
    items: T[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}
