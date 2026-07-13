export type OrderStatus =
    | "new"
    | "accepted"
    | "preparing"
    | "ready"
    | "delivered"
    | "denied"

export type OrderPaymentMethod = "qr" | "stripe"

export type LoyaltyTier = "Bronze" | "Silver" | "Gold"

export interface OrderItem {
    id: string
    name: string
    quantity: number
}

export interface OrderRecord {
    id: string
    customerName: string
    customerCode: string
    status: OrderStatus
    timeAgo: string
    pickupTime: string
    createdAt: string
    total: number
    paymentMethod: OrderPaymentMethod
    items: OrderItem[]
    note?: string
    denialReason?: string
}

export interface LoyaltyCustomer {
    id: string
    name: string
    code: string
    tier: LoyaltyTier
    points: number
}

export interface PointTransaction {
    customer: LoyaltyCustomer
    previousPoints: number
    addedPoints: number
    newPoints: number
}

export interface ScannerStats {
    scannedToday: number
    pointsGivenToday: number
    lastScan: string
}