import type { ProducerStatus } from "../../types/producer.types"

interface ProducerStatusBadgeProps {
    status: ProducerStatus
    isActive: boolean
}

export function ProducerStatusBadge({ status, isActive }: ProducerStatusBadgeProps) {
    if (!isActive) {
        return <span className="text-[13px] font-medium text-alquimia-muted">Inactivo</span>
    }

    if (status === "published") {
        return <span className="text-[13px] font-medium text-alquimia-success">Publicado</span>
    }

    return <span className="text-[13px] font-medium text-alquimia-muted">Borrador</span>
}