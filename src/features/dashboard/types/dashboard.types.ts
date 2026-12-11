export type DashboardRange =
    | "TODAY"
    | "YESTERDAY"
    | "THIS_WEEK"
    | "LAST_7_DAYS"
    | "THIS_MONTH"
    | "LAST_30_DAYS"
    | "THIS_YEAR"
    | "CUSTOM"

export type DashboardGroupBy = "DAY" | "WEEK" | "MONTH"

export interface DashboardQuery {
    range?: DashboardRange
    from?: string
    to?: string
    groupBy?: DashboardGroupBy
}

export interface DashboardFilter {
    range: DashboardRange
    groupBy: DashboardGroupBy
    from: string
    to: string
    startAt?: string | null
    endAt?: string | null
    timezone?: string | null
}

export interface DashboardSummary {
    totalSales: number
    paidOrders: number
    activeOrders: number
    completedOrders: number
    averageTicket: number
    newCustomers: number
    pointsAwarded: number
    pointsRedeemed: number
}

export interface DashboardTrendPoint {
    periodKey: string
    label: string
    periodStart: string
    sales: number
    orders: number
}

export interface DashboardOrderStatus {
    status: string
    label: string
    count: number
    total: number
}

export interface DashboardTopProduct {
    productId: string
    name: string
    quantitySold: number
    revenue: number
}

export interface DashboardRecentOrder {
    id: string
    orderNumber: string
    customerName: string
    status: string
    statusLabel: string
    paymentStatus: string
    total: number
    currencyCode: string
    orderedAt: string
}

export interface DashboardRecentCustomer {
    customerProfileId: string
    customerCode: string
    fullName: string
    email: string
    onboardingStatus: string
    createdAt: string
}

export type DashboardAlertSeverity = "SUCCESS" | "INFO" | "WARNING" | "ERROR" | string

export interface DashboardAlert {
    code: string
    severity: DashboardAlertSeverity
    title: string
    description: string
    actionLabel?: string | null
    actionPath?: string | null
}

export interface DashboardOverview {
    filter: DashboardFilter
    summary: DashboardSummary
    salesTrend: DashboardTrendPoint[]
    ordersByStatus: DashboardOrderStatus[]
    topProducts: DashboardTopProduct[]
    recentOrders: DashboardRecentOrder[]
    recentCustomers: DashboardRecentCustomer[]
    alerts: DashboardAlert[]
}
