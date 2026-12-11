import { ActivitiesListView } from "../components/ActivitiesListView"
import { ActivityDetailView } from "../components/ActivityDetailView"
import { useActivitiesManagement } from "../hooks/useActivitiesManagement"
import type { ActivityType } from "../types/activity.types"

export function ActivityManagementPage({ type }: { type: ActivityType }) {
    const controller = useActivitiesManagement(type)

    if (controller.viewMode === "detail") {
        return <ActivityDetailView controller={controller} />
    }

    return <ActivitiesListView controller={controller} />
}
