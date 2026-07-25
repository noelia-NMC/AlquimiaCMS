import { useNavigate, useParams, useSearchParams } from "react-router"
import { ProductsManagementPage } from "./ProductsManagementPage"

export function EditProductPage() {
    const navigate = useNavigate()
    const { id } = useParams<{ id: string }>()
    const [searchParams] = useSearchParams()
    const categoryId = searchParams.get("categoryId") || ""
    const returnTo = searchParams.get("returnTo") || "/website/products"

    return (
        <ProductsManagementPage
            initialMode="edit"
            productId={id}
            initialCategoryId={categoryId}
            onExit={() => navigate(returnTo)}
        />
    )
}
