import { Coins, ShoppingBag, Users } from "lucide-react"
import type { CustomerSummary } from "../types/customer.types"

interface CustomerStatsProps {
    customers: CustomerSummary[]
    totalCustomers: number
}

function safeNumber(value: number) {
    return Number.isFinite(value) ? value : 0
}

export function CustomerStats({
    customers,
    totalCustomers,
}: CustomerStatsProps) {
    const activeCustomers = customers.filter(
        (customer) => customer.isActive,
    ).length

    const availablePoints = customers.reduce(
        (total, customer) =>
            total + safeNumber(customer.availablePoints),
        0,
    )

    const stats = [
        {
            label: "Clientes encontrados",
            value: totalCustomers.toLocaleString("es-BO"),
            description: "Según los filtros aplicados",
            icon: Users,
        },
        {
            label: "Activos en esta página",
            value: activeCustomers.toLocaleString("es-BO"),
            description: "Cuentas actualmente habilitadas",
            icon: ShoppingBag,
        },
        {
            label: "Puntos disponibles",
            value: availablePoints.toLocaleString("es-BO"),
            description: "De los clientes visibles",
            icon: Coins,
        },
    ]

    return (
        <section className="grid gap-4 md:grid-cols-3">
            {stats.map((stat) => {
                const Icon = stat.icon

                return (
                    <article
                        key={stat.label}
                        className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-sm text-alquimia-gray">
                                    {stat.label}
                                </p>

                                <h2 className="mt-2 text-3xl font-semibold text-alquimia-black">
                                    {stat.value}
                                </h2>

                                <p className="mt-2 text-xs text-alquimia-gray">
                                    {stat.description}
                                </p>
                            </div>

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-alquimia-black text-alquimia-white">
                                <Icon className="h-5 w-5" />
                            </div>
                        </div>
                    </article>
                )
            })}
        </section>
    )
}
