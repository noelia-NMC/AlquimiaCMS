import type { AppCustomer } from "../types/customer.types"

interface CustomerActivityPanelProps {
    customer: AppCustomer | null
}

export function CustomerActivityPanel({ customer }: CustomerActivityPanelProps) {
    const activities = customer
        ? [
              `Realizó su último pedido ${customer.lastOrder}.`,
              `Acumula ${customer.ordersCount} pedidos dentro de la app.`,
              `Tiene un consumo total de ${customer.totalSpent.toLocaleString(
                  "es-BO",
              )} Bs.`,
          ]
        : []

    return (
        <section className="rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="border-b border-alquimia-border p-5">
                <p className="mb-2 text-xs uppercase tracking-[0.35em] text-alquimia-black">
                    Actividad
                </p>

                <h2 className="text-xl font-semibold text-alquimia-black">
                    Movimientos recientes
                </h2>
            </div>

            {customer ? (
                <div className="space-y-4 p-5">
                    {activities.map((activity) => (
                        <div
                            key={activity}
                            className="rounded-xl border border-alquimia-border p-4"
                        >
                            <p className="text-sm leading-6 text-alquimia-gray">
                                {activity}
                            </p>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="p-5 text-sm text-alquimia-gray">
                    La actividad aparecerá cuando selecciones un cliente.
                </div>
            )}
        </section>
    )
}