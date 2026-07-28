import { useNavigate, useSearchParams } from "react-router"
import { CategoriesPage } from "./CategoriesPage"
import type { CategoryNotice } from "../hooks/useCategoriesManagement"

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
            onExit={(notice?: CategoryNotice) =>
                navigate(returnTo, {
                    replace: true,
                    state: notice ? { categoryNotice: notice } : undefined,
                })
            }
        />
    )
}