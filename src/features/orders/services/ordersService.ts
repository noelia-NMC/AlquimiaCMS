import { apiClient } from "../../../services/apiClient"
import type {
    LoyaltyCustomer,
    LoyaltySettings,
    OrdersPageResponse,
    OrdersQuery,
    OrderItem,
    OrderRecord,
    OrderStatusHistoryRecord,
    OrderUpdatePayload,
    PointTransaction,
    PurchasePointsPayload,
    ScannerStats,
} from "../types/order.types"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

function normalizeOrderItem(item: OrderItem): OrderItem {
    return {
        ...item,
        selectedOptions: Array.isArray(item.selectedOptions)
            ? item.selectedOptions
            : [],
    }
}

function normalizeOrder(order: OrderRecord): OrderRecord {
    return {
        ...order,
        items: Array.isArray(order.items)
            ? order.items.map(normalizeOrderItem)
            : [],
    }
}

function normalizeOrdersPage(page: OrdersPageResponse): OrdersPageResponse {
    const items = Array.isArray(page?.items) ? page.items.map(normalizeOrder) : []

    return {
        ...page,
        items,
        page: page?.page ?? 0,
        size: page?.size ?? items.length,
        totalElements: page?.totalElements ?? items.length,
        totalPages: page?.totalPages ?? (items.length > 0 ? 1 : 0),
        first: page?.first ?? true,
        last: page?.last ?? true,
    }
}

export async function getOrders(params: OrdersQuery = {}) {
    const response = await apiClient.get<ApiResponse<OrdersPageResponse>>(
        "/api/v1/cms/orders",
        {
            params: {
                page: 0,
                size: 100,
                sortBy: "orderedAt",
                sortDir: "desc",
                ...params,
            },
        },
    )

    return normalizeOrdersPage(response.data.data)
}

export async function getOrderById(orderId: string) {
    const response = await apiClient.get<ApiResponse<OrderRecord>>(
        `/api/v1/cms/orders/${orderId}`,
    )

    return normalizeOrder(response.data.data)
}

export async function getOrderStatusHistory(orderId: string) {
    const response = await apiClient.get<
        ApiResponse<OrderStatusHistoryRecord[]>
    >(`/api/v1/cms/orders/${orderId}/status-history`)

    return Array.isArray(response.data.data) ? response.data.data : []
}

export async function updateOrder(
    orderId: string,
    payload: OrderUpdatePayload,
) {
    const response = await apiClient.patch<ApiResponse<OrderRecord>>(
        `/api/v1/cms/orders/${orderId}`,
        payload,
    )

    return normalizeOrder(response.data.data)
}

export async function cancelOrder(
    orderId: string,
    cancellationReason: string,
) {
    return updateOrder(orderId, {
        status: "CANCELLED",
        cancellationReason: cancellationReason.trim(),
        internalNotes: "Pedido cancelado desde el CMS.",
    })
}

export async function getCustomerByCode(code: string) {
    const response = await apiClient.get<ApiResponse<LoyaltyCustomer>>(
        "/api/v1/cms/customers/loyalty/lookup",
        { params: { code: code.trim() } },
    )

    return response.data.data
}

export async function registerPurchasePoints(
    payload: PurchasePointsPayload,
) {
    const response = await apiClient.post<ApiResponse<PointTransaction>>(
        "/api/v1/cms/customers/loyalty/purchase-points",
        {
            ...payload,
            customerCode: payload.customerCode.trim(),
        },
    )

    return response.data.data
}

export async function getScannerStats() {
    const response = await apiClient.get<ApiResponse<ScannerStats>>(
        "/api/v1/cms/customers/loyalty/purchase-points/today-summary",
    )

    return response.data.data
}

export async function getLoyaltySettings() {
    const response = await apiClient.get<ApiResponse<LoyaltySettings>>(
        "/api/v1/cms/loyalty/settings",
    )

    return response.data.data
}
