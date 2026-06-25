interface UserStatusBadgeProps {
    active: boolean
}

export function UserStatusBadge({ active }: UserStatusBadgeProps) {
    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                active
                    ? "bg-alquimia-success/10 text-alquimia-success"
                    : "bg-alquimia-danger/10 text-alquimia-danger"
            }`}
        >
            {active ? "Activo" : "Inactivo"}
        </span>
    )
}