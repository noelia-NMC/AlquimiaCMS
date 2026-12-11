import { OnboardingDetailView } from "../components/OnboardingDetailView"
import { OnboardingListView } from "../components/OnboardingListView"
import { useOnboardingManagement } from "../hooks/useOnboardingManagement"

export function OnboardingPage() {
    const controller = useOnboardingManagement()

    if (controller.viewMode === "detail") {
        return <OnboardingDetailView controller={controller} />
    }

    return <OnboardingListView controller={controller} />
}
