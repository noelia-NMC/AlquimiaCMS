import { apiClient } from "../../../services/apiClient"
import type {
    ApiResponse,
    PageStatus,
    PageStatusOption,
} from "../types/page.types"
import { normalizeNumber } from "../utils/pageApiHelpers"

interface ApiStatus {
    id: string
    code: string
    description?: string | null
    displayOrder?: number | null
}

function mapStatusOption(status: ApiStatus): PageStatusOption | null {
    const code = status.code.trim().toUpperCase()

    if (code === "ACTIVE" || code === "PUBLISHED") {
        return {
            id: status.id,
            code: status.code,
            label: "Activo",
            value: "active",
        }
    }

    if (code === "INACTIVE" || code === "DRAFT" || code === "DISABLED") {
        return {
            id: status.id,
            code: status.code,
            label: "Inactivo",
            value: "inactive",
        }
    }

    return null
}

export async function getPageStatuses() {
    const response = await apiClient.get<ApiResponse<ApiStatus[]>>(
        "/api/v1/common/status-groups/PAGE_STATUS/statuses",
    )

    return (response.data.data ?? [])
        .sort(
            (firstStatus, secondStatus) =>
                normalizeNumber(firstStatus.displayOrder, 0) -
                normalizeNumber(secondStatus.displayOrder, 0),
        )
        .map(mapStatusOption)
        .filter((status): status is PageStatusOption => Boolean(status))
        .sort((firstStatus, secondStatus) => {
            if (firstStatus.value === "active") {
                return -1
            }

            if (secondStatus.value === "active") {
                return 1
            }

            return 0
        })
}

export function getStatusLabel(status: PageStatus) {
    return status === "active" ? "Activo" : "Inactivo"
}

export function getStatusIdByPageStatus(
    statuses: PageStatusOption[],
    status: PageStatus,
) {
    return statuses.find((statusOption) => statusOption.value === status)?.id ?? ""
}