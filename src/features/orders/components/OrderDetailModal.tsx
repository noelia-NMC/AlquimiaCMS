import {
    Banknote,
    CalendarDays,
    CreditCard,
    Mail,
    MapPin,
    Phone,
    User,
    X,
} from "lucide-react"
import { useEffect } from "react"
import type {
    OrderPaymentMethod,
    OrderPaymentStatus,
    OrderRecord,
    OrderSource,
    OrderStatusHistoryRecord,
    OrderStatus,
} from "../types/order.types"

interface OrderDetailModalProps {
    isOpen: boolean
    order: OrderRecord | null
    history: OrderStatusHistoryRecord[]
    isLoading: boolean
    error: string
    onRetry?: () => void
    onEditPayment?: (order: OrderRecord) => void
    onClose: () => void
}

const statusLabel: Record<OrderStatus, string> = {
    RECEIVED: "Nuevo",
    ACCEPTED: "Aceptado",
    IN_PREPARATION: "En preparación",
    READY_FOR_PICKUP: "Listo",
    COMPLETED: "Entregado",
    CANCELLED: "Cancelado",
}

const statusClassName: Record<OrderStatus, string> = {
    RECEIVED: "bg-fuchsia-100 text-fuchsia-700",
    ACCEPTED: "bg-amber-100 text-amber-700",
    IN_PREPARATION: "bg-blue-100 text-blue-700",
    READY_FOR_PICKUP:
        "bg-emerald-100 text-emerald-700",
    COMPLETED: "bg-zinc-100 text-zinc-700",
    CANCELLED: "bg-red-100 text-red-700",
}

const paymentLabel: Record<OrderPaymentMethod, string> = {
    QR_TRANSFER: "Pago con QR",
    CARD: "Pago con tarjeta",
    CASH_ON_PICKUP: "Efectivo al recoger",
    OTHER_PROVIDER: "Otro proveedor",
}

const paymentStatusLabel: Record<
    OrderPaymentStatus,
    string
> = {
    PENDING: "Pendiente",
    PAID: "Pagado",
    FAILED: "Fallido",
    CANCELLED: "Cancelado",
    REFUNDED: "Reembolsado",
}

const paymentStatusClassName: Record<
    OrderPaymentStatus,
    string
> = {
    PENDING: "bg-amber-100 text-amber-700",
    PAID: "bg-emerald-100 text-emerald-700",
    FAILED: "bg-red-100 text-red-700",
    CANCELLED: "bg-zinc-100 text-zinc-700",
    REFUNDED: "bg-blue-100 text-blue-700",
}

const sourceLabel: Record<OrderSource, string> = {
    APP: "Aplicación",
    WEB: "Sitio web",
    CMS: "CMS",
}

function getInitials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase()
}

function formatDateTime(value?: string | null) {
    if (!value) {
        return "Sin fecha registrada"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date)
}

function formatAmount(
    value: number,
    currencyCode = "BOB",
) {
    const formattedValue = value.toLocaleString("es-BO", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })

    if (currencyCode === "BOB") {
        return `Bs. ${formattedValue}`
    }

    return `${currencyCode} ${formattedValue}`
}

function isCashPayment(
    paymentMethod: OrderPaymentMethod,
) {
    return (
        paymentMethod === "QR_TRANSFER" ||
        paymentMethod === "CASH_ON_PICKUP"
    )
}

