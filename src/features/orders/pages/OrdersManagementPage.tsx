import { Eye, QrCode } from "lucide-react"
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react"
import { useNavigate } from "react-router"
import { OrderDenyModal } from "../components/OrderDenyModal"
import { OrderDetailModal } from "../components/OrderDetailModal"
import { OrderMessageModal } from "../components/OrderMessageModal"
import {
    denyMockOrder,
    getMockOrders,
    updateMockOrderStatus,
} from "../services/ordersMockService"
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

const initialMessageState: MessageState = {
    isOpen: false,
    type: "success",
    title: "",
    message: "",
}

const columns: Array<{
    status: OrderStatus
    title: string
    color: string
    countClassName: string
    action: string
    actionClassName: string
    nextStatus: OrderStatus
}> = [
    {
        status: "new",
        title: "Nuevos",
        color: "text-[#A02B86]",
        countClassName: "bg-[#A02B86]",
        action: "Aceptar",
        actionClassName:
            "bg-[#A02B86] hover:bg-[#8D2576]",
        nextStatus: "accepted",
    },
    {
        status: "accepted",
        title: "Aceptados",
        color: "text-[#E8A300]",
        countClassName: "bg-[#E8A300]",
        action: "Iniciar preparación",
        actionClassName:
            "bg-[#E8A300] hover:bg-[#D19500]",
        nextStatus: "preparing",
    },
    {
        status: "preparing",
        title: "En preparación",
        color: "text-alquimia-blue",
        countClassName: "bg-alquimia-blue",
        action: "Marcar como listo",
        actionClassName:
            "bg-alquimia-blue hover:bg-alquimia-blue/90",
        nextStatus: "ready",
    },
    {
        status: "ready",
        title: "Listos",
        color: "text-alquimia-success",
        countClassName: "bg-alquimia-success",
        action: "Marcar como entregado",
        actionClassName:
            "bg-alquimia-success hover:bg-alquimia-success/90",
        nextStatus: "delivered",
    },
]

const historyStatusLabel = {
    delivered: "Entregado",
    denied: "Denegado",
}

const historyStatusClassName = {
    delivered: "bg-emerald-100 text-emerald-700",
    denied: "bg-red-100 text-red-700",
}

