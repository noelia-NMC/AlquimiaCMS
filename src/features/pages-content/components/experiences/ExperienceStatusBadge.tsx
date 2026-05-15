import { cn } from "../../../../lib/utils"
import type { ExperienceStatus } from "../../types/experience.types"

interface ExperienceStatusBadgeProps {
    status: ExperienceStatus
}

export function ExperienceStatusBadge({ status }: ExperienceStatusBadgeProps) {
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