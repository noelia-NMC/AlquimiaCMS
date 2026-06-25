interface CardStatusBadgeProps {
    isVisible: boolean
}

export function CardStatusBadge({ isVisible }: CardStatusBadgeProps) {
    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                isVisible
                    ? "bg-alquimia-success/10 text-alquimia-success"
                    : "bg-alquimia-danger/10 text-alquimia-danger"
            }`}
        >
            {isVisible ? "Visible" : "Oculta"}
        </span>
    )
}