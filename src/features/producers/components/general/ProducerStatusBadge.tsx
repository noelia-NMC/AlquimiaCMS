import type { ProducerStatus } from "../../types/producer.types"

interface ProducerStatusBadgeProps {
    status: ProducerStatus
    isActive: boolean
}

export function ProducerStatusBadge({
    status,
    isActive,
}: ProducerStatusBadgeProps) {
    if (!isActive) {
        return (
            <span className="inline-flex items-center rounded-full bg-alquimia-muted/10 px-3 py-1 text-[12px] font-semibold text-alquimia-muted">
                Inactivo
            </span>
        )
    }

    if (status === "published") {
        return (
            <span className="inline-flex items-center rounded-full bg-alquimia-success/10 px-3 py-1 text-[12px] font-semibold text-alquimia-success">
                Publicado
            </span>
        )
    }

    return (
        <span className="inline-flex items-center rounded-full bg-alquimia-gold/10 px-3 py-1 text-[12px] font-semibold text-alquimia-gold">
            Borrador
        </span>
    )
}