export function OrdersManagementPage() {
    const navigate = useNavigate()

    const [orders, setOrders] = useState<OrderRecord[]>([])
    const [activeView, setActiveView] =
        useState<OrdersView>("active")

    const [selectedOrder, setSelectedOrder] =
        useState<OrderRecord | null>(null)

    const [orderToDeny, setOrderToDeny] =
        useState<OrderRecord | null>(null)

    const [isLoading, setIsLoading] = useState(true)

    const [messageState, setMessageState] =
        useState<MessageState>(initialMessageState)

    const loadOrders = useCallback(async () => {
        try {
            setIsLoading(true)

            const response = await getMockOrders()
            setOrders(response)
        } catch {
            setMessageState({
                isOpen: true,
                type: "error",
                title: "No se pudieron cargar los pedidos",
                message:
                    "Ocurrió un problema al obtener la información.",
            })
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        loadOrders()
    }, [loadOrders])

    const activeOrders = useMemo(
        () =>
            orders.filter(
                (order) =>
                    order.status !== "delivered" &&
                    order.status !== "denied",
            ),
        [orders],
    )

    const historyOrders = useMemo(
        () =>
            orders.filter(
                (order) =>
                    order.status === "delivered" ||
                    order.status === "denied",
            ),
        [orders],
    )

    const ordersTotal = useMemo(
        () =>
            orders
                .filter((order) => order.status !== "denied")
                .reduce(
                    (total, order) => total + order.total,
                    0,
                ),
        [orders],
    )

    function getOrdersByStatus(status: OrderStatus) {
        return activeOrders.filter(
            (order) => order.status === status,
        )
    }

    const closeMessage = useCallback(() => {
        setMessageState(initialMessageState)
    }, [])

    const closeDetail = useCallback(() => {
        setSelectedOrder(null)
    }, [])

    const closeDenyModal = useCallback(() => {
        setOrderToDeny(null)
    }, [])

    async function handleStatusChange(
        orderId: string,
        status: OrderStatus,
    ) {
        try {
            const response =
                await updateMockOrderStatus(orderId, status)

            setOrders(response)

            const message =
                status === "delivered"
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
        }
    }

    async function handleDeny(reason: string) {
        if (!orderToDeny) return

        try {
            const response = await denyMockOrder(
                orderToDeny.id,
                reason,
            )

            setOrders(response)
            closeDenyModal()

            setMessageState({
                isOpen: true,
                type: "success",
                title: "Pedido denegado",
                message:
                    "El pedido se trasladó al historial con el motivo registrado.",
            })
        } catch {
            closeDenyModal()

            setMessageState({
                isOpen: true,
                type: "error",
                title: "No se pudo denegar",
                message:
                    "Ocurrió un problema al rechazar el pedido.",
            })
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
                        Gestiona pedidos realizados desde la aplicación.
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
                    Pedidos activos ({activeOrders.length})
                </button>

                <button
                    type="button"
                    onClick={() => setActiveView("history")}
                    className={`h-12 border-b-2 px-4 text-sm transition ${
                        activeView === "history"
                            ? "border-alquimia-black text-alquimia-black"
                            : "border-transparent text-alquimia-gray hover:text-alquimia-black"
                    }`}
                >
                    Historial ({historyOrders.length})
                </button>
            </nav>

            {activeView === "active" ? (
                <div className="grid min-h-[560px] overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white xl:grid-cols-4">
                    {columns.map((column) => {
                        const columnOrders =
                            getOrdersByStatus(column.status)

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
                                        {columnOrders.length}
                                    </span>
                                </div>

                                {isLoading ? (
                                    <div className="rounded-xl border border-alquimia-border p-4 text-sm text-alquimia-gray">
                                        Cargando pedidos...
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {columnOrders.map((order) => (
                                            <article
                                                key={order.id}
                                                className="rounded-xl border border-alquimia-border bg-alquimia-white p-3 shadow-sm"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <h3 className="text-sm font-semibold text-alquimia-black">
                                                            {order.id}
                                                        </h3>

                                                        <p className="mt-1 text-[11px] text-alquimia-gray">
                                                            Recoger ·{" "}
                                                            {order.pickupTime}
                                                        </p>
                                                    </div>

                                                    <span className="shrink-0 text-[10px] text-alquimia-gray">
                                                        {order.timeAgo}
                                                    </span>
                                                </div>

                                                <p className="mt-3 truncate text-xs text-alquimia-gray">
                                                    {order.customerName}
                                                </p>

                                                <div className="mt-3 overflow-hidden rounded-lg border border-alquimia-border">
                                                    {order.items.map(
                                                        (item) => (
                                                            <div
                                                                key={item.id}
                                                                className="flex items-center justify-between border-b border-alquimia-border px-2 py-1.5 text-[11px] last:border-b-0"
                                                            >
                                                                <span className="truncate pr-2 text-alquimia-black">
                                                                    {item.name}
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

                                                {order.note ? (
                                                    <div className="mt-2 rounded-lg bg-[#FBE4F5] px-2 py-1.5 text-[11px] text-alquimia-black">
                                                        <span className="font-semibold text-[#A02B86]">
                                                            Nota
                                                        </span>

                                                        <p className="mt-0.5 line-clamp-2">
                                                            {order.note}
                                                        </p>
                                                    </div>
                                                ) : null}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedOrder(
                                                            order,
                                                        )
                                                    }
                                                    className="mt-3 inline-flex h-8 w-full items-center justify-center gap-2 rounded-lg border border-alquimia-border text-xs font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    Ver detalle
                                                </button>

                                                <div className="mt-2 flex gap-2">
                                                    {order.status ===
                                                    "new" ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setOrderToDeny(
                                                                    order,
                                                                )
                                                            }
                                                            className="h-8 flex-1 rounded-lg border border-alquimia-danger text-xs font-medium text-alquimia-danger transition hover:bg-alquimia-danger hover:text-alquimia-white"
                                                        >
                                                            Denegar
                                                        </button>
                                                    ) : null}

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleStatusChange(
                                                                order.id,
                                                                column.nextStatus,
                                                            )
                                                        }
                                                        className={`h-8 flex-1 rounded-lg px-3 text-xs font-medium text-alquimia-white transition ${column.actionClassName}`}
                                                    >
                                                        {column.action}
                                                    </button>
                                                </div>
                                            </article>
                                        ))}

                                        {!columnOrders.length ? (
                                            <div className="rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-3 py-8 text-center text-sm text-alquimia-gray">
                                                No hay pedidos en esta columna.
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
                            Pedidos entregados y denegados.
                        </p>
                    </header>

                    <div className="divide-y divide-alquimia-border">
                        {historyOrders.map((order) => (
                            <article
                                key={order.id}
                                className="grid gap-4 p-5 md:grid-cols-[1fr_1fr_140px_120px_auto] md:items-center"
                            >
                                <div>
                                    <p className="font-medium text-alquimia-black">
                                        {order.id}
                                    </p>

                                    <p className="mt-1 text-sm text-alquimia-gray">
                                        {order.createdAt}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-alquimia-black">
                                        {order.customerName}
                                    </p>

                                    <p className="mt-1 text-xs text-alquimia-gray">
                                        {order.customerCode}
                                    </p>
                                </div>

                                <p className="text-sm font-medium text-alquimia-black">
                                    Bs.{" "}
                                    {order.total.toLocaleString(
                                        "es-BO",
                                    )}
                                </p>

                                <span
                                    className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
                                        historyStatusClassName[
                                            order.status as
                                                | "delivered"
                                                | "denied"
                                        ]
                                    }`}
                                >
                                    {
                                        historyStatusLabel[
                                            order.status as
                                                | "delivered"
                                                | "denied"
                                        ]
                                    }
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setSelectedOrder(order)
                                    }
                                    className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-alquimia-border px-3 text-sm text-alquimia-black transition hover:bg-alquimia-soft"
                                >
                                    <Eye className="h-4 w-4" />
                                    Ver
                                </button>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            <footer className="grid overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white sm:grid-cols-2 xl:grid-cols-5">
                <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-r xl:border-b-0">
                    <p className="text-[11px] text-alquimia-gray">
                        Pedidos registrados
                    </p>
                    <strong className="text-sm font-semibold text-alquimia-black">
                        {orders.length}
                    </strong>
                </div>

                <div className="border-b border-alquimia-border px-4 py-3 text-center xl:border-b-0 xl:border-r">
                    <p className="text-[11px] text-alquimia-gray">
                        Tiempo promedio
                    </p>
                    <strong className="text-sm font-semibold text-alquimia-black">
                        9 minutos
                    </strong>
                </div>

                <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-r xl:border-b-0">
                    <p className="text-[11px] text-alquimia-gray">
                        Importe registrado
                    </p>
                    <strong className="text-sm font-semibold text-alquimia-black">
                        Bs. {ordersTotal.toLocaleString("es-BO")}
                    </strong>
                </div>

                <div className="border-b border-alquimia-border px-4 py-3 text-center xl:border-b-0 xl:border-r">
                    <p className="text-[11px] text-alquimia-gray">
                        Pedidos activos
                    </p>
                    <strong className="text-sm font-semibold text-alquimia-black">
                        {activeOrders.length}
                    </strong>
                </div>

                <div className="px-4 py-3 text-center">
                    <p className="text-[11px] text-alquimia-gray">
                        Estado de la app
                    </p>

                    <div className="flex items-center justify-center gap-2">
                        <strong className="text-sm font-semibold text-alquimia-black">
                            Activa
                        </strong>

                        <span className="h-2 w-2 rounded-full bg-alquimia-success" />
                    </div>
                </div>
            </footer>

            <OrderDetailModal
                isOpen={Boolean(selectedOrder)}
                order={selectedOrder}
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