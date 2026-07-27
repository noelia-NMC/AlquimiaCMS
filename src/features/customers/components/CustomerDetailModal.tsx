import {
    Calendar,
    CheckCircle2,
    Clock3,
    Coins,
    Mail,
    Phone,
    RefreshCw,
    ShoppingBag,
    X,
} from "lucide-react"
import { useEffect, useState } from "react"
import type {
    CustomerDetail,
    CustomerLoyaltyTransaction,
    CustomerSummary,
} from "../types/customer.types"

type DetailTab = "summary" | "orders" | "points"

interface CustomerDetailModalProps {
    isOpen: boolean
    customer: CustomerSummary | null
    detail: CustomerDetail | null
    transactions: CustomerLoyaltyTransaction[]
    isLoading: boolean
    errorMessage: string
    onClose: () => void
    onRetry: () => void
}

const orderStatusLabel: Record<string, string> = {
    RECEIVED: "Recibido",
    ACCEPTED: "Aceptado",
    PREPARING: "En preparación",
    READY: "Listo",
    COMPLETED: "Completado",
    CANCELLED: "Cancelado",
}

const paymentStatusLabel: Record<string, string> = {
    PENDING: "Pago pendiente",
    PAID: "Pagado",
    FAILED: "Pago fallido",
    REFUNDED: "Reembolsado",
}

const transactionTypeLabel: Record<string, string> = {
    EARNED: "Puntos ganados",
    REDEEMED: "Puntos usados",
    ADJUSTMENT: "Ajuste de puntos",
    EXPIRED: "Puntos vencidos",
    PURCHASE: "Compra presencial",
}

function getInitials(fullName: string) {
    const initials = fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join("")

    return initials || "CL"
}

function formatNumber(value: number | null | undefined) {
    return Number.isFinite(value)
        ? Number(value).toLocaleString("es-BO")
        : "0"
}

function formatMoney(
    value: number | null | undefined,
    currencyCode = "BOB",
) {
    const safeValue = Number.isFinite(value) ? Number(value) : 0

    try {
        return new Intl.NumberFormat("es-BO", {
            style: "currency",
            currency: currencyCode || "BOB",
            minimumFractionDigits: 2,
        }).format(safeValue)
    } catch {
        return `Bs. ${safeValue.toLocaleString("es-BO")}`
    }
}

function formatDate(
    value: string | null | undefined,
    includeTime = false,
) {
    if (!value) {
        return "Sin información"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return "Sin información"
    }

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        ...(includeTime
            ? {
                  hour: "2-digit" as const,
                  minute: "2-digit" as const,
              }
            : {}),
    }).format(date)
}

function onboardingLabel(status: string) {
    return status === "COMPLETED"
        ? "Registro completado"
        : "Falta completar el registro"
}

