export type OrderStatus =
    | "RECEIVED"
    | "ACCEPTED"
    | "IN_PREPARATION"
    | "READY_FOR_PICKUP"
    | "COMPLETED"
    | "CANCELLED"

export type OrderPaymentStatus =
    | "PENDING"
    | "PAID"
    | "FAILED"
    | "CANCELLED"
    | "REFUNDED"

export type OrderPaymentMethod =
    | "QR_TRANSFER"
    | "CARD"
    | "CASH_ON_PICKUP"
    | "OTHER_PROVIDER"

export type OrderSource = "APP" | "WEB" | "CMS"
export type OrderFulfillmentType = "PICKUP" | "DELIVERY"
export type OrderSortDirection = "asc" | "desc"

export interface OrderItemOption {
    id: string
    optionGroupId: string
    optionValueId: string
    code: string
    label: string
    valueCode: string
    valueLabel: string
    priceDelta: number
}

export interface OrderItem {
    id: string
    productId: string
    variantId?: string | null
    productName: string
    variantName?: string | null
    productSku?: string | null
    variantSku?: string | null
    imageUrl?: string | null
    quantity: number
    unitPrice: number
    optionsTotal: number
    lineSubtotal: number
    currencyCode: string
    rewardPointsPerUnit: number
    totalRewardPoints: number
    specialNotes?: string | null
    selectedOptions: OrderItemOption[]
}

export interface OrderRecord {
    id: string
    sourceCartId?: string | null
    orderNumber: string
    orderSource: OrderSource
    status: OrderStatus
    fulfillmentType: OrderFulfillmentType
    paymentMethod: OrderPaymentMethod
    paymentStatus: OrderPaymentStatus
    currencyCode: string
    subtotal: number
    discountTotal: number
    pointsRedeemed: number
    pointsRedemptionAmount: number
    pointsConversionRate: number
    total: number
    pointsToEarn: number
    customerName: string
    customerEmail: string
    customerPhone?: string | null
    pickupLocationName?: string | null
    pickupLocationAddress?: string | null
    pickupRequestedAt?: string | null
    estimatedReadyAt?: string | null
    customerNotes?: string | null
    orderedAt: string
    completedAt?: string | null
    cancelledAt?: string | null
    cancellationReason?: string | null
    items: OrderItem[]
}

export interface OrdersPageResponse {
    items: OrderRecord[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

export interface OrdersQuery {
    search?: string
    status?: OrderStatus
    paymentStatus?: OrderPaymentStatus
    page?: number
    size?: number
    sortBy?: string
    sortDir?: OrderSortDirection
}

export interface OrderUpdatePayload {
    status?: OrderStatus
    paymentStatus?: OrderPaymentStatus
    estimatedReadyAt?: string | null
    internalNotes?: string | null
    cancellationReason?: string | null
}

export interface OrderStatusHistoryRecord {
    id: string
    orderId: string
    previousStatus?: string | null
    previousStatusLabel?: string | null
    newStatus?: string | null
    newStatusLabel?: string | null
    previousPaymentStatus?: string | null
    previousPaymentStatusLabel?: string | null
    newPaymentStatus?: string | null
    newPaymentStatusLabel?: string | null
    changeSource?: string | null
    changeSourceLabel?: string | null
    changedBy?: string | null
    reason?: string | null
    notes?: string | null
    changedAt: string
}

export interface LoyaltyCustomer {
    customerProfileId: string
    userId: string
    customerCode: string
    fullName: string
    email: string
    phone?: string | null
    onboardingStatus: string
    isActive: boolean
    isVerified: boolean
    tierCode: string
    tierName: string
    availablePoints: number
    lifetimePoints: number
    redeemedPoints: number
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

export interface PurchasePointsPayload {
    customerCode: string
    purchaseAmount: number
    sourceReference?: string
    reason?: string
}

export interface PointTransaction {
    transactionId: string
    customerProfileId: string
    userId: string
    customerCode: string
    customerName: string
    customerEmail: string
    purchaseAmount: number
    purchasePointsPerCurrencyUnit: number
    pointsGranted: number
    availablePointsBefore: number
    availablePointsAfter: number
    lifetimePointsBefore: number
    lifetimePointsAfter: number
    tierCodeAfter: string
    transactionType: string
    description: string
    occurredAt: string
}

export interface ScannerStats {
    scansToday: number
    pointsGrantedToday: number
    lastScanAt?: string | null
    lastCustomerCode?: string | null
    lastCustomerName?: string | null
    lastPointsGranted?: number | null
    lastDescription?: string | null
}