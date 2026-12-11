import { Eye, RefreshCw, Search } from "lucide-react"

import type { WholesalersController } from "../hooks/useWholesalersManagement"
import type {
    WholesaleOrderCard,
    WholesaleOrderStatus,
} from "../types/wholesaler.types"
import { formatDate, formatMoney } from "../utils/wholesalerFormatters"
import { inputClass, Pagination } from "./WholesaleUi"

interface BoardColumn {
    status: Extract<
        WholesaleOrderStatus,
        "RECEIVED" | "ACCEPTED" | "IN_PREPARATION" | "READY_FOR_PICKUP"
    >
    title: string
    titleClassName: string
    countClassName: string
    actionLabel: string
    actionClassName: string
    nextStatus: WholesaleOrderStatus
    actionNote: string
}

const boardColumns: BoardColumn[] = [
    {
        status: "RECEIVED",
        title: "Nuevos",
        titleClassName: "text-[#A02B86]",
        countClassName: "bg-[#A02B86]",
        actionLabel: "Aceptar",
        actionClassName: "bg-[#A02B86] hover:bg-[#8D2576]",
        nextStatus: "ACCEPTED",
        actionNote: "Pedido mayorista aceptado desde el CMS.",
    },
    {
        status: "ACCEPTED",
        title: "Aceptados",
        titleClassName: "text-amber-600",
        countClassName: "bg-amber-500",
        actionLabel: "Iniciar preparación",
        actionClassName: "bg-amber-500 hover:bg-amber-600",
        nextStatus: "IN_PREPARATION",
        actionNote: "Preparación del pedido mayorista iniciada desde el CMS.",
    },
    {
        status: "IN_PREPARATION",
        title: "En preparación",
        titleClassName: "text-alquimia-blue",
        countClassName: "bg-alquimia-blue",
        actionLabel: "Marcar como listo",
        actionClassName: "bg-alquimia-blue hover:bg-alquimia-blue/90",
        nextStatus: "READY_FOR_PICKUP",
        actionNote: "Pedido mayorista listo para entrega o recojo.",
    },
    {
        status: "READY_FOR_PICKUP",
        title: "Listos",
        titleClassName: "text-alquimia-success",
        countClassName: "bg-alquimia-success",
        actionLabel: "Marcar entregado",
        actionClassName: "bg-alquimia-success hover:bg-alquimia-success/90",
        nextStatus: "COMPLETED",
        actionNote: "Pedido mayorista entregado desde el CMS.",
    },
]

const historyStatusLabel = {
    COMPLETED: "Entregado",
    CANCELLED: "Cancelado",
}

const historyStatusClassName = {
    COMPLETED: "bg-emerald-100 text-emerald-700",
    CANCELLED: "bg-red-100 text-red-700",
}

function formatElapsed(minutes?: number) {
    const value = Math.max(0, Number(minutes || 0))

    if (value < 1) return "ahora"
    if (value < 60) return `hace ${value} min`

    const hours = Math.floor(value / 60)
    if (hours < 24) return `hace ${hours} h`

    const days = Math.floor(hours / 24)
    return `hace ${days} ${days === 1 ? "día" : "días"}`
}

