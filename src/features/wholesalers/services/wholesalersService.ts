import { apiClient } from "../../../services/apiClient"
import { getProducts } from "../../products/services/productsService"

import type {
    ApiResponse,
    CommercePage,
    ProductOption,
    WholesaleCustomer,
    WholesaleCustomerForm,
    WholesaleCustomerStatus,
    WholesaleOrderBoard,
    WholesaleOrderDetail,
    WholesaleOrderHistory,
    WholesaleOrderStatus,
    WholesaleOrderSummary,
    WholesaleProduct,
    WholesaleProductForm,
} from "../types/wholesaler.types"

const BASE = "/api/v1/cms/wholesale"

export async function listWholesaleCustomers(
    params: Record<string, unknown>,
) {
    const response = await apiClient.get<
        ApiResponse<CommercePage<WholesaleCustomer>>
    >(`${BASE}/customers`, {
        params,
    })

    return response.data.data
}

function customerPayload(
    values: WholesaleCustomerForm,
    includePassword: boolean,
) {
    return {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim() || null,
        email: values.email.trim(),
        phone: values.phone.trim() || null,
        username: values.username.trim() || null,
        ...(includePassword ? { password: values.password } : {}),
        businessName: values.businessName.trim(),
        businessNit: values.businessNit.trim() || null,
        contactName: values.contactName.trim() || null,
        contactPhone: values.contactPhone.trim() || null,
        contactEmail: values.contactEmail.trim() || null,
        billingAddress: values.billingAddress.trim() || null,
        shippingAddress: values.shippingAddress.trim() || null,
        city: values.city.trim() || null,
        department: values.department.trim() || null,
        status: values.status,
        isActive: values.isActive,
        notes: values.notes.trim() || null,
    }
}

export async function createWholesaleCustomer(
    values: WholesaleCustomerForm,
) {
    const response = await apiClient.post<ApiResponse<WholesaleCustomer>>(
        `${BASE}/customers`,
        customerPayload(values, true),
    )

    return response.data.data
}

export async function updateWholesaleCustomer(
    id: string,
    values: WholesaleCustomerForm,
) {
    const response = await apiClient.put<ApiResponse<WholesaleCustomer>>(
        `${BASE}/customers/${id}`,
        customerPayload(values, false),
    )

    return response.data.data
}

export async function getWholesaleCustomer(id: string) {
    const response = await apiClient.get<ApiResponse<WholesaleCustomer>>(
        `${BASE}/customers/${id}`,
    )

    return response.data.data
}

export async function changeWholesaleCustomerStatus(
    id: string,
    status: WholesaleCustomerStatus,
    isActive: boolean,
    notes: string,
) {
    const response = await apiClient.patch<ApiResponse<WholesaleCustomer>>(
        `${BASE}/customers/${id}/status`,
        {
            status,
            isActive,
            notes: notes.trim() || null,
        },
    )

    return response.data.data
}

export async function resetWholesaleCustomerPassword(
    id: string,
    password: string,
) {
    await apiClient.patch(`${BASE}/customers/${id}/password`, {
        password,
    })
}

export async function deleteWholesaleCustomer(id: string) {
    await apiClient.delete(`${BASE}/customers/${id}`)
}

export async function listWholesaleProducts(
    params: Record<string, unknown>,
) {
    const response = await apiClient.get<
        ApiResponse<CommercePage<WholesaleProduct>>
    >(`${BASE}/products`, {
        params,
    })

    return response.data.data
}

export async function listPublishedProductOptions(): Promise<
    ProductOption[]
> {
    const page = await getProducts({
        page: 0,
        size: 100,
        status: "PUBLISHED",
        sortBy: "name",
        sortDir: "asc",
    })

    return page.items.map((item) => ({
        id: item.id,
        name: item.name,
        sku: item.sku ?? "",
        status: item.status,
        regularPrice: Number(item.regularPrice ?? 0),
    }))
}

function productPayload(
    values: WholesaleProductForm,
    includeProduct: boolean,
) {
    return {
        ...(includeProduct ? { productId: values.productId } : {}),
        minimumQuantity: Number(values.minimumQuantity),
        wholesaleUnitPrice: Number(values.wholesaleUnitPrice),
        isActive: values.isActive,
        displayOrder: Number(values.displayOrder || 0),
        notes: values.notes.trim() || null,
    }
}

export async function getWholesaleProduct(id: string) {
    const response = await apiClient.get<ApiResponse<WholesaleProduct>>(
        `${BASE}/products/${id}`,
    )

    return response.data.data
}

export async function createWholesaleProduct(
    values: WholesaleProductForm,
) {
    const response = await apiClient.post<ApiResponse<WholesaleProduct>>(
        `${BASE}/products`,
        productPayload(values, true),
    )

    return response.data.data
}

export async function updateWholesaleProduct(
    id: string,
    values: WholesaleProductForm,
) {
    const response = await apiClient.put<ApiResponse<WholesaleProduct>>(
        `${BASE}/products/${id}`,
        productPayload(values, false),
    )

    return response.data.data
}

export async function changeWholesaleProductStatus(
    id: string,
    isActive: boolean,
) {
    const response = await apiClient.patch<ApiResponse<WholesaleProduct>>(
        `${BASE}/products/${id}/status`,
        {
            isActive,
        },
    )

    return response.data.data
}

export async function deleteWholesaleProduct(id: string) {
    await apiClient.delete(`${BASE}/products/${id}`)
}

export async function getWholesaleOrderBoard(
    params: Record<string, unknown>,
) {
    const response = await apiClient.get<ApiResponse<WholesaleOrderBoard>>(
        `${BASE}/orders/board`,
        {
            params,
        },
    )

    return response.data.data
}

export async function getWholesaleOrderHistory(
    params: Record<string, unknown>,
) {
    const response = await apiClient.get<
        ApiResponse<CommercePage<WholesaleOrderSummary>>
    >(`${BASE}/orders/history`, {
        params,
    })

    return response.data.data
}

export async function getWholesaleOrderDetail(id: string) {
    const response = await apiClient.get<ApiResponse<WholesaleOrderDetail>>(
        `${BASE}/orders/${id}`,
    )

    return response.data.data
}

export async function getWholesaleOrderByQr(qrToken: string) {
    const response = await apiClient.get<ApiResponse<WholesaleOrderDetail>>(
        `${BASE}/orders/qr/${encodeURIComponent(qrToken.trim())}`,
    )

    return response.data.data
}

export async function getWholesaleOrderStatusHistory(id: string) {
    const response = await apiClient.get<
        ApiResponse<WholesaleOrderHistory[]>
    >(`${BASE}/orders/${id}/status-history`)

    return response.data.data
}

export async function changeWholesaleOrderStatus(
    id: string,
    status: WholesaleOrderStatus,
    reason: string,
    notes: string,
    internalNotes: string,
) {
    const response = await apiClient.patch<
        ApiResponse<WholesaleOrderDetail>
    >(`${BASE}/orders/${id}/status`, {
        status,
        reason: reason.trim() || null,
        notes: notes.trim() || null,
        internalNotes: internalNotes.trim() || null,
    })

    return response.data.data
}