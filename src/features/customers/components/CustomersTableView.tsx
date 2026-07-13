import { Edit, Trash2 } from "lucide-react"
import type { AppCustomer } from "../types/customer.types"

interface CustomersTableViewProps {
    customers: AppCustomer[]
    selectedCustomer: AppCustomer | null
    isLoading: boolean
    onSelect: (customer: AppCustomer) => void
    onEdit: (customer: AppCustomer) => void
    onDelete: (customerId: string) => void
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

const statusClassName = {
    active: "bg-emerald-100 text-emerald-700",
    inactive: "bg-zinc-100 text-zinc-700",
    blocked: "bg-red-100 text-red-700",
}

export function CustomersTableView({
    customers,
    selectedCustomer,
    isLoading,
    onSelect,
    onEdit,
    onDelete,
}: CustomersTableViewProps) {
    if (isLoading) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-6 text-sm text-alquimia-gray shadow-sm">
                Cargando clientes...
            </div>
        )
    }

    if (!customers.length) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-6 text-sm text-alquimia-gray shadow-sm">
                No se encontraron clientes.
            </div>
        )
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <table className="w-full table-fixed">
                <thead>
                    <tr className="bg-[#dedede] text-left text-sm text-alquimia-black">
                        <th className="w-[28%] px-4 py-4 font-medium">Cliente</th>
                        <th className="w-[15%] px-4 py-4 font-medium">Segmento</th>
                        <th className="w-[14%] px-4 py-4 font-medium">Pedidos</th>
                        <th className="w-[15%] px-4 py-4 font-medium">Consumo</th>
                        <th className="w-[13%] px-4 py-4 font-medium">Estado</th>
                        <th className="w-[15%] px-4 py-4 text-right font-medium">
                            Acciones
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {customers.map((customer) => {
                        const isSelected = selectedCustomer?.id === customer.id

                        return (
                            <tr
                                key={customer.id}
                                onClick={() => onSelect(customer)}
                                className={`cursor-pointer border-t border-alquimia-border text-sm transition ${
                                    isSelected
                                        ? "bg-[#f1eee8]"
                                        : "odd:bg-alquimia-white even:bg-[#f7f5f1] hover:bg-[#f1eee8]"
                                }`}
                            >
                                <td className="px-4 py-4">
                                    <p className="truncate font-medium text-alquimia-black">
                                        {customer.fullName}
                                    </p>
                                    <p className="mt-1 truncate text-xs text-alquimia-gray">
                                        {customer.email}
                                    </p>
                                    <p className="mt-1 truncate text-xs text-alquimia-gray">
                                        {customer.phone}
                                    </p>
                                </td>

                                <td className="px-4 py-4 text-alquimia-black">
                                    {segmentLabel[customer.segment]}
                                </td>

                                <td className="px-4 py-4 text-alquimia-black">
                                    {customer.ordersCount}
                                </td>

                                <td className="px-4 py-4 text-alquimia-black">
                                    {customer.totalSpent.toLocaleString("es-BO")} Bs
                                </td>

                                <td className="px-4 py-4">
                                    <span
                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusClassName[customer.status]}`}
                                    >
                                        {statusLabel[customer.status]}
                                    </span>
                                </td>

                                <td className="px-4 py-4">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={(event) => {
                                                event.stopPropagation()
                                                onEdit(customer)
                                            }}
                                            className="inline-flex h-9 items-center rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-sm text-alquimia-black transition hover:bg-alquimia-soft"
                                        >
                                            <Edit className="h-4 w-4 lg:mr-2" />
                                            <span className="hidden lg:inline">
                                                Editar
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={(event) => {
                                                event.stopPropagation()
                                                onDelete(customer.id)
                                            }}
                                            className="inline-flex h-9 items-center rounded-xl border border-alquimia-danger/40 bg-alquimia-white px-3 text-sm text-alquimia-danger transition hover:bg-alquimia-danger/10"
                                        >
                                            <Trash2 className="h-4 w-4 lg:mr-2" />
                                            <span className="hidden lg:inline">
                                                Eliminar
                                            </span>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}