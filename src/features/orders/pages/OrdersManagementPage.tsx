import axios from "axios"
import { Eye, QrCode, RefreshCw } from "lucide-react"
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react"
import { useNavigate } from "react-router"
import { OrderDenyModal } from "../components/OrderDenyModal"
import { OrderDetailModal } from "../components/OrderDetailModal"
import { OrderMessageModal } from "../components/OrderMessageModal"
import { OrderPaymentStatusModal } from "../components/OrderPaymentStatusModal"
import {
    cancelOrder,
    getOrderById,
    getOrders,
    getOrderStatusHistory,
    updateOrder,
} from "../services/ordersService"
import type {
    OrderRecord,
    OrderPaymentStatus,
    OrderStatus,
    OrderStatusHistoryRecord,
} from "../types/order.types"

type OrdersView = "active" | "history"

interface MessageState {
    isOpen: boolean
    type: "success" | "error"
    title: string
    message: string
}

interface OrderColumn {
    status: Extract<
        OrderStatus,
        "RECEIVED" | "ACCEPTED" | "IN_PREPARATION" | "READY_FOR_PICKUP"
    >
    title: string
    titleClassName: string
    countClassName: string
    actionLabel: string
    actionClassName: string
}

interface ApiErrorResponse {
    message?: string
}

const initialMessageState: MessageState = {
    isOpen: false,
    type: "success",
    title: "",
    message: "",
}

const initialStatusTotals: Record<OrderStatus, number> = {
    RECEIVED: 0,
    ACCEPTED: 0,
    IN_PREPARATION: 0,
    READY_FOR_PICKUP: 0,
    COMPLETED: 0,
    CANCELLED: 0,
}

const orderStatuses: OrderStatus[] = [
    "RECEIVED",
    "ACCEPTED",
    "IN_PREPARATION",
    "READY_FOR_PICKUP",
    "COMPLETED",
    "CANCELLED",
]

const columns: OrderColumn[] = [
    {
        status: "RECEIVED",
        title: "Nuevos",
        titleClassName: "text-[#A02B86]",
        countClassName: "bg-[#A02B86]",
        actionLabel: "Aceptar",
        actionClassName: "bg-[#A02B86] hover:bg-[#8D2576]",
    },
    {
        status: "ACCEPTED",
        title: "Aceptados",
        titleClassName: "text-amber-600",
        countClassName: "bg-amber-500",
        actionLabel: "Iniciar preparación",
        actionClassName: "bg-amber-500 hover:bg-amber-600",
    },
    {
        status: "IN_PREPARATION",
        title: "En preparación",
        titleClassName: "text-alquimia-blue",
        countClassName: "bg-alquimia-blue",
        actionLabel: "Marcar como listo",
        actionClassName: "bg-alquimia-blue hover:bg-alquimia-blue/90",
    },
    {
        status: "READY_FOR_PICKUP",
        title: "Listos",
        titleClassName: "text-alquimia-success",
        countClassName: "bg-alquimia-success",
        actionLabel: "Marcar como entregado",
        actionClassName: "bg-alquimia-success hover:bg-alquimia-success/90",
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

const paymentStatusLabel: Record<OrderPaymentStatus, string> = {
    PENDING: "Pendiente",
    PAID: "Pagado",
    FAILED: "Fallido",
    CANCELLED: "Cancelado",
    REFUNDED: "Reembolsado",
}

const paymentStatusClassName: Record<OrderPaymentStatus, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    PAID: "bg-emerald-100 text-emerald-700",
    FAILED: "bg-red-100 text-red-700",
    CANCELLED: "bg-zinc-100 text-zinc-700",
    REFUNDED: "bg-blue-100 text-blue-700",
}

function getErrorMessage(error: unknown, fallback: string) {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data as ApiErrorResponse | undefined
        if (data?.message) return data.message
    }

    if (error instanceof Error && error.message) {
        return error.message
    }

    return fallback
}

function formatTime(value?: string | null) {
    if (!value) return "Lo antes posible"

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value

    return new Intl.DateTimeFormat("es-BO", {
        hour: "2-digit",
        minute: "2-digit",
    }).format(date)
}

