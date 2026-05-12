import { Layers } from "lucide-react"
import { useParams } from "react-router"
import { EmptyState } from "../../../components/common/EmptyState"
import { PageHeader } from "../../../components/common/PageHeader"

export function PageBuilderPage() {
    const { id } = useParams()

    return (
        <div>
            <PageHeader
                eyebrow="Page Builder"
                title="Section templates builder"
                description={`Build page ${id ?? ""} by adding, ordering, editing and hiding reusable content sections.`}
            />

            <EmptyState
                icon={Layers}
                title="No sections added yet"
                description="This builder will allow adding templates such as hero, featured products, gallery, location, about section and banners."
            />
        </div>
    )
}