export function CustomerDetailModal({
    isOpen,
    customer,
    detail,
    transactions,
    isLoading,
    errorMessage,
    onClose,
    onRetry,
}: CustomerDetailModalProps) {
    const [activeTab, setActiveTab] =
        useState<DetailTab>("summary")

    useEffect(() => {
        if (!isOpen) {
            return
        }

        setActiveTab("summary")

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
            }
        }

        window.addEventListener("keydown", handleKeyDown)

        return () => {
            window.removeEventListener("keydown", handleKeyDown)
        }
    }, [customer?.customerProfileId, isOpen, onClose])

    if (!isOpen || !customer) {
        return null
    }

    const currentCustomer = detail ?? customer
    const recentOrders = detail?.recentOrders ?? []

    const tabs: Array<{ value: DetailTab; label: string }> = [
        { value: "summary", label: "Resumen" },
        { value: "orders", label: "Pedidos" },
        { value: "points", label: "Puntos" },
    ]

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/40 px-3 py-4 sm:px-5"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="customer-detail-title"
                className="flex max-h-[calc(100vh-32px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-alquimia-white shadow-xl"
            >
                <header className="shrink-0 border-b border-alquimia-border px-5 py-5 sm:px-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-alquimia-black font-semibold text-alquimia-white">
                                {getInitials(currentCustomer.fullName)}
                            </div>

                            <div className="min-w-0">
                                <p className="text-xs uppercase tracking-[0.25em] text-alquimia-gray">
                                    Cliente
                                </p>
                                <h2
                                    id="customer-detail-title"
                                    className="mt-1 truncate text-xl font-semibold text-alquimia-black sm:text-2xl"
                                >
                                    {currentCustomer.fullName}
                                </h2>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Cerrar"
                            className="rounded-xl p-2 text-alquimia-black transition hover:bg-alquimia-soft"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() => setActiveTab(tab.value)}
                                className={`h-10 shrink-0 rounded-xl px-4 text-sm font-medium transition ${
                                    activeTab === tab.value
                                        ? "bg-alquimia-black text-alquimia-white"
                                        : "border border-alquimia-border text-alquimia-black hover:bg-alquimia-soft"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </header>

                <div className="overflow-y-auto p-5 sm:p-6">
                    {isLoading ? (
                        <div className="flex min-h-52 items-center justify-center text-sm text-alquimia-gray">
                            <RefreshCw className="mr-3 h-5 w-5 animate-spin" />
                            Cargando información del cliente...
                        </div>
                    ) : null}

                    {!isLoading && errorMessage ? (
                        <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 p-5 text-sm text-alquimia-danger">
                            <p>{errorMessage}</p>
                            <button
                                type="button"
                                onClick={onRetry}
                                className="mt-4 inline-flex h-10 items-center rounded-xl bg-alquimia-black px-4 font-medium text-alquimia-white"
                            >
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Intentar otra vez
                            </button>
                        </div>
                    ) : null}

                    {!isLoading && !errorMessage && activeTab === "summary" ? (
                        <div className="space-y-6">
                            <div className="flex flex-wrap gap-2">
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                                        currentCustomer.isActive
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-red-100 text-red-700"
                                    }`}
                                >
                                    {currentCustomer.isActive
                                        ? "Cliente activo"
                                        : "Cliente inactivo"}
                                </span>
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                                        currentCustomer.isVerified
                                            ? "bg-sky-100 text-sky-700"
                                            : "bg-zinc-100 text-zinc-700"
                                    }`}
                                >
                                    {currentCustomer.isVerified
                                        ? "Cuenta verificada"
                                        : "Cuenta sin verificar"}
                                </span>
                                <span className="rounded-full bg-alquimia-soft px-3 py-1 text-xs font-medium text-alquimia-black">
                                    {onboardingLabel(
                                        currentCustomer.onboardingStatus,
                                    )}
                                </span>
                            </div>

                            <section>
                                <h3 className="font-semibold text-alquimia-black">
                                    Datos personales
                                </h3>
                                <div className="mt-4 grid gap-3 md:grid-cols-3">
                                    <article className="rounded-xl border border-alquimia-border p-4">
                                        <Mail className="h-5 w-5 text-alquimia-black" />
                                        <p className="mt-3 text-xs text-alquimia-gray">
                                            Correo
                                        </p>
                                        <p className="mt-1 break-all text-sm font-medium text-alquimia-black">
                                            {currentCustomer.email ||
                                                "Sin correo"}
                                        </p>
                                    </article>
                                    <article className="rounded-xl border border-alquimia-border p-4">
                                        <Phone className="h-5 w-5 text-alquimia-black" />
                                        <p className="mt-3 text-xs text-alquimia-gray">
                                            Teléfono
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-alquimia-black">
                                            {currentCustomer.phone ||
                                                "Sin teléfono"}
                                        </p>
                                    </article>
                                    <article className="rounded-xl border border-alquimia-border p-4">
                                        <Calendar className="h-5 w-5 text-alquimia-black" />
                                        <p className="mt-3 text-xs text-alquimia-gray">
                                            Registrado
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-alquimia-black">
                                            {formatDate(
                                                currentCustomer.createdAt,
                                            )}
                                        </p>
                                    </article>
                                </div>
                            </section>

                            <section>
                                <h3 className="font-semibold text-alquimia-black">
                                    Actividad
                                </h3>
                                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                    {[
                                        {
                                            label: "Pedidos",
                                            value: formatNumber(
                                                currentCustomer.totalOrders,
                                            ),
                                        },
                                        {
                                            label: "Activos",
                                            value: formatNumber(
                                                detail?.activeOrders,
                                            ),
                                        },
                                        {
                                            label: "Completados",
                                            value: formatNumber(
                                                detail?.completedOrders,
                                            ),
                                        },
                                        {
                                            label: "Total comprado",
                                            value: formatMoney(
                                                currentCustomer.completedOrdersTotal,
                                            ),
                                        },
                                    ].map((item) => (
                                        <article
                                            key={item.label}
                                            className="rounded-xl bg-alquimia-soft p-4"
                                        >
                                            <p className="text-xs text-alquimia-gray">
                                                {item.label}
                                            </p>
                                            <p className="mt-2 font-semibold text-alquimia-black">
                                                {item.value}
                                            </p>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        </div>
                    ) : null}

                    {!isLoading && !errorMessage && activeTab === "orders" ? (
                        <section>
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <h3 className="font-semibold text-alquimia-black">
                                        Pedidos recientes
                                    </h3>
                                    <p className="mt-1 text-sm text-alquimia-gray">
                                        Últimas compras realizadas por el cliente.
                                    </p>
                                </div>
                                <ShoppingBag className="h-5 w-5 text-alquimia-gray" />
                            </div>

                            {recentOrders.length ? (
                                <div className="mt-5 space-y-3">
                                    {recentOrders.map((order) => (
                                        <article
                                            key={order.orderId}
                                            className="rounded-xl border border-alquimia-border p-4"
                                        >
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div>
                                                    <p className="font-semibold text-alquimia-black">
                                                        {order.orderNumber}
                                                    </p>
                                                    <p className="mt-1 text-sm text-alquimia-gray">
                                                        {formatDate(
                                                            order.orderedAt,
                                                            true,
                                                        )}
                                                    </p>
                                                </div>
                                                <p className="font-semibold text-alquimia-black">
                                                    {formatMoney(
                                                        order.total,
                                                        order.currencyCode,
                                                    )}
                                                </p>
                                            </div>

                                            <div className="mt-3 flex flex-wrap gap-2 text-xs">
                                                <span className="rounded-full bg-alquimia-soft px-3 py-1 text-alquimia-black">
                                                    {orderStatusLabel[
                                                        order.status
                                                    ] || order.status}
                                                </span>
                                                <span className="rounded-full bg-alquimia-soft px-3 py-1 text-alquimia-black">
                                                    {paymentStatusLabel[
                                                        order.paymentStatus
                                                    ] || order.paymentStatus}
                                                </span>
                                                {order.pointsToEarn > 0 ? (
                                                    <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">
                                                        +{formatNumber(
                                                            order.pointsToEarn,
                                                        )} puntos
                                                    </span>
                                                ) : null}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <div className="mt-5 rounded-xl bg-alquimia-soft p-5 text-sm text-alquimia-gray">
                                    Este cliente todavía no tiene pedidos recientes.
                                </div>
                            )}
                        </section>
                    ) : null}

                    {!isLoading && !errorMessage && activeTab === "points" ? (
                        <section className="space-y-6">
                            <div className="grid gap-3 sm:grid-cols-3">
                                <article className="rounded-xl bg-alquimia-black p-4 text-alquimia-white">
                                    <Coins className="h-5 w-5" />
                                    <p className="mt-3 text-xs text-alquimia-white/70">
                                        Disponibles
                                    </p>
                                    <p className="mt-1 text-xl font-semibold">
                                        {formatNumber(
                                            currentCustomer.availablePoints,
                                        )}
                                    </p>
                                </article>
                                <article className="rounded-xl bg-alquimia-soft p-4">
                                    <CheckCircle2 className="h-5 w-5 text-alquimia-black" />
                                    <p className="mt-3 text-xs text-alquimia-gray">
                                        Acumulados
                                    </p>
                                    <p className="mt-1 text-xl font-semibold text-alquimia-black">
                                        {formatNumber(
                                            currentCustomer.lifetimePoints,
                                        )}
                                    </p>
                                </article>
                                <article className="rounded-xl bg-alquimia-soft p-4">
                                    <Clock3 className="h-5 w-5 text-alquimia-black" />
                                    <p className="mt-3 text-xs text-alquimia-gray">
                                        Utilizados
                                    </p>
                                    <p className="mt-1 text-xl font-semibold text-alquimia-black">
                                        {formatNumber(
                                            currentCustomer.redeemedPoints,
                                        )}
                                    </p>
                                </article>
                            </div>

                            <div>
                                <h3 className="font-semibold text-alquimia-black">
                                    Movimientos recientes
                                </h3>

                                {transactions.length ? (
                                    <div className="mt-4 space-y-3">
                                        {transactions.map((transaction) => (
                                            <article
                                                key={transaction.id}
                                                className="flex flex-col gap-3 rounded-xl border border-alquimia-border p-4 sm:flex-row sm:items-center sm:justify-between"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-medium text-alquimia-black">
                                                        {transaction.description ||
                                                            transactionTypeLabel[
                                                                transaction.transactionType
                                                            ] ||
                                                            "Movimiento de puntos"}
                                                    </p>
                                                    <p className="mt-1 text-sm text-alquimia-gray">
                                                        {formatDate(
                                                            transaction.occurredAt,
                                                            true,
                                                        )}
                                                        {transaction.orderNumber
                                                            ? ` · ${transaction.orderNumber}`
                                                            : ""}
                                                    </p>
                                                </div>
                                                <div className="shrink-0 text-left sm:text-right">
                                                    <p
                                                        className={`font-semibold ${
                                                            transaction.points >= 0
                                                                ? "text-emerald-700"
                                                                : "text-red-700"
                                                        }`}
                                                    >
                                                        {transaction.points >= 0
                                                            ? "+"
                                                            : ""}
                                                        {formatNumber(
                                                            transaction.points,
                                                        )} puntos
                                                    </p>
                                                    <p className="mt-1 text-xs text-alquimia-gray">
                                                        Saldo: {formatNumber(
                                                            transaction.balanceAfter,
                                                        )}
                                                    </p>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="mt-4 rounded-xl bg-alquimia-soft p-5 text-sm text-alquimia-gray">
                                        Este cliente todavía no tiene movimientos de puntos.
                                    </div>
                                )}
                            </div>
                        </section>
                    ) : null}
                </div>

                <footer className="flex shrink-0 justify-end border-t border-alquimia-border bg-alquimia-white px-5 py-4 sm:px-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                    >
                        Cerrar
                    </button>
                </footer>
            </section>
        </div>
    )
}
