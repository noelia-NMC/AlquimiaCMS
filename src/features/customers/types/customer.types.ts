export type CustomerStatus = "active" | "inactive" | "blocked"

export type CustomerSegment = "regular" | "frequent" | "vip"

export interface AppCustomer {
    id: string
    fullName: string
    email: string
    phone: string
    segment: CustomerSegment
    status: CustomerStatus
    ordersCount: number
    totalSpent: number
    lastOrder: string
    registeredAt: string
}

export interface CustomerFormValues {
    fullName: string
    email: string
    phone: string
    segment: CustomerSegment
    status: CustomerStatus
}