export function OrderDetailModal({
    isOpen,
    order,
    history,
    isLoading,
    error,
    onRetry,
    onEditPayment,
    onClose,
}: OrderDetailModalProps) {
    useEffect(() => {
        if (!isOpen) return

        const previousOverflow =
            document.body.style.overflow

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
            }
        }

        document.body.style.overflow = "hidden"
        document.addEventListener(
            "keydown",
            handleKeyDown,
        )

        return () => {
            document.body.style.overflow =
                previousOverflow

            document.removeEventListener(
                "keydown",
                handleKeyDown,
            )
        }
    }, [isOpen, onClose])

    if (!isOpen) return null

    const totalItems =
        order?.items?.reduce(
            (total, item) => total + item.quantity,
            0,
        ) ?? 0

    const itemNotes =
        order?.items?.filter((item) =>
            Boolean(item.specialNotes?.trim()),
        ) ?? []

    const hasObservations = Boolean(
        order?.customerNotes?.trim() ||
            itemNotes.length,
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
                                {order?.orderNumber ||
                                    "Pedido"}
                            </h2>

                            {order ? (
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${statusClassName[order.status]}`}
                                >
                                    {
                                        statusLabel[
                                            order.status
                                        ]
                                    }
                                </span>
                            ) : null}
                        </div>

                        {order ? (
                            <p className="mt-2 text-sm text-alquimia-gray">
                                {order.fulfillmentType ===
                                "DELIVERY"
                                    ? "Entrega"
                                    : "Recoger"}{" "}
                                ·{" "}
                                {formatDateTime(
                                    order.pickupRequestedAt,
                                )}
                            </p>
                        ) : null}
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
                    {isLoading ? (
                        <div className="space-y-4">
                            <div className="h-24 animate-pulse rounded-xl bg-alquimia-soft" />
                            <div className="h-48 animate-pulse rounded-xl bg-alquimia-soft" />
                            <div className="h-20 animate-pulse rounded-xl bg-alquimia-soft" />
                        </div>
                    ) : error || !order ? (
                        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-alquimia-border px-6 text-center">
                            <p className="text-sm text-alquimia-danger">
                                {error ||
                                    "No se encontró el pedido."}
                            </p>

                            {onRetry ? (
                                <button
                                    type="button"
                                    onClick={onRetry}
                                    className="mt-4 h-10 rounded-xl bg-alquimia-black px-4 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                                >
                                    Reintentar
                                </button>
                            ) : null}
                        </div>
                    ) : (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <article className="flex items-center gap-4 rounded-xl border border-alquimia-border p-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-alquimia-black text-sm font-medium text-alquimia-white">
                                        {getInitials(
                                            order.customerName,
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-xs text-alquimia-gray">
                                            Cliente
                                        </p>

                                        <p className="mt-1 truncate text-sm font-medium text-alquimia-black">
                                            {
                                                order.customerName
                                            }
                                        </p>

                                        <div className="mt-2 space-y-1">
                                            <p className="flex items-center gap-2 truncate text-xs text-alquimia-gray">
                                                <Mail className="h-3.5 w-3.5 shrink-0" />
                                                {
                                                    order.customerEmail
                                                }
                                            </p>

                                            {order.customerPhone ? (
                                                <p className="flex items-center gap-2 text-xs text-alquimia-gray">
                                                    <Phone className="h-3.5 w-3.5 shrink-0" />
                                                    {
                                                        order.customerPhone
                                                    }
                                                </p>
                                            ) : null}
                                        </div>
                                    </div>
                                </article>

                                <article className="grid grid-cols-2 gap-3 rounded-xl border border-alquimia-border p-4">
                                    <div>
                                        <div className="flex items-center gap-2 text-alquimia-gray">
                                            <CalendarDays className="h-4 w-4" />

                                            <span className="text-xs">
                                                Fecha
                                            </span>
                                        </div>

                                        <p className="mt-2 text-sm text-alquimia-black">
                                            {formatDateTime(
                                                order.orderedAt,
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <div className="flex items-center gap-2 text-alquimia-gray">
                                            {isCashPayment(
                                                order.paymentMethod,
                                            ) ? (
                                                <Banknote className="h-4 w-4" />
                                            ) : (
                                                <CreditCard className="h-4 w-4" />
                                            )}

                                            <span className="text-xs">
                                                Pago
                                            </span>
                                        </div>

                                        <p className="mt-2 text-sm text-alquimia-black">
                                            {
                                                paymentLabel[
                                                    order
                                                        .paymentMethod
                                                ]
                                            }
                                        </p>
                                    </div>
                                </article>
                            </div>

                            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                <article className="rounded-xl bg-alquimia-soft p-3">
                                    <p className="text-xs text-alquimia-gray">
                                        Origen
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-alquimia-black">
                                        {
                                            sourceLabel[
                                                order
                                                    .orderSource
                                            ]
                                        }
                                    </p>
                                </article>

                                <article className="rounded-xl bg-alquimia-soft p-3">
                                    <p className="text-xs text-alquimia-gray">
                                        Modalidad
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-alquimia-black">
                                        {order.fulfillmentType ===
                                        "DELIVERY"
                                            ? "Entrega"
                                            : "Recojo"}
                                    </p>
                                </article>

                                <article className="rounded-xl bg-alquimia-soft p-3">
                                    <p className="text-xs text-alquimia-gray">
                                        Estado de pago
                                    </p>

                                    <span
                                        className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${paymentStatusClassName[order.paymentStatus]}`}
                                    >
                                        {
                                            paymentStatusLabel[
                                                order
                                                    .paymentStatus
                                            ]
                                        }
                                    </span>
                                </article>

                                <article className="rounded-xl bg-alquimia-soft p-3">
                                    <p className="text-xs text-alquimia-gray">
                                        Puntos por ganar
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-alquimia-black">
                                        {order.pointsToEarn.toLocaleString(
                                            "es-BO",
                                        )}{" "}
                                        pts
                                    </p>
                                </article>
                            </div>

                            {order.pickupLocationName ||
                            order.pickupLocationAddress ||
                            order.estimatedReadyAt ? (
                                <section className="mt-4 rounded-xl border border-alquimia-border p-4">
                                    <div className="flex items-start gap-3">
                                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-alquimia-gray" />

                                        <div>
                                            <p className="text-sm font-medium text-alquimia-black">
                                                {order.fulfillmentType ===
                                                "DELIVERY"
                                                    ? "Información de entrega"
                                                    : "Información de recojo"}
                                            </p>

                                            {order.pickupLocationName ? (
                                                <p className="mt-1 text-sm text-alquimia-gray">
                                                    {
                                                        order.pickupLocationName
                                                    }
                                                </p>
                                            ) : null}

                                            {order.pickupLocationAddress ? (
                                                <p className="mt-1 text-xs text-alquimia-gray">
                                                    {
                                                        order.pickupLocationAddress
                                                    }
                                                </p>
                                            ) : null}

                                            {order.estimatedReadyAt ? (
                                                <p className="mt-2 text-xs text-alquimia-gray">
                                                    Hora estimada:{" "}
                                                    {formatDateTime(
                                                        order.estimatedReadyAt,
                                                    )}
                                                </p>
                                            ) : null}
                                        </div>
                                    </div>
                                </section>
                            ) : null}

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
                                    {(order.items ?? []).map(
                                        (item) => (
                                            <div
                                                key={item.id}
                                                className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_auto]"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-alquimia-black">
                                                        {
                                                            item.productName
                                                        }
                                                    </p>

                                                    {item.variantName ? (
                                                        <p className="mt-1 text-xs text-alquimia-gray">
                                                            {
                                                                item.variantName
                                                            }
                                                        </p>
                                                    ) : null}

                                                    {item.selectedOptions
                                                        .length ? (
                                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                                            {item.selectedOptions.map(
                                                                (
                                                                    option,
                                                                ) => (
                                                                    <span
                                                                        key={
                                                                            option.id
                                                                        }
                                                                        className="rounded-full bg-alquimia-soft px-2.5 py-1 text-[11px] text-alquimia-gray"
                                                                    >
                                                                        {
                                                                            option.label
                                                                        }
                                                                        :{" "}
                                                                        {
                                                                            option.valueLabel
                                                                        }
                                                                    </span>
                                                                ),
                                                            )}
                                                        </div>
                                                    ) : null}
                                                </div>

                                                <div className="text-left sm:text-right">
                                                    <p className="text-xs text-alquimia-gray">
                                                        {
                                                            item.quantity
                                                        }{" "}
                                                        ×{" "}
                                                        {formatAmount(
                                                            item.unitPrice +
                                                                item.optionsTotal,
                                                            item.currencyCode,
                                                        )}
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-alquimia-black">
                                                        {formatAmount(
                                                            item.lineSubtotal,
                                                            item.currencyCode,
                                                        )}
                                                    </p>

                                                    {item.totalRewardPoints >
                                                    0 ? (
                                                        <p className="mt-1 text-[11px] text-alquimia-success">
                                                            +
                                                            {
                                                                item.totalRewardPoints
                                                            }{" "}
                                                            pts
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>

                                <div className="border-t border-alquimia-border bg-alquimia-soft px-4 py-4">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-alquimia-gray">
                                            Subtotal
                                        </span>

                                        <span className="text-alquimia-black">
                                            {formatAmount(
                                                order.subtotal,
                                                order.currencyCode,
                                            )}
                                        </span>
                                    </div>

                                    {order.discountTotal >
                                    0 ? (
                                        <div className="mt-2 flex items-center justify-between text-sm">
                                            <span className="text-alquimia-gray">
                                                Descuentos
                                            </span>

                                            <span className="text-alquimia-success">
                                                -{" "}
                                                {formatAmount(
                                                    order.discountTotal,
                                                    order.currencyCode,
                                                )}
                                            </span>
                                        </div>
                                    ) : null}

                                    {order.pointsRedeemed >
                                    0 ? (
                                        <div className="mt-2 flex items-center justify-between text-sm">
                                            <span className="text-alquimia-gray">
                                                {
                                                    order.pointsRedeemed
                                                }{" "}
                                                puntos utilizados
                                            </span>

                                            <span className="text-alquimia-success">
                                                -{" "}
                                                {formatAmount(
                                                    order.pointsRedemptionAmount,
                                                    order.currencyCode,
                                                )}
                                            </span>
                                        </div>
                                    ) : null}

                                    <div className="mt-3 flex items-center justify-between border-t border-alquimia-border pt-3">
                                        <span className="text-sm font-medium text-alquimia-black">
                                            Total
                                        </span>

                                        <span className="text-lg font-semibold text-alquimia-black">
                                            {formatAmount(
                                                order.total,
                                                order.currencyCode,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </section>

                            {hasObservations ? (
                                <section className="mt-5 rounded-xl bg-[#FBE4F5] p-4">
                                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A02B86]">
                                        Observaciones
                                    </p>

                                    {order.customerNotes ? (
                                        <div className="mt-3">
                                            <p className="text-xs font-medium text-[#A02B86]">
                                                Nota del cliente
                                            </p>

                                            <p className="mt-1 text-sm leading-6 text-alquimia-black">
                                                {
                                                    order.customerNotes
                                                }
                                            </p>
                                        </div>
                                    ) : null}

                                    {itemNotes.map(
                                        (item) => (
                                            <div
                                                key={item.id}
                                                className="mt-3 border-t border-[#A02B86]/15 pt-3"
                                            >
                                                <p className="text-xs font-medium text-[#A02B86]">
                                                    {
                                                        item.productName
                                                    }
                                                </p>

                                                <p className="mt-1 text-sm leading-6 text-alquimia-black">
                                                    {
                                                        item.specialNotes
                                                    }
                                                </p>
                                            </div>
                                        ),
                                    )}
                                </section>
                            ) : null}

                            {history.length > 0 ? (
                                <section className="mt-5 rounded-xl border border-alquimia-border bg-alquimia-soft/40 p-4">
                                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-alquimia-gray">
                                        Historial del pedido
                                    </p>

                                    <div className="mt-4 space-y-4">
                                        {[...history]
                                            .sort(
                                                (first, second) =>
                                                    new Date(first.changedAt).getTime() -
                                                    new Date(second.changedAt).getTime(),
                                            )
                                            .map((entry) => (
                                                <div
                                                    key={entry.id}
                                                    className="relative border-l-2 border-alquimia-gold pl-4"
                                                >
                                                    <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-alquimia-gold" />
                                                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                                                        <p className="text-sm font-medium text-alquimia-black">
                                                            {entry.newStatusLabel ||
                                                                entry.newStatus ||
                                                                "Actualización del pedido"}
                                                        </p>
                                                        <span className="text-xs text-alquimia-gray">
                                                            {formatDateTime(entry.changedAt)}
                                                        </span>
                                                    </div>
                                                    {entry.notes || entry.reason ? (
                                                        <p className="mt-1 text-xs leading-5 text-alquimia-gray">
                                                            {entry.notes || entry.reason}
                                                        </p>
                                                    ) : null}
                                                </div>
                                            ))}
                                    </div>
                                </section>
                            ) : null}

                            {order.cancellationReason ? (
                                <section className="mt-5 rounded-xl bg-red-50 p-4">
                                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-alquimia-danger">
                                        Motivo de cancelación
                                    </p>

                                    <p className="mt-2 text-sm leading-6 text-alquimia-black">
                                        {
                                            order.cancellationReason
                                        }
                                    </p>
                                </section>
                            ) : null}
                        </>
                    )}
                </div>

                <footer className="flex flex-col-reverse gap-3 border-t border-alquimia-border p-5 sm:flex-row sm:justify-end">
                    {order && onEditPayment ? (
                        <button
                            type="button"
                            onClick={() => onEditPayment(order)}
                            className="h-11 rounded-xl border border-alquimia-border px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                        >
                            Actualizar pago
                        </button>
                    ) : null}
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
