export type OrderStatus = "new" | "accepted" | "preparing" | "ready" | "delivered" | "denied"

export interface OrderItem {
    name: string
    quantity: number
}

export interface OrderRecord {
    id: string
    status: OrderStatus
    timeAgo: string
    pickupTime: string
    items: OrderItem[]
    note?: string
}

export interface LoyaltyCustomer {
    id: string
    name: string
    code: string
    tier: string
    points: number
}