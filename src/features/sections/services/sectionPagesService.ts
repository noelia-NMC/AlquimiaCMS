import { apiClient } from "../../../services/apiClient"
import type {
    ApiBuilderPage,
    ApiResponse,
    SectionPageOption,
} from "../types/section.types"
import { normalizeString } from "../utils/apiHelpers"

function mapPageOption(page: ApiBuilderPage): SectionPageOption {
    return {
        id: normalizeString(page.id),
        name: normalizeString(page.name, "Página sin nombre"),
        path: normalizeString(page.path),
        title: normalizeString(page.title),
        status: normalizeString(page.status),
    }
}

export async function getSectionPageOptions(): Promise<SectionPageOption[]> {
    const response = await apiClient.get<ApiResponse<ApiBuilderPage[]>>(
        "/api/v1/builder-site/pages",
    )

    return (response.data.data ?? [])
        .map(mapPageOption)
        .filter((page) => Boolean(page.id))
        .sort((firstPage, secondPage) =>
            firstPage.name.localeCompare(secondPage.name),
        )
}