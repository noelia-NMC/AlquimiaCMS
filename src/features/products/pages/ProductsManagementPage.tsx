import { AlertTriangle, CheckCircle2, X } from "lucide-react"
import { ProductDetailView } from "../components/general/ProductDetailView"
import { ProductsListView } from "../components/general/ProductsListView"
import {
    useProductsManagement,
    type ProductNotice,
    type ProductsInitialMode,
} from "../hooks/useProductsManagement"

interface ProductsManagementPageProps {
    initialMode?: ProductsInitialMode
    productId?: string
    initialCategoryId?: string
    onExit?: () => void
}

function ProductNoticeMessage({
    notice,
    onClose,
}: {
    notice: ProductNotice | null
    onClose: () => void
}) {
    if (!notice) return null
    const isSuccess = notice.type === "success"

    return (
        <div className="fixed right-4 top-4 z-[60] w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-alquimia-border bg-alquimia-white p-4 shadow-2xl sm:right-5 sm:top-5" role={isSuccess ? "status" : "alert"} aria-live="polite">
            <div className="flex items-start gap-3">
                <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${isSuccess ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                    {isSuccess ? <CheckCircle2 size={19} /> : <AlertTriangle size={19} />}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-alquimia-black">{isSuccess ? "Acción completada" : "Revisa esta acción"}</p>
                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">{notice.message}</p>
                </div>
                <button type="button" onClick={onClose} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-alquimia-muted transition hover:bg-alquimia-cream hover:text-alquimia-black" aria-label="Cerrar mensaje">
                    <X size={15} />
                </button>
            </div>
        </div>
    )
}

export function ProductsManagementPage({
    initialMode = "list",
    productId,
    initialCategoryId = "",
    onExit,
}: ProductsManagementPageProps) {
    const management = useProductsManagement({
        initialMode,
        productId,
        initialCategoryId,
        onExit,
    })

    return (
        <>
            <ProductNoticeMessage notice={management.notice} onClose={() => management.setNotice(null)} />
            {management.viewMode === "detail" ? (
                <ProductDetailView management={management} />
            ) : (
                <ProductsListView management={management} />
            )}
        </>
    )
}
