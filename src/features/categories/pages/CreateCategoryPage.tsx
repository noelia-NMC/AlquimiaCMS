import { useNavigate, useSearchParams } from "react-router"
import { CategoriesPage } from "./CategoriesPage"

export function CreateCategoryPage() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const parentId = searchParams.get("parentId") || ""
    const returnTo =
        searchParams.get("returnTo") || "/website/products"

    return (
        <CategoriesPage
            initialMode="create"
            initialParentId={parentId}
            onExit={() => navigate(returnTo)}
        />
    )
}