import { apiClient } from "../../../services/apiClient"
import type {
    StoreSettings,
    StoreSettingsPayload,
} from "../types/storeSettings.types"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

export async function getStoreSettings() {
    const response = await apiClient.get<ApiResponse<StoreSettings>>(
        "/api/v1/cms/store/settings",
    )

    return response.data.data
}

export async function updateStoreSettings(
    payload: StoreSettingsPayload,
) {
    const response = await apiClient.put<ApiResponse<StoreSettings>>(
        "/api/v1/cms/store/settings",
        payload,
    )

    return response.data.data
}
