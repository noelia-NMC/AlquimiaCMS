import { getStatusLabel } from "../services/pagesMockService"
import type { PageStatus } from "../types/page.types"

interface PageStatusBadgeProps {
    status: PageStatus
}

function getStatusBadgeClass(status: PageStatus) {
    if (status === "active") {
        return "bg-alquimia-success/10 text-alquimia-success"
    }

    return "bg-alquimia-danger/10 text-alquimia-danger"
}

export function PageStatusBadge({ status }: PageStatusBadgeProps) {
    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getStatusBadgeClass(status)}`}
        >
            {getStatusLabel(status)}
        </span>
    )
}