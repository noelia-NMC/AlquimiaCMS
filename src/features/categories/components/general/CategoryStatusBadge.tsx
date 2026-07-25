interface CategoryStatusBadgeProps {
    isActive: boolean
    isVisible?: boolean
}

export function CategoryStatusBadge({
    isActive,
}: CategoryStatusBadgeProps) {
    return (
        <span
            className={`inline-flex w-fit items-center justify-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                isActive
                    ? "bg-alquimia-success/10 text-alquimia-success"
                    : "bg-alquimia-muted/10 text-alquimia-muted"
            }`}
        >
            {isActive ? "Activa" : "Inactiva"}
        </span>
    )
}