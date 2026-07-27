import { Eye, ShieldCheck, ShieldX } from "lucide-react"
import type { CustomerSummary } from "../types/customer.types"

interface CustomersTableViewProps {
    customers: CustomerSummary[]
    isLoading: boolean
    onView: (customer: CustomerSummary) => void
}

const tierLabel: Record<string, string> = {
    BRONZE: "Bronce",
    SILVER: "Plata",
    GOLD: "Oro",
    PLATINUM: "Platino",
}

function getTierName(customer: CustomerSummary) {
    return (
        customer.tierName ||
        tierLabel[customer.tierCode] ||
        customer.tierCode ||
        "Sin nivel"
    )
}

function formatNumber(value: number) {
    return Number.isFinite(value)
        ? value.toLocaleString("es-BO")
        : "0"
}

function formatDate(value: string | null) {
    if (!value) {
        return "Sin pedidos"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return "Sin información"
    }

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date)
}

function CustomerStatus({ customer }: { customer: CustomerSummary }) {
    if (!customer.isActive) {
        return (
            <span className="inline-flex items-center rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                <ShieldX className="mr-1.5 h-3.5 w-3.5" />
                Inactivo
            </span>
        )
    }

    return (
        <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
            <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
            Activo
        </span>
    )
}

export function CustomersTableView({
    customers,
    isLoading,
    onView,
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
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-center shadow-sm">
                <p className="font-medium text-alquimia-black">
                    No se encontraron clientes
                </p>

                <p className="mt-2 text-sm text-alquimia-gray">
                    Prueba con otro nombre o cambia los filtros.
                </p>
            </div>
        )
    }

    return (
        <>
            <div className="grid gap-4 lg:hidden">
                {customers.map((customer) => (
                    <article
                        key={customer.customerProfileId}
                        className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <h3 className="truncate font-semibold text-alquimia-black">
                                    {customer.fullName ||
                                        "Cliente sin nombre"}
                                </h3>

                                <p className="mt-1 truncate text-sm text-alquimia-gray">
                                    {customer.email || "Sin correo"}
                                </p>
                            </div>

                            <CustomerStatus customer={customer} />
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                            <div className="rounded-xl bg-alquimia-soft p-3">
                                <p className="text-xs text-alquimia-gray">
                                    Nivel
                                </p>
                                <p className="mt-1 font-medium text-alquimia-black">
                                    {getTierName(customer)}
                                </p>
                            </div>

                            <div className="rounded-xl bg-alquimia-soft p-3">
                                <p className="text-xs text-alquimia-gray">
                                    Puntos
                                </p>
                                <p className="mt-1 font-medium text-alquimia-black">
                                    {formatNumber(
                                        customer.availablePoints,
                                    )}
                                </p>
                            </div>

                            <div className="rounded-xl bg-alquimia-soft p-3">
                                <p className="text-xs text-alquimia-gray">
                                    Pedidos
                                </p>
                                <p className="mt-1 font-medium text-alquimia-black">
                                    {formatNumber(customer.totalOrders)}
                                </p>
                            </div>

                            <div className="rounded-xl bg-alquimia-soft p-3">
                                <p className="text-xs text-alquimia-gray">
                                    Último pedido
                                </p>
                                <p className="mt-1 text-xs font-medium text-alquimia-black">
                                    {formatDate(customer.lastOrderAt)}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => onView(customer)}
                            className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl bg-alquimia-black px-4 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                        >
                            <Eye className="mr-2 h-4 w-4" />
                            Ver cliente
                        </button>
                    </article>
                ))}
            </div>

            <div className="hidden overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm lg:block">
                <table className="w-full table-fixed">
                    <thead>
                        <tr className="border-b border-alquimia-border bg-[#dedede] text-left text-xs uppercase tracking-[0.14em] text-alquimia-black">
                            <th className="w-[30%] px-5 py-4 font-semibold">
                                Cliente
                            </th>
                            <th className="w-[13%] px-4 py-4 font-semibold">
                                Nivel
                            </th>
                            <th className="w-[12%] px-4 py-4 font-semibold">
                                Puntos
                            </th>
                            <th className="w-[12%] px-4 py-4 font-semibold">
                                Pedidos
                            </th>
                            <th className="w-[16%] px-4 py-4 font-semibold">
                                Estado
                            </th>
                            <th className="w-[17%] px-5 py-4 text-right font-semibold">
                                Acción
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {customers.map((customer) => (
                            <tr
                                key={customer.customerProfileId}
                                className="border-b border-alquimia-border odd:bg-alquimia-white even:bg-[#f7f5f1] last:border-b-0 hover:bg-[#f1eee8]"
                            >
                                <td className="px-5 py-4">
                                    <p className="truncate font-medium text-alquimia-black">
                                        {customer.fullName ||
                                            "Cliente sin nombre"}
                                    </p>
                                    <p className="mt-1 truncate text-sm text-alquimia-gray">
                                        {customer.email || "Sin correo"}
                                    </p>
                                    <p className="mt-1 truncate text-xs text-alquimia-gray">
                                        {customer.phone || "Sin teléfono"}
                                    </p>
                                </td>

                                <td className="px-4 py-4 text-sm font-medium text-alquimia-black">
                                    {getTierName(customer)}
                                </td>

                                <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                    {formatNumber(
                                        customer.availablePoints,
                                    )}
                                </td>

                                <td className="px-4 py-4 text-sm font-medium text-alquimia-black">
                                    {formatNumber(customer.totalOrders)}
                                </td>

                                <td className="px-4 py-4">
                                    <CustomerStatus customer={customer} />
                                    <p className="mt-2 text-xs text-alquimia-gray">
                                        {customer.isVerified
                                            ? "Cuenta verificada"
                                            : "Sin verificar"}
                                    </p>
                                </td>

                                <td className="px-5 py-4 text-right">
                                    <button
                                        type="button"
                                        onClick={() => onView(customer)}
                                        className="inline-flex h-9 items-center justify-center rounded-lg bg-alquimia-black px-3 text-xs font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                                    >
                                        <Eye className="mr-2 h-4 w-4" />
                                        Ver detalle
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}