function formatTimeAgo(value?: string | null) {
    if (!value) return ""

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ""

    const difference = Date.now() - date.getTime()
    const minutes = Math.floor(difference / 60000)

    if (minutes < 1) return "ahora"
    if (minutes < 60) return `hace ${minutes} min`

    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `hace ${hours} h`

    const days = Math.floor(hours / 24)
    return `hace ${days} ${days === 1 ? "día" : "días"}`
}

function formatAmount(value: number, currencyCode = "BOB") {
    const formattedValue = value.toLocaleString("es-BO", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })

    return currencyCode === "BOB"
        ? `Bs. ${formattedValue}`
        : `${currencyCode} ${formattedValue}`
}

function getEstimatedReadyAt(minutes = 15) {
    return new Date(Date.now() + minutes * 60_000).toISOString()
}

export function OrdersManagementPage() {
    const navigate = useNavigate()
    const detailRequestRef = useRef(0)

    const [orders, setOrders] = useState<OrderRecord[]>([])
    const [statusTotals, setStatusTotals] = useState<Record<OrderStatus, number>>(
        initialStatusTotals,
    )
    const [activeView, setActiveView] = useState<OrdersView>("active")
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
    const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null)
    const [selectedHistory, setSelectedHistory] = useState<
        OrderStatusHistoryRecord[]
    >([])
    const [orderToDeny, setOrderToDeny] = useState<OrderRecord | null>(null)
    const [orderForPayment, setOrderForPayment] =
        useState<OrderRecord | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isDetailLoading, setIsDetailLoading] = useState(false)
    const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)
    const [loadError, setLoadError] = useState("")
    const [detailError, setDetailError] = useState("")
    const [messageState, setMessageState] = useState<MessageState>(
        initialMessageState,
    )

    const loadOrders = useCallback(async (silent = false) => {
        try {
            if (silent) setIsRefreshing(true)
            else setIsLoading(true)

            setLoadError("")

            const responses = await Promise.all(
                orderStatuses.map((status) =>
                    getOrders({
                        status,
                        page: 0,
                        size: 100,
                        sortBy: "orderedAt",
                        sortDir: "desc",
                    }),
                ),
            )

            const nextTotals: Record<OrderStatus, number> = {
                ...initialStatusTotals,
            }

            responses.forEach((response, index) => {
                nextTotals[orderStatuses[index]] = response.totalElements
            })

            setOrders(responses.flatMap((response) => response.items))
            setStatusTotals(nextTotals)
        } catch (error) {
            if (!silent) {
                setOrders([])
                setStatusTotals(initialStatusTotals)
            }

            setLoadError(
                getErrorMessage(
                    error,
                    "No se pudieron cargar los pedidos. Revisa tu conexión e inténtalo nuevamente.",
                ),
            )
        } finally {
            setIsLoading(false)
            setIsRefreshing(false)
        }
    }, [])

    useEffect(() => {
        void loadOrders()

        const intervalId = window.setInterval(() => {
            void loadOrders(true)
        }, 30_000)

        return () => window.clearInterval(intervalId)
    }, [loadOrders])

    const activeOrders = useMemo(
        () =>
            orders.filter(
                (order) =>
                    order.status === "RECEIVED" ||
                    order.status === "ACCEPTED" ||
                    order.status === "IN_PREPARATION" ||
                    order.status === "READY_FOR_PICKUP",
            ),
        [orders],
    )

    const historyOrders = useMemo(
        () =>
            orders
                .filter(
                    (order) =>
                        order.status === "COMPLETED" ||
                        order.status === "CANCELLED",
                )
                .sort(
                    (a, b) =>
                        new Date(b.orderedAt).getTime() -
                        new Date(a.orderedAt).getTime(),
                ),
        [orders],
    )

    const activeOrdersTotal =
        statusTotals.RECEIVED +
        statusTotals.ACCEPTED +
        statusTotals.IN_PREPARATION +
        statusTotals.READY_FOR_PICKUP

    const historyOrdersTotal =
        statusTotals.COMPLETED + statusTotals.CANCELLED

    function getOrdersByStatus(status: OrderColumn["status"]) {
        return activeOrders.filter((order) => order.status === status)
    }

    function replaceUpdatedOrder(
        previousStatus: OrderStatus,
        updatedOrder: OrderRecord,
    ) {
        setOrders((currentOrders) => [
            updatedOrder,
            ...currentOrders.filter((order) => order.id !== updatedOrder.id),
        ])

        setStatusTotals((currentTotals) => {
            if (previousStatus === updatedOrder.status) return currentTotals

            return {
                ...currentTotals,
                [previousStatus]: Math.max(
                    0,
                    currentTotals[previousStatus] - 1,
                ),
                [updatedOrder.status]: currentTotals[updatedOrder.status] + 1,
            }
        })
    }

    const closeMessage = useCallback(() => {
        setMessageState(initialMessageState)
    }, [])

    const closeDetail = useCallback(() => {
        detailRequestRef.current += 1
        setSelectedOrderId(null)
        setSelectedOrder(null)
        setSelectedHistory([])
        setDetailError("")
        setIsDetailLoading(false)
    }, [])

    const closeDenyModal = useCallback(() => {
        if (!updatingOrderId) setOrderToDeny(null)
    }, [updatingOrderId])

    const closePaymentModal = useCallback(() => {
        if (!updatingOrderId) setOrderForPayment(null)
    }, [updatingOrderId])

    const loadOrderDetail = useCallback(async (orderId: string) => {
        const requestId = detailRequestRef.current + 1
        detailRequestRef.current = requestId

        setSelectedOrderId(orderId)
        setSelectedOrder(null)
        setSelectedHistory([])
        setDetailError("")
        setIsDetailLoading(true)

        try {
            const [orderResponse, historyResponse] = await Promise.all([
                getOrderById(orderId),
                getOrderStatusHistory(orderId),
            ])

            if (detailRequestRef.current !== requestId) return

            setSelectedOrder(orderResponse)
            setSelectedHistory(historyResponse)
        } catch (error) {
            if (detailRequestRef.current !== requestId) return

            setDetailError(
                getErrorMessage(
                    error,
                    "No se pudo obtener el detalle del pedido.",
                ),
            )
        } finally {
            if (detailRequestRef.current === requestId) {
                setIsDetailLoading(false)
            }
        }
    }, [])

    async function handleStatusChange(order: OrderRecord) {
        if (updatingOrderId) return

        try {
            setUpdatingOrderId(order.id)

            let response: OrderRecord
            let successMessage: string

            if (order.status === "RECEIVED") {
                response = await updateOrder(order.id, {
                    status: "ACCEPTED",
                    estimatedReadyAt: null,
                    internalNotes: "Pedido aceptado desde el CMS.",
                    cancellationReason: null,
                })
                successMessage = "El pedido fue aceptado."
            } else if (order.status === "ACCEPTED") {
                response = await updateOrder(order.id, {
                    status: "IN_PREPARATION",
                    estimatedReadyAt: getEstimatedReadyAt(15),
                    internalNotes: "Preparación iniciada desde el CMS.",
                    cancellationReason: null,
                })
                successMessage = "El pedido pasó a preparación."
            } else if (order.status === "IN_PREPARATION") {
                response = await updateOrder(order.id, {
                    status: "READY_FOR_PICKUP",
                    estimatedReadyAt: order.estimatedReadyAt ?? null,
                    internalNotes: "Pedido listo para ser recogido o entregado.",
                    cancellationReason: null,
                })
                successMessage = "El pedido fue marcado como listo."
            } else {
                response = await updateOrder(order.id, {
                    status: "COMPLETED",
                    estimatedReadyAt: null,
                    internalNotes: "Pedido entregado desde el CMS.",
                    cancellationReason: null,
                })
                successMessage = "El pedido fue marcado como entregado."
            }

            replaceUpdatedOrder(order.status, response)

            setMessageState({
                isOpen: true,
                type: "success",
                title: "Estado actualizado",
                message: successMessage,
            })
        } catch (error) {
            setMessageState({
                isOpen: true,
                type: "error",
                title: "No se pudo actualizar",
                message: getErrorMessage(
                    error,
                    "Ocurrió un problema al cambiar el estado del pedido.",
                ),
            })
        } finally {
            setUpdatingOrderId(null)
        }
    }

    async function handleDeny(reason: string) {
        if (!orderToDeny || updatingOrderId) return

        try {
            setUpdatingOrderId(orderToDeny.id)
            const response = await cancelOrder(orderToDeny.id, reason)

            replaceUpdatedOrder(orderToDeny.status, response)
            setOrderToDeny(null)

            setMessageState({
                isOpen: true,
                type: "success",
                title: "Pedido cancelado",
                message:
                    "El pedido se trasladó al historial con el motivo registrado.",
            })
        } catch (error) {
            setMessageState({
                isOpen: true,
                type: "error",
                title: "No se pudo cancelar",
                message: getErrorMessage(
                    error,
                    "Ocurrió un problema al cancelar el pedido.",
                ),
            })

            throw error
        } finally {
            setUpdatingOrderId(null)
        }
    }

    async function handlePaymentStatusChange(
        paymentStatus: OrderPaymentStatus,
        internalNotes: string,
    ) {
        if (!orderForPayment || updatingOrderId) return

        try {
            setUpdatingOrderId(orderForPayment.id)
            const response = await updateOrder(orderForPayment.id, {
                paymentStatus,
                internalNotes: internalNotes || null,
            })

            replaceUpdatedOrder(orderForPayment.status, response)
            setOrderForPayment(null)

            if (selectedOrder?.id === response.id) {
                setSelectedOrder(response)
                const historyResponse = await getOrderStatusHistory(response.id)
                setSelectedHistory(historyResponse)
            }

            setMessageState({
                isOpen: true,
                type: "success",
                title: "Pago actualizado",
                message: "El estado del pago fue guardado correctamente.",
            })
        } catch (error) {
            setMessageState({
                isOpen: true,
                type: "error",
                title: "No se pudo actualizar",
                message: getErrorMessage(
                    error,
                    "Ocurrió un problema al actualizar el estado del pago.",
                ),
            })
            throw error
        } finally {
            setUpdatingOrderId(null)
        }
    }

    return (
        <section className="space-y-5">
            <header className="flex flex-col gap-4 border-b border-alquimia-border pb-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-alquimia-black">
                        Pedidos
                    </h1>
                    <p className="mt-1 text-sm text-alquimia-gray">
                        Gestiona el flujo real de órdenes nuevas, aceptadas, en preparación y listas.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => void loadOrders(true)}
                        disabled={isRefreshing}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-alquimia-border bg-alquimia-white px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                        />
                        Actualizar
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/app/orders/scanner")}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-alquimia-black px-4 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                    >
                        <QrCode className="h-4 w-4" />
                        Escanear QR
                    </button>
                </div>
            </header>

            <nav className="flex gap-2 border-b border-alquimia-border">
                <button
                    type="button"
                    onClick={() => setActiveView("active")}
                    className={`h-11 border-b-2 px-3 text-sm transition ${
                        activeView === "active"
                            ? "border-alquimia-black text-alquimia-black"
                            : "border-transparent text-alquimia-gray hover:text-alquimia-black"
                    }`}
                >
                    Pedidos activos ({activeOrdersTotal})
                </button>

                <button
                    type="button"
                    onClick={() => setActiveView("history")}
                    className={`h-11 border-b-2 px-3 text-sm transition ${
                        activeView === "history"
                            ? "border-alquimia-black text-alquimia-black"
                            : "border-transparent text-alquimia-gray hover:text-alquimia-black"
                    }`}
                >
                    Historial ({historyOrdersTotal})
                </button>
            </nav>

            {loadError ? (
                <section className="rounded-xl border border-alquimia-danger/30 bg-red-50 p-5">
                    <p className="text-sm text-alquimia-danger">{loadError}</p>
                    <button
                        type="button"
                        onClick={() => void loadOrders()}
                        className="mt-4 h-10 rounded-lg bg-alquimia-black px-4 text-sm font-medium text-alquimia-white"
                    >
                        Reintentar
                    </button>
                </section>
            ) : activeView === "active" ? (
                <div className="grid min-h-[560px] overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-white xl:grid-cols-4">
                    {columns.map((column) => {
                        const columnOrders = getOrdersByStatus(column.status)

                        return (
                            <section
                                key={column.status}
                                className="border-b border-alquimia-border p-3 last:border-b-0 xl:border-b-0 xl:border-r xl:last:border-r-0"
                            >
                                <div className="mb-3 flex items-center gap-2">
                                    <h2
                                        className={`text-base font-semibold ${column.titleClassName}`}
                                    >
                                        {column.title}
                                    </h2>
                                    <span
                                        className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold text-white ${column.countClassName}`}
                                    >
                                        {statusTotals[column.status]}
                                    </span>
                                </div>

                                {isLoading ? (
                                    <div className="rounded-lg border border-alquimia-border p-4 text-sm text-alquimia-gray">
                                        Cargando pedidos...
                                    </div>
                                ) : columnOrders.length === 0 ? (
                                    <div className="rounded-lg border border-dashed border-alquimia-border p-5 text-center text-sm text-alquimia-gray">
                                        No hay pedidos en esta etapa.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {columnOrders.map((order) => {
                                            const isUpdating =
                                                updatingOrderId === order.id
                                            const pickupLabel =
                                                order.fulfillmentType === "DELIVERY"
                                                    ? "Entrega"
                                                    : "Recoger"

                                            return (
                                                <article
                                                    key={order.id}
                                                    className="rounded-lg border border-alquimia-border bg-alquimia-white p-3 shadow-sm"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <h3 className="text-sm font-semibold text-alquimia-black">
                                                                {order.orderNumber}
                                                            </h3>
                                                            <p className="mt-1 text-[11px] text-alquimia-gray">
                                                                {pickupLabel} · {formatTime(order.pickupRequestedAt)}
                                                            </p>
                                                        </div>
                                                        <span className="text-[11px] text-alquimia-gray">
                                                            {formatTimeAgo(order.orderedAt)}
                                                        </span>
                                                    </div>

                                                    <div className="mt-3 divide-y divide-alquimia-border border-y border-alquimia-border">
                                                        {(order.items ?? []).map((item) => (
                                                            <div
                                                                key={item.id}
                                                                className="flex items-start justify-between gap-3 py-2 text-xs"
                                                            >
                                                                <div>
                                                                    <p className="font-medium text-alquimia-black">
                                                                        {item.productName}
                                                                    </p>
                                                                    {item.variantName ? (
                                                                        <p className="mt-0.5 text-[11px] text-alquimia-gray">
                                                                            {item.variantName}
                                                                        </p>
                                                                    ) : null}
                                                                    {item.selectedOptions?.length ? (
                                                                        <p className="mt-0.5 text-[11px] text-alquimia-gray">
                                                                            {item.selectedOptions
                                                                                .map(
                                                                                    (option) =>
                                                                                        option.valueLabel ||
                                                                                        option.label,
                                                                                )
                                                                                .join(" · ")}
                                                                        </p>
                                                                    ) : null}
                                                                </div>
                                                                <span className="font-semibold text-alquimia-black">
                                                                    {item.quantity}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    {order.customerNotes ? (
                                                        <div className="mt-3 rounded-md bg-[#A02B86]/10 p-2.5">
                                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A02B86]">
                                                                Nota
                                                            </p>
                                                            <p className="mt-1 line-clamp-3 text-[11px] leading-4 text-alquimia-black">
                                                                {order.customerNotes}
                                                            </p>
                                                        </div>
                                                    ) : null}

                                                    <div className="mt-3 flex items-center justify-between gap-2">
                                                        <span className="text-[11px] text-alquimia-gray">
                                                            Estado del pago
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setOrderForPayment(order)
                                                            }
                                                            disabled={isUpdating}
                                                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition hover:opacity-80 disabled:opacity-50 ${paymentStatusClassName[order.paymentStatus]}`}
                                                        >
                                                            {paymentStatusLabel[order.paymentStatus]}
                                                        </button>
                                                    </div>

                                                    {order.status === "IN_PREPARATION" &&
                                                    order.estimatedReadyAt ? (
                                                        <div className="mt-3 rounded-md bg-blue-50 px-2.5 py-2 text-[11px] text-alquimia-blue">
                                                            Tiempo estimado: {formatTime(order.estimatedReadyAt)}
                                                        </div>
                                                    ) : null}

                                                    <div className="mt-3 flex gap-2">
                                                        {order.status === "RECEIVED" ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => setOrderToDeny(order)}
                                                                disabled={isUpdating}
                                                                className="h-9 flex-1 rounded-md border border-alquimia-danger px-3 text-xs font-medium text-alquimia-danger transition hover:bg-red-50 disabled:opacity-50"
                                                            >
                                                                Denegar
                                                            </button>
                                                        ) : null}

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                void handleStatusChange(order)
                                                            }
                                                            disabled={isUpdating}
                                                            className={`h-9 flex-1 rounded-md px-3 text-xs font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${column.actionClassName}`}
                                                        >
                                                            {isUpdating
                                                                ? "Guardando..."
                                                                : column.actionLabel}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                void loadOrderDetail(order.id)
                                                            }
                                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-alquimia-border text-alquimia-black transition hover:bg-alquimia-soft"
                                                            aria-label="Ver detalle"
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
                        )
                    })}
                </div>
            ) : (
                <section className="overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-white">
                    {isLoading ? (
                        <div className="p-6 text-sm text-alquimia-gray">
                            Cargando historial...
                        </div>
                    ) : historyOrders.length === 0 ? (
                        <div className="p-8 text-center text-sm text-alquimia-gray">
                            Todavía no hay pedidos entregados o cancelados.
                        </div>
                    ) : (
                        <div className="divide-y divide-alquimia-border">
                            {historyOrders.map((order) => {
                                const historyStatus = order.status as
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
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${historyStatusClassName[historyStatus]}`}
                                                >
                                                    {historyStatusLabel[historyStatus]}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-sm text-alquimia-gray">
                                                {order.customerName} · {formatTimeAgo(
                                                    order.completedAt ??
                                                        order.cancelledAt ??
                                                        order.orderedAt,
                                                )}
                                            </p>
                                            {order.cancellationReason ? (
                                                <p className="mt-1 text-xs text-alquimia-danger">
                                                    {order.cancellationReason}
                                                </p>
                                            ) : null}
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <p className="text-sm font-semibold text-alquimia-black">
                                                    {formatAmount(
                                                        order.total,
                                                        order.currencyCode,
                                                    )}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setOrderForPayment(order)
                                                    }
                                                    className={`mt-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition hover:opacity-80 ${paymentStatusClassName[order.paymentStatus]}`}
                                                >
                                                    {paymentStatusLabel[order.paymentStatus]}
                                                </button>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void loadOrderDetail(order.id)
                                                }
                                                className="flex h-10 w-10 items-center justify-center rounded-lg border border-alquimia-border text-alquimia-black transition hover:bg-alquimia-soft"
                                                aria-label="Ver detalle"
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

            <OrderDetailModal
                isOpen={Boolean(selectedOrderId)}
                order={selectedOrder}
                history={selectedHistory}
                isLoading={isDetailLoading}
                error={detailError}
                onRetry={
                    selectedOrderId
                        ? () => void loadOrderDetail(selectedOrderId)
                        : undefined
                }
                onEditPayment={(order) => setOrderForPayment(order)}
                onClose={closeDetail}
            />

            <OrderDenyModal
                isOpen={Boolean(orderToDeny)}
                order={orderToDeny}
                onClose={closeDenyModal}
                onConfirm={handleDeny}
            />

            <OrderPaymentStatusModal
                isOpen={Boolean(orderForPayment)}
                order={orderForPayment}
                onClose={closePaymentModal}
                onConfirm={handlePaymentStatusChange}
            />

            <OrderMessageModal
                isOpen={messageState.isOpen}
                type={messageState.type}
                title={messageState.title}
                message={messageState.message}
                onClose={closeMessage}
            />
        </section>
    )
}