function OrderCard({
    order,
    column,
    c,
}: {
    order: WholesaleOrderCard
    column: BoardColumn
    c: WholesalersController
}) {
    const isUpdating = c.updatingOrderId === order.id
    const canAdvance = order.availableTransitions?.includes(column.nextStatus)
    const canCancel = order.availableTransitions?.includes("CANCELLED")

    return (
        <article className="rounded-lg border border-alquimia-border bg-white p-3 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-alquimia-black">
                        {order.orderNumber}
                    </h3>
                    <p className="mt-1 truncate text-[11px] text-alquimia-gray">
                        {order.businessName}
                    </p>
                </div>

                <span className="shrink-0 text-[11px] text-alquimia-gray">
                    {formatElapsed(order.elapsedMinutes)}
                </span>
            </div>

            <div className="my-3 border-y border-alquimia-border py-2.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                    <span className="text-alquimia-gray">
                        {order.fulfillmentTypeLabel || "Pedido mayorista"}
                    </span>
                    <span className="font-medium text-alquimia-black">
                        {order.totalUnits} unidades
                    </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-alquimia-gray">Total</span>
                    <span className="font-semibold text-alquimia-black">
                        {formatMoney(order.total, order.currencyCode)}
                    </span>
                </div>
            </div>

            <div className="flex gap-2">
                {column.status === "RECEIVED" && canCancel ? (
                    <button
                        type="button"
                        onClick={() => void c.openOrderCancellation(order.id)}
                        disabled={isUpdating}
                        className="h-9 flex-1 rounded-md border border-alquimia-danger px-2 text-xs font-medium text-alquimia-danger transition hover:bg-red-50 disabled:opacity-50"
                    >
                        Denegar
                    </button>
                ) : null}

                <button
                    type="button"
                    onClick={() =>
                        void c.updateOrderFromBoard(
                            order.id,
                            column.nextStatus,
                            column.actionNote,
                        )
                    }
                    disabled={isUpdating || !canAdvance}
                    title={
                        canAdvance
                            ? undefined
                            : "El backend no habilitó esta transición"
                    }
                    className={`h-9 flex-1 rounded-md px-2 text-xs font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${column.actionClassName}`}
                >
                    {isUpdating ? "Guardando..." : column.actionLabel}
                </button>

                <button
                    type="button"
                    onClick={() => void c.openOrder(order.id)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-alquimia-border text-alquimia-black transition hover:bg-alquimia-soft"
                    aria-label={`Ver detalle de ${order.orderNumber}`}
                >
                    <Eye className="h-4 w-4" />
                </button>
            </div>
        </article>
    )
}

export function OrdersSection({
    c,
}: {
    c: WholesalersController
}) {
    const activeTotal = c.orderBoard?.totalActiveOrders ?? 0

    return (
        <section className="space-y-5">
            <div className="flex flex-col gap-3 border-b border-alquimia-border pb-3 lg:flex-row lg:items-end lg:justify-between">
                <nav className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            c.setOrderView("board")
                            c.setHistoryPage(0)
                        }}
                        className={`h-11 border-b-2 px-3 text-sm transition ${
                            c.orderView === "board"
                                ? "border-alquimia-black text-alquimia-black"
                                : "border-transparent text-alquimia-gray hover:text-alquimia-black"
                        }`}
                    >
                        Pedidos activos ({activeTotal})
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            c.setOrderView("history")
                            c.setHistoryPage(0)
                        }}
                        className={`h-11 border-b-2 px-3 text-sm transition ${
                            c.orderView === "history"
                                ? "border-alquimia-black text-alquimia-black"
                                : "border-transparent text-alquimia-gray hover:text-alquimia-black"
                        }`}
                    >
                        Historial ({c.historyTotalElements})
                    </button>
                </nav>

                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <div className="relative sm:w-56">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                        <input
                            className={`${inputClass} h-10 pl-9`}
                            value={c.orderSearch}
                            onChange={(event) => {
                                c.setOrderSearch(event.target.value)
                                c.setHistoryPage(0)
                            }}
                            placeholder="Buscar pedido"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => void c.loadOrders(true)}
                        disabled={c.refreshingOrders}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-alquimia-border bg-white px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:opacity-60"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${
                                c.refreshingOrders ? "animate-spin" : ""
                            }`}
                        />
                        Actualizar
                    </button>
                </div>
            </div>

            {c.orderView === "history" ? (
                <div className="flex justify-end">
                    <select
                        className={`${inputClass} h-10 w-full sm:w-48`}
                        value={c.historyStatus}
                        onChange={(event) => {
                            c.setHistoryStatus(
                                event.target.value as typeof c.historyStatus,
                            )
                            c.setHistoryPage(0)
                        }}
                    >
                        <option value="ALL">Todos los estados</option>
                        <option value="COMPLETED">Entregados</option>
                        <option value="CANCELLED">Cancelados</option>
                    </select>
                </div>
            ) : null}

            {c.loadingOrders ? (
                <div className="rounded-xl border border-alquimia-border bg-white py-16 text-center text-sm text-alquimia-gray">
                    Cargando pedidos mayoristas...
                </div>
            ) : c.orderView === "board" ? (
                <div className="grid min-h-[560px] overflow-hidden rounded-xl border border-alquimia-border bg-white xl:grid-cols-4">
                    {boardColumns.map((column) => {
                        const data = c.orderBoard?.columns.find(
                            (item) => item.status === column.status,
                        )
                        const orders = data?.items ?? []

                        return (
                            <section
                                key={column.status}
                                className="border-b border-alquimia-border p-3 last:border-b-0 xl:border-b-0 xl:border-r xl:last:border-r-0"
                            >
                                <div className="mb-3 flex items-center gap-2">
                                    <h2 className={`text-base font-semibold ${column.titleClassName}`}>
                                        {column.title}
                                    </h2>
                                    <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold text-white ${column.countClassName}`}>
                                        {data?.totalElements ?? 0}
                                    </span>
                                </div>

                                {orders.length === 0 ? (
                                    <div className="rounded-lg border border-dashed border-alquimia-border p-5 text-center text-sm text-alquimia-gray">
                                        No hay pedidos en esta etapa.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {orders.map((order) => (
                                            <OrderCard
                                                key={order.id}
                                                order={order}
                                                column={column}
                                                c={c}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>
                        )
                    })}
                </div>
            ) : (
                <section className="overflow-hidden rounded-xl border border-alquimia-border bg-white">
                    {c.orderHistory.length === 0 ? (
                        <div className="p-8 text-center text-sm text-alquimia-gray">
                            Todavía no hay pedidos entregados o cancelados.
                        </div>
                    ) : (
                        <div className="divide-y divide-alquimia-border">
                            {c.orderHistory.map((order) => {
                                const status = order.status as
                                    | "COMPLETED"
                                    | "CANCELLED"

                                return (
                                    <article
                                        key={order.id}
                                        className="flex flex-col gap-4 p-4 transition hover:bg-alquimia-soft/60 md:flex-row md:items-center md:justify-between"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-alquimia-black">
                                                    {order.orderNumber}
                                                </h3>
                                                <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${historyStatusClassName[status]}`}>
                                                    {historyStatusLabel[status]}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-sm text-alquimia-gray">
                                                {order.businessName} · {formatDate(
                                                    order.completedAt ||
                                                        order.cancelledAt ||
                                                        order.orderedAt,
                                                )}
                                            </p>
                                            {order.cancellationReason ? (
                                                <p className="mt-1 text-xs text-alquimia-danger">
                                                    {order.cancellationReason}
                                                </p>
                                            ) : null}
                                        </div>

                                        <div className="flex items-center justify-between gap-3 md:justify-end">
                                            <div className="text-left md:text-right">
                                                <p className="text-xs text-alquimia-gray">
                                                    {order.totalUnits} unidades
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-alquimia-black">
                                                    {formatMoney(order.total, order.currencyCode)}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => void c.openOrder(order.id)}
                                                className="flex h-10 w-10 items-center justify-center rounded-lg border border-alquimia-border text-alquimia-black transition hover:bg-alquimia-soft"
                                                aria-label={`Ver detalle de ${order.orderNumber}`}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </article>
                                )
                            })}
                        </div>
                    )}
                </section>
            )}

            {c.orderView === "history" ? (
                <Pagination
                    page={c.historyPage}
                    totalPages={c.historyTotalPages}
                    totalElements={c.historyTotalElements}
                    pageSize={10}
                    noun="pedidos"
                    onPageChange={c.setHistoryPage}
                    onPageSizeChange={() => undefined}
                />
            ) : null}
        </section>
    )
}
