import {
    ArrowDownLeft,
    ArrowUpRight,
    Mail,
    Phone,
    RefreshCw,
    X,
} from "lucide-react"
import { useEffect } from "react"
import type {
    LoyaltyMember,
    LoyaltyMovement,
} from "../types/loyalty.types"

interface LoyaltyMemberModalProps {
    isOpen: boolean
    member: LoyaltyMember | null
    movements: LoyaltyMovement[]
    onClose: () => void
}

const levelClassName = {
    Bronze: "bg-orange-100 text-orange-700",
    Silver: "bg-zinc-100 text-zinc-700",
    Gold: "bg-yellow-100 text-yellow-700",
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

const movementLabel = {
    earned: "Puntos obtenidos",
    redeemed: "Recompensa canjeada",
    adjustment: "Ajuste de puntos",
}

export function LoyaltyMemberModal({
    isOpen,
    member,
    movements,
    onClose,
}: LoyaltyMemberModalProps) {
    useEffect(() => {
        if (!isOpen) return

        const previousOverflow = document.body.style.overflow

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
            }
        }

        document.body.style.overflow = "hidden"
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [isOpen, onClose])

    if (!isOpen || !member) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/40 px-4 py-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <section className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-alquimia-white shadow-xl">
                <header className="flex items-start justify-between gap-4 border-b border-alquimia-border p-6">
                    <div>
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-alquimia-black">
                            Cliente Loyalty
                        </p>

                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="text-2xl font-semibold text-alquimia-black">
                                {member.customerName}
                            </h2>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${statusClassName[member.status]}`}
                            >
                                {statusLabel[member.status]}
                            </span>
                        </div>

                        <p className="mt-2 text-sm text-alquimia-gray">
                            Miembro desde {member.joinedAt}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="rounded-xl p-2 text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="overflow-y-auto">
                    <div className="space-y-6 p-6">
                        <section className="grid gap-3 sm:grid-cols-2">
                            <div className="flex items-center gap-3 rounded-xl border border-alquimia-border p-4">
                                <Mail className="h-5 w-5 shrink-0 text-alquimia-gray" />

                                <div className="min-w-0">
                                    <p className="text-xs text-alquimia-gray">
                                        Correo electrónico
                                    </p>

                                    <p className="mt-1 truncate text-sm text-alquimia-black">
                                        {member.email}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 rounded-xl border border-alquimia-border p-4">
                                <Phone className="h-5 w-5 shrink-0 text-alquimia-gray" />

                                <div>
                                    <p className="text-xs text-alquimia-gray">
                                        Teléfono
                                    </p>

                                    <p className="mt-1 text-sm text-alquimia-black">
                                        {member.phone}
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <article className="rounded-xl bg-alquimia-soft p-4">
                                <p className="text-xs text-alquimia-gray">
                                    Nivel
                                </p>

                                <span
                                    className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium ${levelClassName[member.level]}`}
                                >
                                    {member.level}
                                </span>
                            </article>

                            <article className="rounded-xl bg-alquimia-soft p-4">
                                <p className="text-xs text-alquimia-gray">
                                    Puntos disponibles
                                </p>

                                <p className="mt-3 text-xl font-semibold text-alquimia-black">
                                    {member.points.toLocaleString("es-BO")}
                                </p>
                            </article>

                            <article className="rounded-xl bg-alquimia-soft p-4">
                                <p className="text-xs text-alquimia-gray">
                                    Puntos obtenidos
                                </p>

                                <p className="mt-3 text-xl font-semibold text-alquimia-black">
                                    {member.totalEarnedPoints.toLocaleString(
                                        "es-BO",
                                    )}
                                </p>
                            </article>

                            <article className="rounded-xl bg-alquimia-soft p-4">
                                <p className="text-xs text-alquimia-gray">
                                    Puntos utilizados
                                </p>

                                <p className="mt-3 text-xl font-semibold text-alquimia-black">
                                    {member.redeemedPoints.toLocaleString(
                                        "es-BO",
                                    )}
                                </p>
                            </article>
                        </section>

                        <section className="overflow-hidden rounded-xl border border-alquimia-border">
                            <header className="border-b border-alquimia-border p-5">
                                <h3 className="font-medium text-alquimia-black">
                                    Historial de puntos
                                </h3>

                                <p className="mt-1 text-sm text-alquimia-gray">
                                    Movimientos recientes de este cliente.
                                </p>
                            </header>

                            {movements.length ? (
                                <div className="divide-y divide-alquimia-border">
                                    {movements.map((movement) => {
                                        const isPositive =
                                            movement.points > 0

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
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-soft">
                                                    <Icon className="h-4 w-4 text-alquimia-black" />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                                        <div>
                                                            <p className="text-sm font-medium text-alquimia-black">
                                                                {
                                                                    movementLabel[
                                                                        movement
                                                                            .type
                                                                    ]
                                                                }
                                                            </p>

                                                            <p className="mt-1 text-sm text-alquimia-gray">
                                                                {
                                                                    movement.description
                                                                }
                                                            </p>
                                                        </div>

                                                        <span
                                                            className={`text-sm font-medium ${
                                                                isPositive
                                                                    ? "text-emerald-700"
                                                                    : "text-alquimia-danger"
                                                            }`}
                                                        >
                                                            {isPositive
                                                                ? "+"
                                                                : ""}
                                                            {movement.points.toLocaleString(
                                                                "es-BO",
                                                            )}{" "}
                                                            puntos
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
                            ) : (
                                <div className="p-8 text-center text-sm text-alquimia-gray">
                                    Este cliente todavía no tiene movimientos.
                                </div>
                            )}
                        </section>
                    </div>
                </div>

                <footer className="flex justify-end border-t border-alquimia-border p-5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-11 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                    >
                        Cerrar
                    </button>
                </footer>
            </section>
        </div>
    )
}