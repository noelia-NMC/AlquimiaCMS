import { ArrowDownLeft, ArrowUpRight, RefreshCw } from "lucide-react"
import type { LoyaltyMovement } from "../types/loyalty.types"

interface LoyaltyActivityPanelProps {
    movements: LoyaltyMovement[]
}

const movementLabel = {
    earned: "Puntos obtenidos",
    redeemed: "Recompensa canjeada",
    adjustment: "Ajuste de puntos",
}

export function LoyaltyActivityPanel({
    movements,
}: LoyaltyActivityPanelProps) {
    return (
        <section className="rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <header className="border-b border-alquimia-border p-5">
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-alquimia-black">
                    Actividad
                </p>

                <h2 className="text-xl font-semibold text-alquimia-black">
                    Movimientos recientes
                </h2>

                <p className="mt-2 text-sm text-alquimia-gray">
                    Últimos movimientos registrados en el programa.
                </p>
            </header>

            <div className="divide-y divide-alquimia-border">
                {movements.map((movement) => {
                    const isPositive = movement.points > 0

                    const Icon =
                        movement.type === "earned"
                            ? ArrowUpRight
                            : movement.type === "redeemed"
                              ? ArrowDownLeft
                              : RefreshCw

                    return (
                        <article
                            key={movement.id}
                            className="flex items-start gap-4 p-5"
                        >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                                <Icon className="h-4 w-4" />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-alquimia-black">
                                            {movementLabel[movement.type]}
                                        </p>

                                        <p className="mt-1 text-sm text-alquimia-gray">
                                            {movement.description}
                                        </p>
                                    </div>

                                    <span
                                        className={`text-sm font-medium ${
                                            isPositive
                                                ? "text-emerald-700"
                                                : "text-alquimia-danger"
                                        }`}
                                    >
                                        {isPositive ? "+" : ""}
                                        {movement.points.toLocaleString("es-BO")} puntos
                                    </span>
                                </div>

                                <p className="mt-2 text-xs text-alquimia-gray">
                                    {movement.date}
                                </p>
                            </div>
                        </article>
                    )
                })}
            </div>
        </section>
    )
}