import { cn } from "../../../../lib/utils"
import type { MilestoneStatus } from "../../types/milestone.types"

interface MilestoneStatusBadgeProps {
    status: MilestoneStatus
}

export function MilestoneStatusBadge({ status }: MilestoneStatusBadgeProps) {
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