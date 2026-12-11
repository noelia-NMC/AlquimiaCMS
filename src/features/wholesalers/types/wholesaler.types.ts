export type WholesaleCustomerStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED"
export type WholesaleOrderStatus =
    | "RECEIVED"
    | "ACCEPTED"
    | "IN_PREPARATION"
    | "READY_FOR_PICKUP"
    | "COMPLETED"
    | "CANCELLED"

export interface ApiResponse<T> {
    success: boolean
    code?: string | null
    message: string
    data: T
    timestamp: string
}

export interface CommercePage<T> {
    items: T[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

export interface WholesaleCustomer {
    id: string
    userId: string
    personId: string
    customerCode: string
    businessName: string
    businessNit: string
    contactName: string
    contactPhone: string
    contactEmail: string
    billingAddress: string
    shippingAddress: string
    city: string
    department: string
    status: WholesaleCustomerStatus
    notes: string
    isActive: boolean
    isVerified: boolean
    username: string
    firstName: string
    lastName: string
    email: string
    phone: string
    approvedAt: string
    approvedBy: string
    createdAt: string
    createdBy: string
    updatedAt: string
    updatedBy: string
}

export interface WholesaleCustomerForm {
    firstName: string
    lastName: string
    email: string
    phone: string
    username: string
    password: string
    businessName: string
    businessNit: string
    contactName: string
    contactPhone: string
    contactEmail: string
    billingAddress: string
    shippingAddress: string
    city: string
    department: string
    status: WholesaleCustomerStatus
    isActive: boolean
    notes: string
}

export interface WholesaleProduct {
    id: string
    productId: string
    productSlug: string
    productSku: string
    productName: string
    productType: "STANDARD" | "VARIABLE"
    productStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED"
    regularPrice: number
    wholesaleUnitPrice: number
    unitDiscountAmount: number
    unitDiscountPercentage: number
    currencyCode: string
    minimumQuantity: number
    isActive: boolean
    displayOrder: number
    notes: string
    mainImageUrl: string
    createdAt: string
    updatedAt: string
}

export interface WholesaleProductForm {
    productId: string
    minimumQuantity: string
    wholesaleUnitPrice: string
    isActive: boolean
    displayOrder: string
    notes: string
}

export interface ProductOption {
    id: string
    name: string
    sku: string
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED"
    regularPrice: number
}

export interface WholesaleOrderCard {
    id: string
    orderNumber: string
    customerCode: string
    businessName: string
    businessNit: string
    contactName: string
    contactPhone: string
    status: WholesaleOrderStatus
    statusLabel: string
    fulfillmentType: string
    fulfillmentTypeLabel: string
    currencyCode: string
    totalUnits: number
    total: number
    orderedAt: string
    updatedAt: string
    elapsedMinutes: number
    availableTransitions: WholesaleOrderStatus[]
}

export interface WholesaleOrderBoardColumn {
    status: WholesaleOrderStatus
    label: string
    totalElements: number
    hasMore: boolean
    items: WholesaleOrderCard[]
}

export interface WholesaleOrderBoard {
    generatedAt: string
    totalActiveOrders: number
    columns: WholesaleOrderBoardColumn[]
}

export interface WholesaleOrderSummary extends WholesaleOrderCard {
    orderSource: string
    orderSourceLabel: string
    customerNotes: string
    statusChangedAt: string
    minutesInCurrentStatus: number
    completedAt: string
    cancelledAt: string
    cancellationReason: string
}

export interface WholesaleOrderItem {
    id: string
    productName: string
    productSku: string
    productImageUrl: string
    quantity: number
    minimumQuantity: number
    regularUnitPrice: number
    wholesaleUnitPrice: number
    lineRegularTotal: number
    lineSubtotal: number
    lineSavingAmount: number
    currencyCode: string
    specialNotes: string
}

export interface WholesaleOrderDetail extends WholesaleOrderSummary {
    wholesaleCustomerId?: string
    sourceCartId?: string
    qrToken?: string
    itemCount: number
    regularTotal: number
    wholesaleSubtotal: number
    totalSavingAmount: number
    contactEmail: string
    billingAddress: string
    shippingAddress: string
    city: string
    department: string
    internalNotes: string
    acceptedAt: string
    preparationStartedAt: string
    readyAt: string
    items: WholesaleOrderItem[]
}

export interface WholesaleOrderHistory {
    id: string
    previousStatus: string
    previousStatusLabel: string
    newStatus: string
    newStatusLabel: string
    changeSource: string
    changeSourceLabel: string
    changedBy: string
    reason: string
    notes: string
    changedAt: string
}
