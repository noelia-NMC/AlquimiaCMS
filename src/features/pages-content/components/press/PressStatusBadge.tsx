import { cn } from "../../../../lib/utils"
import type { PressStatus } from "../../types/press.types"

interface PressStatusBadgeProps {
    status: PressStatus
}

export function PressStatusBadge({ status }: PressStatusBadgeProps) {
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