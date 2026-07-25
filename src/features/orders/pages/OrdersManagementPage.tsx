import { Eye, QrCode } from "lucide-react"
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
import {
    cancelOrder,
    getOrderById,
    getOrders,
    updateOrder,
} from "../services/ordersService"
import type {
    OrderRecord,
    OrderStatus,
} from "../types/order.types"

type OrdersView = "active" | "history"

interface MessageState {
    isOpen: boolean
    type: "success" | "error"
    title: string
    message: string
}

interface OrderColumn {
    status: OrderStatus
    title: string
    color: string
    countClassName: string
    action: string
    actionClassName: string
    nextStatus: OrderStatus
}

const initialMessageState: MessageState = {
    isOpen: false,
    type: "success",
    title: "",
    message: "",
}

const initialStatusTotals: Record<OrderStatus, number> = {
    RECEIVED: 0,
    IN_PREPARATION: 0,
    READY_FOR_PICKUP: 0,
    COMPLETED: 0,
    CANCELLED: 0,
}

const orderStatuses: OrderStatus[] = [
    "RECEIVED",
    "IN_PREPARATION",
    "READY_FOR_PICKUP",
    "COMPLETED",
    "CANCELLED",
]

const columns: OrderColumn[] = [
    {
        status: "RECEIVED",
        title: "Nuevos",
        color: "text-[#A02B86]",
        countClassName: "bg-[#A02B86]",
        action: "Iniciar preparación",
        actionClassName:
            "bg-[#A02B86] hover:bg-[#8D2576]",
        nextStatus: "IN_PREPARATION",
    },
    {
        status: "IN_PREPARATION",
        title: "En preparación",
        color: "text-alquimia-blue",
        countClassName: "bg-alquimia-blue",
        action: "Marcar como listo",
        actionClassName:
            "bg-alquimia-blue hover:bg-alquimia-blue/90",
        nextStatus: "READY_FOR_PICKUP",
    },
    {
        status: "READY_FOR_PICKUP",
        title: "Listos",
        color: "text-alquimia-success",
        countClassName: "bg-alquimia-success",
        action: "Marcar como entregado",
        actionClassName:
            "bg-alquimia-success hover:bg-alquimia-success/90",
        nextStatus: "COMPLETED",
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

function formatTime(value?: string | null) {
    if (!value) {
        return "Lo antes posible"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return new Intl.DateTimeFormat("es-BO", {
        hour: "2-digit",
        minute: "2-digit",
    }).format(date)
}

function formatTimeAgo(value?: string | null) {
    if (!value) {
        return ""
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return ""
    }

    const difference = Date.now() - date.getTime()
    const minutes = Math.floor(difference / 60000)

    if (minutes < 1) {
        return "ahora"
    }

    if (minutes < 60) {
        return `hace ${minutes} min`
    }

    const hours = Math.floor(minutes / 60)

    if (hours < 24) {
        return `hace ${hours} h`
    }

    const days = Math.floor(hours / 24)

    return `hace ${days} ${days === 1 ? "día" : "días"}`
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

function hasOrderNotes(order: OrderRecord) {
    return Boolean(
        order.customerNotes?.trim() ||
            order.items.some((item) =>
                Boolean(item.specialNotes?.trim()),
            ),
    )
}

export function OrdersManagementPage() {
    const navigate = useNavigate()
    const detailRequestRef = useRef(0)

    const [orders, setOrders] = useState<OrderRecord[]>([])
    const [statusTotals, setStatusTotals] =
        useState<Record<OrderStatus, number>>(
            initialStatusTotals,
        )

    const [activeView, setActiveView] =
        useState<OrdersView>("active")

    const [selectedOrderId, setSelectedOrderId] =
        useState<string | null>(null)

    const [selectedOrder, setSelectedOrder] =
        useState<OrderRecord | null>(null)

    const [orderToDeny, setOrderToDeny] =
        useState<OrderRecord | null>(null)

    const [isLoading, setIsLoading] = useState(true)
    const [isDetailLoading, setIsDetailLoading] =
        useState(false)

    const [updatingOrderId, setUpdatingOrderId] =
        useState<string | null>(null)

    const [loadError, setLoadError] = useState("")
    const [detailError, setDetailError] = useState("")

    const [messageState, setMessageState] =
        useState<MessageState>(initialMessageState)

    const loadOrders = useCallback(async () => {
        try {
            setIsLoading(true)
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
                const status = orderStatuses[index]

                nextTotals[status] =
                    response.totalElements
            })

            setOrders(
                responses.flatMap(
                    (response) => response.items,
                ),
            )

            setStatusTotals(nextTotals)
        } catch {
            setOrders([])
            setStatusTotals(initialStatusTotals)
            setLoadError(
                "No se pudieron cargar los pedidos. Revisa tu conexión e inténtalo nuevamente.",
            )
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        void loadOrders()
    }, [loadOrders])

    const activeOrders = useMemo(
        () =>
            orders.filter(
                (order) =>
                    order.status === "RECEIVED" ||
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
                    (firstOrder, secondOrder) =>
                        new Date(
                            secondOrder.orderedAt,
                        ).getTime() -
                        new Date(
                            firstOrder.orderedAt,
                        ).getTime(),
                ),
        [orders],
    )

    const activeOrdersTotal =
        statusTotals.RECEIVED +
        statusTotals.IN_PREPARATION +
        statusTotals.READY_FOR_PICKUP

    const historyOrdersTotal =
        statusTotals.COMPLETED +
        statusTotals.CANCELLED

    function getOrdersByStatus(status: OrderStatus) {
        return activeOrders.filter(
            (order) => order.status === status,
        )
    }

    function replaceUpdatedOrder(
        previousStatus: OrderStatus,
        updatedOrder: OrderRecord,
    ) {
        setOrders((currentOrders) => {
            const remainingOrders = currentOrders.filter(
                (order) => order.id !== updatedOrder.id,
            )

            return [updatedOrder, ...remainingOrders]
        })

        setStatusTotals((currentTotals) => {
            if (previousStatus === updatedOrder.status) {
                return currentTotals
            }

            return {
                ...currentTotals,
                [previousStatus]: Math.max(
                    0,
                    currentTotals[previousStatus] - 1,
                ),
                [updatedOrder.status]:
                    currentTotals[updatedOrder.status] + 1,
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
        setDetailError("")
        setIsDetailLoading(false)
    }, [])

    const closeDenyModal = useCallback(() => {
        if (updatingOrderId) {
            return
        }

        setOrderToDeny(null)
    }, [updatingOrderId])

    const loadOrderDetail = useCallback(
        async (orderId: string) => {
            const requestId =
                detailRequestRef.current + 1

            detailRequestRef.current = requestId

            setSelectedOrderId(orderId)
            setSelectedOrder(null)
            setDetailError("")
            setIsDetailLoading(true)

            try {
                const response =
                    await getOrderById(orderId)

                if (
                    detailRequestRef.current !== requestId
                ) {
                    return
                }

                setSelectedOrder(response)
            } catch {
                if (
                    detailRequestRef.current !== requestId
                ) {
                    return
                }

                setDetailError(
                    "No se pudo obtener el detalle del pedido.",
                )
            } finally {
                if (
                    detailRequestRef.current === requestId
                ) {
                    setIsDetailLoading(false)
                }
            }
        },
        [],
    )

    async function handleStatusChange(
        order: OrderRecord,
        status: OrderStatus,
    ) {
        if (updatingOrderId) {
            return
        }

        try {
            setUpdatingOrderId(order.id)

            const response = await updateOrder(order.id, {
                status,
            })

            replaceUpdatedOrder(
                order.status,
                response,
            )

            const message =
                status === "COMPLETED"
                    ? "El pedido se marcó como entregado."
                    : "El pedido avanzó al siguiente estado."

            setMessageState({
                isOpen: true,
                type: "success",
                title: "Estado actualizado",
                message,
            })
        } catch {
            setMessageState({
                isOpen: true,
                type: "error",
                title: "No se pudo actualizar",
                message:
                    "Ocurrió un problema al cambiar el estado del pedido.",
            })
        } finally {
            setUpdatingOrderId(null)
        }
    }

    async function handleDeny(reason: string) {
        if (!orderToDeny || updatingOrderId) {
            return
        }

        try {
            setUpdatingOrderId(orderToDeny.id)

            const response = await cancelOrder(
                orderToDeny.id,
                reason,
            )

            replaceUpdatedOrder(
                orderToDeny.status,
                response,
            )

            setOrderToDeny(null)

            setMessageState({
                isOpen: true,
                type: "success",
                title: "Pedido denegado",
                message:
                    "El pedido se trasladó al historial con el motivo registrado.",
            })
        } catch {
            setMessageState({
                isOpen: true,
                type: "error",
                title: "No se pudo denegar",
                message:
                    "Ocurrió un problema al rechazar el pedido.",
            })

            throw new Error(
                "No se pudo denegar el pedido.",
            )
        } finally {
            setUpdatingOrderId(null)
        }
    }

    return (
        <section className="space-y-6">
            <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-sm text-alquimia-gray">
                        Alquimia CMS
                    </p>

                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-alquimia-black">
                        Pedidos
                    </h1>

                    <p className="mt-2 text-sm text-alquimia-gray">
                        Gestiona pedidos realizados desde los
                        canales de Alquimia.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate("/app/orders/scanner")
                    }
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    <QrCode className="h-4 w-4" />
                    Escanear QR
                </button>
            </header>

            <nav className="flex gap-2 border-b border-alquimia-border">
                <button
                    type="button"
                    onClick={() => setActiveView("active")}
                    className={`h-12 border-b-2 px-4 text-sm transition ${
                        activeView === "active"
                            ? "border-alquimia-black text-alquimia-black"
                            : "border-transparent text-alquimia-gray hover:text-alquimia-black"
                    }`}
                >
                    Pedidos activos ({activeOrdersTotal})
                </button>

                <button
                    type="button"
                    onClick={() =>
                        setActiveView("history")
                    }
                    className={`h-12 border-b-2 px-4 text-sm transition ${
                        activeView === "history"
                            ? "border-alquimia-black text-alquimia-black"
                            : "border-transparent text-alquimia-gray hover:text-alquimia-black"
                    }`}
                >
                    Historial ({historyOrdersTotal})
                </button>
            </nav>

            {loadError ? (
                <section className="rounded-2xl border border-alquimia-danger/30 bg-red-50 p-5">
                    <p className="text-sm text-alquimia-danger">
                        {loadError}
                    </p>

                    <button
                        type="button"
                        onClick={() => void loadOrders()}
                        className="mt-4 h-10 rounded-xl bg-alquimia-black px-4 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                    >
                        Reintentar
                    </button>
                </section>
            ) : activeView === "active" ? (
                <div className="grid min-h-[560px] overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white xl:grid-cols-3">
                    {columns.map((column) => {
                        const columnOrders =
                            getOrdersByStatus(
                                column.status,
                            )

                        return (
                            <section
                                key={column.status}
                                className="border-b border-alquimia-border p-4 last:border-b-0 xl:border-b-0 xl:border-r xl:last:border-r-0"
                            >
                                <div className="mb-4 flex items-center gap-2">
                                    <h2
                                        className={`text-base font-semibold ${column.color}`}
                                    >
                                        {column.title}
                                    </h2>

                                    <span
                                        className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold text-alquimia-white ${column.countClassName}`}
                                    >
                                        {
                                            statusTotals[
                                                column
                                                    .status
                                            ]
                                        }
                                    </span>
                                </div>

                                {isLoading ? (
                                    <div className="rounded-xl border border-alquimia-border p-4 text-sm text-alquimia-gray">
                                        Cargando pedidos...
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {columnOrders.map(
                                            (order) => {
                                                const isUpdating =
                                                    updatingOrderId ===
                                                    order.id

                                                const pickupAction =
                                                    order.fulfillmentType ===
                                                    "DELIVERY"
                                                        ? "Entrega"
                                                        : "Recoger"

                                                return (
                                                    <article
                                                        key={
                                                            order.id
                                                        }
                                                        className="rounded-xl border border-alquimia-border bg-alquimia-white p-3 shadow-sm"
                                                    >
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div>
                                                                <h3 className="text-sm font-semibold text-alquimia-black">
                                                                    {
                                                                        order.orderNumber
                                                                    }
                                                                </h3>

                                                                <p className="mt-1 text-[11px] text-alquimia-gray">
                                                                    {
                                                                        pickupAction
                                                                    }{" "}
                                                                    ·{" "}
                                                                    {formatTime(
                                                                        order.pickupRequestedAt,
                                                                    )}
                                                                </p>
                                                            </div>

                                                            <span className="shrink-0 text-[10px] text-alquimia-gray">
                                                                {formatTimeAgo(
                                                                    order.orderedAt,
                                                                )}
                                                            </span>
                                                        </div>

                                                        <p className="mt-3 truncate text-xs text-alquimia-gray">
                                                            {
                                                                order.customerName
                                                            }
                                                        </p>

                                                        <div className="mt-3 overflow-hidden rounded-lg border border-alquimia-border">
                                                            {order.items.map(
                                                                (
                                                                    item,
                                                                ) => (
                                                                    <div
                                                                        key={
                                                                            item.id
                                                                        }
                                                                        className="flex items-center justify-between border-b border-alquimia-border px-2 py-1.5 text-[11px] last:border-b-0"
                                                                    >
                                                                        <span className="min-w-0 truncate pr-2 text-alquimia-black">
                                                                            {
                                                                                item.productName
                                                                            }

                                                                            {item.variantName
                                                                                ? ` · ${item.variantName}`
                                                                                : ""}
                                                                        </span>

                                                                        <span className="font-medium text-alquimia-black">
                                                                            {
                                                                                item.quantity
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>

                                                        {hasOrderNotes(
                                                            order,
                                                        ) ? (
                                                            <div className="mt-2 rounded-lg bg-[#FBE4F5] px-2 py-1.5 text-[11px] text-alquimia-black">
                                                                <span className="font-semibold text-[#A02B86]">
                                                                    Observaciones
                                                                </span>

                                                                <p className="mt-0.5">
                                                                    Este
                                                                    pedido
                                                                    contiene
                                                                    indicaciones
                                                                    especiales.
                                                                </p>
                                                            </div>
                                                        ) : null}

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                void loadOrderDetail(
                                                                    order.id,
                                                                )
                                                            }
                                                            className="mt-3 inline-flex h-8 w-full items-center justify-center gap-2 rounded-lg border border-alquimia-border text-xs font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                                                        >
                                                            <Eye className="h-3.5 w-3.5" />
                                                            Ver
                                                            detalle
                                                        </button>

                                                        <div className="mt-2 flex gap-2">
                                                            {order.status ===
                                                            "RECEIVED" ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setOrderToDeny(
                                                                            order,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        isUpdating
                                                                    }
                                                                    className="h-8 flex-1 rounded-lg border border-alquimia-danger text-xs font-medium text-alquimia-danger transition hover:bg-alquimia-danger hover:text-alquimia-white disabled:cursor-not-allowed disabled:opacity-50"
                                                                >
                                                                    Denegar
                                                                </button>
                                                            ) : null}

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    void handleStatusChange(
                                                                        order,
                                                                        column.nextStatus,
                                                                    )
                                                                }
                                                                disabled={
                                                                    isUpdating
                                                                }
                                                                className={`h-8 flex-1 rounded-lg px-3 text-xs font-medium text-alquimia-white transition disabled:cursor-not-allowed disabled:opacity-50 ${column.actionClassName}`}
                                                            >
                                                                {isUpdating
                                                                    ? "Actualizando..."
                                                                    : column.action}
                                                            </button>
                                                        </div>
                                                    </article>
                                                )
                                            },
                                        )}

                                        {!columnOrders.length ? (
                                            <div className="rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-3 py-8 text-center text-sm text-alquimia-gray">
                                                No hay pedidos
                                                en esta
                                                columna.
                                            </div>
                                        ) : null}
                                    </div>
                                )}
                            </section>
                        )
                    })}
                </div>
            ) : (
                <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                    <header className="border-b border-alquimia-border p-5">
                        <h2 className="text-xl font-semibold text-alquimia-black">
                            Historial de pedidos
                        </h2>

                        <p className="mt-2 text-sm text-alquimia-gray">
                            Pedidos entregados y cancelados.
                        </p>
                    </header>

                    {isLoading ? (
                        <div className="p-5 text-sm text-alquimia-gray">
                            Cargando historial...
                        </div>
                    ) : historyOrders.length ? (
                        <div className="divide-y divide-alquimia-border">
                            {historyOrders.map((order) => (
                                <article
                                    key={order.id}
                                    className="grid gap-4 p-5 md:grid-cols-[1fr_1fr_140px_120px_auto] md:items-center"
                                >
                                    <div>
                                        <p className="font-medium text-alquimia-black">
                                            {
                                                order.orderNumber
                                            }
                                        </p>

                                        <p className="mt-1 text-sm text-alquimia-gray">
                                            {formatDateTime(
                                                order.orderedAt,
                                            )}
                                        </p>
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm text-alquimia-black">
                                            {
                                                order.customerName
                                            }
                                        </p>

                                        <p className="mt-1 truncate text-xs text-alquimia-gray">
                                            {
                                                order.customerEmail
                                            }
                                        </p>
                                    </div>

                                    <p className="text-sm font-medium text-alquimia-black">
                                        {formatAmount(
                                            order.total,
                                            order.currencyCode,
                                        )}
                                    </p>

                                    <span
                                        className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
                                            historyStatusClassName[
                                                order.status as
                                                    | "COMPLETED"
                                                    | "CANCELLED"
                                            ]
                                        }`}
                                    >
                                        {
                                            historyStatusLabel[
                                                order.status as
                                                    | "COMPLETED"
                                                    | "CANCELLED"
                                            ]
                                        }
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            void loadOrderDetail(
                                                order.id,
                                            )
                                        }
                                        className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-alquimia-border px-3 text-sm text-alquimia-black transition hover:bg-alquimia-soft"
                                    >
                                        <Eye className="h-4 w-4" />
                                        Ver
                                    </button>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 text-center text-sm text-alquimia-gray">
                            Todavía no existen pedidos
                            entregados o cancelados.
                        </div>
                    )}
                </section>
            )}

            {!loadError ? (
                <footer className="grid overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white sm:grid-cols-2 xl:grid-cols-5">
                    <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-r xl:border-b-0">
                        <p className="text-[11px] text-alquimia-gray">
                            Nuevos
                        </p>

                        <strong className="text-sm font-semibold text-alquimia-black">
                            {statusTotals.RECEIVED}
                        </strong>
                    </div>

                    <div className="border-b border-alquimia-border px-4 py-3 text-center xl:border-b-0 xl:border-r">
                        <p className="text-[11px] text-alquimia-gray">
                            En preparación
                        </p>

                        <strong className="text-sm font-semibold text-alquimia-black">
                            {
                                statusTotals.IN_PREPARATION
                            }
                        </strong>
                    </div>

                    <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-r xl:border-b-0">
                        <p className="text-[11px] text-alquimia-gray">
                            Listos
                        </p>

                        <strong className="text-sm font-semibold text-alquimia-black">
                            {
                                statusTotals.READY_FOR_PICKUP
                            }
                        </strong>
                    </div>

                    <div className="border-b border-alquimia-border px-4 py-3 text-center xl:border-b-0 xl:border-r">
                        <p className="text-[11px] text-alquimia-gray">
                            Entregados
                        </p>

                        <strong className="text-sm font-semibold text-alquimia-black">
                            {statusTotals.COMPLETED}
                        </strong>
                    </div>

                    <div className="px-4 py-3 text-center">
                        <p className="text-[11px] text-alquimia-gray">
                            Cancelados
                        </p>

                        <strong className="text-sm font-semibold text-alquimia-black">
                            {statusTotals.CANCELLED}
                        </strong>
                    </div>
                </footer>
            ) : null}

            <OrderDetailModal
                isOpen={Boolean(selectedOrderId)}
                order={selectedOrder}
                isLoading={isDetailLoading}
                error={detailError}
                onRetry={
                    selectedOrderId
                        ? () =>
                              void loadOrderDetail(
                                  selectedOrderId,
                              )
                        : undefined
                }
                onClose={closeDetail}
            />

            <OrderDenyModal
                isOpen={Boolean(orderToDeny)}
                order={orderToDeny}
                onClose={closeDenyModal}
                onConfirm={handleDeny}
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