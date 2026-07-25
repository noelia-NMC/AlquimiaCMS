import { apiClient } from "../../../services/apiClient"
import type {
    CustomerDetail,
    CustomerLoyaltyTransaction,
    CustomersQuery,
    CustomerSummary,
    PageResponse,
} from "../types/customer.types"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

export async function getCustomers(
    query: CustomersQuery = {},
) {
    const response = await apiClient.get<
        ApiResponse<PageResponse<CustomerSummary>>
    >("/api/v1/cms/customers", {
        params: {
            page: query.page ?? 0,
            size: query.size ?? 20,
            search: query.search || undefined,
            onboardingStatus:
                query.onboardingStatus || undefined,
            tierCode: query.tierCode || undefined,
        },
    })

    return response.data.data
}

export async function getCustomerById(
    customerProfileId: string,
) {
    const response = await apiClient.get<
        ApiResponse<CustomerDetail>
    >(`/api/v1/cms/customers/${customerProfileId}`)

    return response.data.data
}

export async function getCustomerLoyaltyTransactions(
    customerProfileId: string,
    page = 0,
    size = 20,
) {
    const response = await apiClient.get<
        ApiResponse<PageResponse<CustomerLoyaltyTransaction>>
    >(
        `/api/v1/cms/customers/${customerProfileId}/loyalty/transactions`,
        {
            params: {
                page,
                size,
            },
        },
    )

    return response.data.data
}
