import {
    Banknote,
    CalendarDays,
    CreditCard,
    User,
    X,
} from "lucide-react"
import { useEffect } from "react"
import type {
    OrderPaymentMethod,
    OrderRecord,
    OrderStatus,
} from "../types/order.types"

interface OrderDetailModalProps {
    isOpen: boolean
    order: OrderRecord | null
    onClose: () => void
}

const statusLabel: Record<OrderStatus, string> = {
    new: "Nuevo",
    accepted: "Aceptado",
    preparing: "En preparación",
    ready: "Listo",
    delivered: "Entregado",
    denied: "Denegado",
}

const statusClassName: Record<OrderStatus, string> = {
    new: "bg-fuchsia-100 text-fuchsia-700",
    accepted: "bg-amber-100 text-amber-700",
    preparing: "bg-blue-100 text-blue-700",
    ready: "bg-emerald-100 text-emerald-700",
    delivered: "bg-zinc-100 text-zinc-700",
    denied: "bg-red-100 text-red-700",
}

const paymentLabel: Record<OrderPaymentMethod, string> = {
    qr: "Pago con QR",
    stripe: "Pago con Stripe",
}

function getInitials(name: string) {
    return name
        .split(" ")
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase()
}

export function OrderDetailModal({
    isOpen,
    order,
    onClose,
}: OrderDetailModalProps) {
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

    if (!isOpen || !order) return null

    const totalItems = order.items.reduce(
        (total, item) => total + item.quantity,
        0,
    )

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
                            Detalle del pedido
                        </p>

                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="text-2xl font-semibold text-alquimia-black">
                                {order.id}
                            </h2>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${statusClassName[order.status]}`}
                            >
                                {statusLabel[order.status]}
                            </span>
                        </div>

                        <p className="mt-2 text-sm text-alquimia-gray">
                            Recoger · {order.pickupTime}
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

                <div className="overflow-y-auto p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <article className="flex items-center gap-4 rounded-xl border border-alquimia-border p-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-alquimia-black text-sm font-medium text-alquimia-white">
                                {getInitials(order.customerName)}
                            </div>

                            <div className="min-w-0">
                                <p className="text-xs text-alquimia-gray">
                                    Cliente
                                </p>

                                <p className="mt-1 truncate text-sm font-medium text-alquimia-black">
                                    {order.customerName}
                                </p>

                                <p className="mt-1 text-xs text-alquimia-gray">
                                    {order.customerCode}
                                </p>
                            </div>
                        </article>

                        <article className="grid grid-cols-2 gap-3 rounded-xl border border-alquimia-border p-4">
                            <div>
                                <div className="flex items-center gap-2 text-alquimia-gray">
                                    <CalendarDays className="h-4 w-4" />
                                    <span className="text-xs">Fecha</span>
                                </div>

                                <p className="mt-2 text-sm text-alquimia-black">
                                    {order.createdAt}
                                </p>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 text-alquimia-gray">
                                    {order.paymentMethod === "qr" ? (
                                        <Banknote className="h-4 w-4" />
                                    ) : (
                                        <CreditCard className="h-4 w-4" />
                                    )}

                                    <span className="text-xs">Pago</span>
                                </div>

                                <p className="mt-2 text-sm text-alquimia-black">
                                    {paymentLabel[order.paymentMethod]}
                                </p>
                            </div>
                        </article>
                    </div>

                    <section className="mt-6 overflow-hidden rounded-xl border border-alquimia-border">
                        <header className="flex items-center justify-between gap-4 border-b border-alquimia-border p-4">
                            <div>
                                <h3 className="font-medium text-alquimia-black">
                                    Productos
                                </h3>

                                <p className="mt-1 text-xs text-alquimia-gray">
                                    {totalItems}{" "}
                                    {totalItems === 1
                                        ? "producto"
                                        : "productos"}
                                </p>
                            </div>

                            <User className="h-5 w-5 text-alquimia-gray" />
                        </header>

                        <div className="divide-y divide-alquimia-border">
                            {order.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-4 px-4 py-3"
                                >
                                    <span className="text-sm text-alquimia-black">
                                        {item.name}
                                    </span>

                                    <span className="text-sm font-medium text-alquimia-black">
                                        {item.quantity}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center justify-between border-t border-alquimia-border bg-alquimia-soft px-4 py-3">
                            <span className="text-sm font-medium text-alquimia-black">
                                Total
                            </span>

                            <span className="text-lg font-semibold text-alquimia-black">
                                Bs. {order.total.toLocaleString("es-BO")}
                            </span>
                        </div>
                    </section>

                    {order.note ? (
                        <section className="mt-5 rounded-xl bg-[#FBE4F5] p-4">
                            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A02B86]">
                                Nota del cliente
                            </p>

                            <p className="mt-2 text-sm leading-6 text-alquimia-black">
                                {order.note}
                            </p>
                        </section>
                    ) : null}

                    {order.denialReason ? (
                        <section className="mt-5 rounded-xl bg-red-50 p-4">
                            <p className="text-xs font-medium uppercase tracking-[0.16em] text-alquimia-danger">
                                Motivo del rechazo
                            </p>

                            <p className="mt-2 text-sm leading-6 text-alquimia-black">
                                {order.denialReason}
                            </p>
                        </section>
                    ) : null}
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