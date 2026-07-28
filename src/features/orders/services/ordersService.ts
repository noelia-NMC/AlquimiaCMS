import { apiClient } from "../../../services/apiClient"
import type {
    LoyaltyCustomer,
    LoyaltySettings,
    OrdersPageResponse,
    OrdersQuery,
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

    return response.data.data
}

export async function getOrderById(orderId: string) {
    const response = await apiClient.get<ApiResponse<OrderRecord>>(
        `/api/v1/cms/orders/${orderId}`,
    )

    return response.data.data
}

export async function getOrderStatusHistory(orderId: string) {
    const response = await apiClient.get<
        ApiResponse<OrderStatusHistoryRecord[]>
    >(`/api/v1/cms/orders/${orderId}/status-history`)

    return response.data.data
}

export async function updateOrder(
    orderId: string,
    payload: OrderUpdatePayload,
) {
    const response = await apiClient.patch<ApiResponse<OrderRecord>>(
        `/api/v1/cms/orders/${orderId}`,
        payload,
    )

    return response.data.data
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