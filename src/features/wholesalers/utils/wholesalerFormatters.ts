import type {
    WholesaleCustomerStatus,
    WholesaleOrderStatus,
} from "../types/wholesaler.types"

export const statusLabels: Record<WholesaleCustomerStatus, string> = {
    ACTIVE: "Activo",
    INACTIVE: "Inactivo",
    SUSPENDED: "Suspendido",
}

export const orderStatusLabels: Record<WholesaleOrderStatus, string> = {
    RECEIVED: "Nuevos",
    ACCEPTED: "Aceptados",
    IN_PREPARATION: "En preparación",
    READY_FOR_PICKUP: "Listos",
    COMPLETED: "Completados",
    CANCELLED: "Cancelados",
}

export const orderStatusClass: Record<WholesaleOrderStatus, string> = {
    RECEIVED: "border-amber-200 bg-amber-50 text-amber-700",
    ACCEPTED: "border-blue-200 bg-blue-50 text-blue-700",
    IN_PREPARATION: "border-violet-200 bg-violet-50 text-violet-700",
    READY_FOR_PICKUP: "border-emerald-200 bg-emerald-50 text-emerald-700",
    COMPLETED: "border-green-200 bg-green-50 text-green-700",
    CANCELLED: "border-red-200 bg-red-50 text-red-700",
}

export function formatMoney(
    value: number,
    currency = "BOB",
) {
    return new Intl.NumberFormat("es-BO", {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
    })
        .format(Number(value || 0))
        .replace("BOB", "Bs")
}

export function formatDate(value?: string) {
    if (!value) {
        return "—"
    }

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(value))
}