import type {
    ProductLanguage,
    ProductStatus,
} from "../../types/product.types"

interface ProductStatusBadgeProps {
    status: ProductStatus
    language?: ProductLanguage
    compact?: boolean
}

const statusLabels: Record<ProductLanguage, Record<ProductStatus, string>> = {
    en: {
        DRAFT: "Draft",
        PUBLISHED: "Published",
        ARCHIVED: "Archived",
    },
    es: {
        DRAFT: "Borrador",
        PUBLISHED: "Publicado",
        ARCHIVED: "Archivado",
    },
}

const statusClasses: Record<ProductStatus, string> = {
    DRAFT: "border-amber-200 bg-amber-50 text-amber-700",
    PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    ARCHIVED: "border-slate-200 bg-slate-100 text-slate-600",
}

export function ProductStatusBadge({
    status,
    language = "es",
    compact = false,
}: ProductStatusBadgeProps) {
    return (
        <span
            className={`inline-flex items-center rounded-full border font-bold uppercase tracking-wide ${statusClasses[status]} ${
                compact
                    ? "px-2 py-0.5 text-[10px]"
                    : "px-2.5 py-1 text-[11px]"
            }`}
        >
            {statusLabels[language][status]}
        </span>
    )
}
