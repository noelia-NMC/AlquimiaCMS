import { cn } from "../../../../lib/utils"
import type { ProductLanguage, ProductStatus } from "../../types/product.types"

interface ProductStatusBadgeProps {
    status: ProductStatus
    language?: ProductLanguage
}

const statusLabels: Record<ProductLanguage, Record<ProductStatus, string>> = {
    es: {
        published: "Publicado",
        draft: "Borrador",
        archived: "Archivado",
    },
    en: {
        published: "Published",
        draft: "Draft",
        archived: "Archived",
    },
}

export function ProductStatusBadge({ status, language = "es" }: ProductStatusBadgeProps) {
    return (
        <span
            className={cn(
                "text-[13px] font-medium",
                status === "published" && "text-alquimia-success",
                status === "draft" && "text-alquimia-muted",
                status === "archived" && "text-alquimia-danger",
            )}
        >
            {statusLabels[language][status]}
        </span>
    )
}