import { Calendar, Mail, Phone, ShoppingBag } from "lucide-react"
import type { AppCustomer, CustomerStatus } from "../types/customer.types"

interface CustomerProfilePanelProps {
    customer: AppCustomer | null
    onStatusChange: (customer: AppCustomer, status: CustomerStatus) => void
}

const segmentLabel = {
    regular: "Regular",
    frequent: "Frecuente",
    vip: "VIP",
}

const statusLabel = {
    active: "Activo",
    inactive: "Inactivo",
    blocked: "Bloqueado",
}

export function CustomerProfilePanel({
    customer,
    onStatusChange,
}: CustomerProfilePanelProps) {
    return (
        <aside className="rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="border-b border-alquimia-border p-5">
                <p className="mb-2 text-xs uppercase tracking-[0.35em] text-alquimia-black">
                    Perfil
                </p>
                <h2 className="text-xl font-semibold text-alquimia-black">
                    Información del cliente
                </h2>
            </div>

            {customer ? (
                <div className="space-y-6 p-5">
                    <div className="text-center">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-alquimia-black text-xl font-medium text-alquimia-white">
                            {customer.fullName
                                .split(" ")
                                .slice(0, 2)
                                .map((word) => word[0])
                                .join("")}
                        </div>

                        <h3 className="mt-4 text-lg font-semibold text-alquimia-black">
                            {customer.fullName}
                        </h3>

                        <p className="mt-1 text-sm text-alquimia-gray">
                            {segmentLabel[customer.segment]}
                        </p>
                    </div>

                    <select
                        value={customer.status}
                        onChange={(event) =>
                            onStatusChange(
                                customer,
                                event.target.value as CustomerStatus,
                            )
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none"
                    >
                        <option value="active">{statusLabel.active}</option>
                        <option value="inactive">{statusLabel.inactive}</option>
                        <option value="blocked">{statusLabel.blocked}</option>
                    </select>

                    <div className="space-y-4 text-sm text-alquimia-gray">
                        <p className="flex gap-3">
                            <Mail className="h-5 w-5 shrink-0" />
                            {customer.email}
                        </p>

                        <p className="flex gap-3">
                            <Phone className="h-5 w-5 shrink-0" />
                            {customer.phone}
                        </p>

                        <p className="flex gap-3">
                            <Calendar className="h-5 w-5 shrink-0" />
                            Registrado el {customer.registeredAt}
                        </p>

                        <p className="flex gap-3">
                            <ShoppingBag className="h-5 w-5 shrink-0" />
                            Último pedido: {customer.lastOrder}
                        </p>
                    </div>

                    <div className="rounded-xl bg-alquimia-soft p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-alquimia-gray">
                            Resumen
                        </p>
                        <p className="mt-3 text-sm leading-6 text-alquimia-black">
                            Este cliente tiene {customer.ordersCount} pedidos y un
                            consumo acumulado de{" "}
                            {customer.totalSpent.toLocaleString("es-BO")} Bs.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="p-5 text-sm text-alquimia-gray">
                    Selecciona un cliente para ver su perfil.
                </div>
            )}
        </aside>
    )
}