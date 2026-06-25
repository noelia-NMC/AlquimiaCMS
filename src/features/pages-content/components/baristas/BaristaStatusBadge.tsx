import { cn } from "../../../../lib/utils"
import type { BaristaStatus } from "../../types/barista.types"

interface BaristaStatusBadgeProps {
    status: BaristaStatus
}

export function BaristaStatusBadge({ status }: BaristaStatusBadgeProps) {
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