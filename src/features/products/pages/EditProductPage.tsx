import { useParams } from "react-router"
import { PageHeader } from "../../../components/common/PageHeader"

export function EditProductPage() {
    const { id } = useParams()

    return (
        <div>
            <PageHeader
                eyebrow="Catalog"
                title="Edit product"
                description={`Editing product record ${id ?? ""}.`}
            />
        </div>
    )
}