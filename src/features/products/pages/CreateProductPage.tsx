import { useNavigate, useSearchParams } from "react-router"
import { ProductsManagementPage } from "./ProductsManagementPage"

export function CreateProductPage() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const categoryId = searchParams.get("categoryId") || ""
    const returnTo = searchParams.get("returnTo") || "/website/products"

    return (
        <ProductsManagementPage
            initialMode="create"
            initialCategoryId={categoryId}
            onExit={() => navigate(returnTo)}
        />
    )
}
