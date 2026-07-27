import { apiClient } from "../../../services/apiClient"
import type {
    LoyaltyPageResponse,
    LoyaltySettings,
    LoyaltySettingsPayload,
    LoyaltyTier,
    LoyaltyTierPayload,
    LoyaltyTierRecalculation,
    LoyaltyTodaySummary,
} from "../types/loyalty.types"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

export async function getLoyaltySettings() {
    const response = await apiClient.get<
        ApiResponse<LoyaltySettings>
    >("/api/v1/cms/loyalty/settings")

    return response.data.data
}

export async function updateLoyaltySettings(
    payload: LoyaltySettingsPayload,
) {
    const response = await apiClient.put<
        ApiResponse<LoyaltySettings>
    >("/api/v1/cms/loyalty/settings", payload)

    return response.data.data
}

export async function getLoyaltyTiers() {
    const response = await apiClient.get<
        ApiResponse<LoyaltyPageResponse<LoyaltyTier>>
    >("/api/v1/cms/loyalty/tiers", {
        params: {
            page: 0,
            size: 100,
            sortBy: "minLifetimePoints",
            sortDir: "asc",
        },
    })

    return response.data.data
}

export async function updateLoyaltyTier(
    tierId: string,
    payload: LoyaltyTierPayload,
) {
    const response = await apiClient.put<
        ApiResponse<LoyaltyTier>
    >(`/api/v1/cms/loyalty/tiers/${tierId}`, payload)

    return response.data.data
}

export async function recalculateLoyaltyAccounts() {
    const response = await apiClient.post<
        ApiResponse<LoyaltyTierRecalculation>
    >("/api/v1/cms/loyalty/tiers/recalculate-accounts")

    return response.data.data
}

export async function getLoyaltyTodaySummary() {
    const response = await apiClient.get<
        ApiResponse<LoyaltyTodaySummary>
    >(
        "/api/v1/cms/customers/loyalty/purchase-points/today-summary",
    )

    return response.data.data
}
