import { BadgeDollarSign, ShoppingBag, Users } from "lucide-react"
import type { AppCustomer } from "../types/customer.types"

interface CustomerStatsProps {
    customers: AppCustomer[]
}

export function CustomerStats({ customers }: CustomerStatsProps) {
    const activeCustomers = customers.filter(
        (customer) => customer.status === "active",
    ).length

    const totalOrders = customers.reduce(
        (total, customer) => total + customer.ordersCount,
        0,
    )

    const totalSpent = customers.reduce(
        (total, customer) => total + customer.totalSpent,
        0,
    )

    return (
        <section className="grid gap-4 lg:grid-cols-3">
            <article className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                <Users className="mb-4 h-5 w-5 text-alquimia-black" />
                <p className="text-sm text-alquimia-gray">Clientes activos</p>
                <h3 className="mt-2 text-3xl font-semibold text-alquimia-black">
                    {activeCustomers}
                </h3>
            </article>

            <article className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                <ShoppingBag className="mb-4 h-5 w-5 text-alquimia-black" />
                <p className="text-sm text-alquimia-gray">Pedidos acumulados</p>
                <h3 className="mt-2 text-3xl font-semibold text-alquimia-black">
                    {totalOrders}
                </h3>
            </article>

            <article className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                <BadgeDollarSign className="mb-4 h-5 w-5 text-alquimia-black" />
                <p className="text-sm text-alquimia-gray">Consumo total</p>
                <h3 className="mt-2 text-3xl font-semibold text-alquimia-black">
                    {totalSpent.toLocaleString("es-BO")} Bs
                </h3>
            </article>
        </section>
    )
}