import { apiClient } from "../../../services/apiClient"
import type {
    DashboardOverview,
    DashboardQuery,
} from "../types/dashboard.types"

interface ApiResponse<T> {
    success: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
}

export async function getDashboardOverview(
    query: DashboardQuery = {},
) {
    const isCustomRange = query.range === "CUSTOM"

    const response = await apiClient.get<ApiResponse<DashboardOverview>>(
        "/api/v1/cms/dashboard/overview",
        {
            params: {
                range: isCustomRange ? undefined : query.range ?? "LAST_30_DAYS",
                from: isCustomRange ? query.from : undefined,
                to: isCustomRange ? query.to : undefined,
                groupBy: query.groupBy || undefined,
            },
        },
    )

    return response.data.data
}
