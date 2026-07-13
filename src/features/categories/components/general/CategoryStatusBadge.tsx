import { cn } from "../../../../lib/utils"

interface CategoryStatusBadgeProps {
    isActive: boolean
    isVisible: boolean
}

export function CategoryStatusBadge({ isActive, isVisible }: CategoryStatusBadgeProps) {
    if (!isActive) {
        return <span className="text-[13px] font-medium text-alquimia-muted">Inactiva</span>
    }

    if (!isVisible) {
        return <span className="text-[13px] font-medium text-alquimia-gold">Oculta</span>
    }

    return (
        <span
            className={cn(
                "text-[13px] font-medium",
                "text-alquimia-success",
            )}
        >
            Visible
        </span>
    )
}