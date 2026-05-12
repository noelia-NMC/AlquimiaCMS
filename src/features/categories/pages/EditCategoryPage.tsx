import { useParams } from "react-router"
import { PageHeader } from "../../../components/common/PageHeader"

export function EditCategoryPage() {
    const { id } = useParams()

    return (
        <div>
            <PageHeader
                eyebrow="Catalog"
                title="Edit category"
                description={`Editing category record ${id ?? ""}.`}
            />
        </div>
    )
}