import {
    useNavigate,
    useParams,
    useSearchParams,
} from "react-router"
import { CategoriesPage } from "./CategoriesPage"
import type { CategoryNotice } from "../hooks/useCategoriesManagement"

export function EditCategoryPage() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const params = useParams<{
        id?: string
        categoryId?: string
    }>()

    const categoryId = params.categoryId || params.id
    const returnTo =
        searchParams.get("returnTo") || "/website/products"

    return (
        <CategoriesPage
            initialMode="edit"
            categoryId={categoryId}
            onExit={(notice?: CategoryNotice) =>
                navigate(returnTo, {
                    replace: true,
                    state: notice ? { categoryNotice: notice } : undefined,
                })
            }
        />
    )
}