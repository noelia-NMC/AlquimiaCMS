import { cn } from "../../../../lib/utils"
import type { CoffeeStatus } from "../../types/coffee.types"

interface CoffeeStatusBadgeProps {
    status: CoffeeStatus
}

export function CoffeeStatusBadge({ status }: CoffeeStatusBadgeProps) {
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