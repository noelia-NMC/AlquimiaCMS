import { cn } from "../../../../lib/utils"
import type { ProductStatus } from "../../types/product.types"

interface ProductStatusBadgeProps {
    status: ProductStatus
}

export function ProductStatusBadge({ status }: ProductStatusBadgeProps) {
    return (
        <span
            className={cn(
                "text-[13px] font-medium",
                status === "published" ? "text-alquimia-success" : "text-alquimia-muted",
            )}
        >
            {status === "published" ? "Publicado" : "Borrador"}
        </span>
    )
}