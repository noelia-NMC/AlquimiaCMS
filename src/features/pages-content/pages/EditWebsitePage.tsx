import { useParams } from "react-router"
import { PageHeader } from "../../../components/common/PageHeader"

export function EditWebsitePage() {
    const { id } = useParams()

    return (
        <div>
            <PageHeader
                eyebrow="Website"
                title="Edit website page"
                description={`Editing website page ${id ?? ""}.`}
            />
        </div>
    )
}