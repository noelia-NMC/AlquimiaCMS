import { useEffect, useMemo, useState } from "react"
import { QrCode } from "lucide-react"
import { useNavigate } from "react-router"
import { getMockOrders, updateMockOrderStatus } from "../services/ordersMockService"
import type { OrderRecord, OrderStatus } from "../types/order.types"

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
        actionClassName: "bg-[#A02B86] hover:bg-[#8D2576]",
        nextStatus: "accepted",
    },
    {
        status: "accepted",
        title: "Aceptados",
        color: "text-[#E8A300]",
        countClassName: "bg-[#E8A300]",
        action: "Iniciar preparación",
        actionClassName: "bg-[#E8A300] hover:bg-[#D19500]",
        nextStatus: "preparing",
    },
    {
        status: "preparing",
        title: "En preparación",
        color: "text-alquimia-blue",
        countClassName: "bg-alquimia-blue",
        action: "Marcar como listo",
        actionClassName: "bg-alquimia-blue hover:bg-alquimia-blue/90",
        nextStatus: "ready",
    },
    {
        status: "ready",
        title: "Listos",
        color: "text-alquimia-success",
        countClassName: "bg-alquimia-success",
        action: "Marcar como entregado",
        actionClassName: "bg-alquimia-success hover:bg-alquimia-success/90",
        nextStatus: "delivered",
    },
]

export function OrdersManagementPage() {
    const navigate = useNavigate()
    const [orders, setOrders] = useState<OrderRecord[]>([])
    const [isLoading, setIsLoading] = useState(true)

    async function loadOrders() {
        setIsLoading(true)

        try {
            const response = await getMockOrders()
            setOrders(response)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadOrders()
    }, [])

    const activeOrders = useMemo(() => {
        return orders.filter((order) => {
            return order.status !== "delivered" && order.status !== "denied"
        })
    }, [orders])

    const todayOrders = orders.filter((order) => order.status !== "denied").length

    function getOrdersByStatus(status: OrderStatus) {
        return activeOrders.filter((order) => order.status === status)
    }

    async function handleStatusChange(orderId: string, status: OrderStatus) {
        const response = await updateMockOrderStatus(orderId, status)
        setOrders(response)
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="text-sm font-medium text-alquimia-muted">
                        Alquimia CMS
                    </p>

                    <h2 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-alquimia-black">
                        Pedidos
                    </h2>

                    <p className="mt-2 text-sm text-alquimia-muted">
                        Gestiona pedidos realizados desde la aplicación.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/app/orders/scanner")}
                    className="inline-flex h-10 items-center justify-center gap-2 bg-alquimia-black px-4 text-sm font-medium text-white transition hover:bg-alquimia-black/90"
                >
                    <QrCode size={16} />
                    Escanear QR
                </button>
            </div>

            <div className="grid min-h-[560px] border border-alquimia-border bg-white xl:grid-cols-4">
                {columns.map((column) => {
                    const columnOrders = getOrdersByStatus(column.status)

                    return (
                        <div
                            key={column.status}
                            className="border-b border-alquimia-border p-4 last:border-b-0 xl:border-b-0 xl:border-r xl:last:border-r-0"
                        >
                            <div className="mb-4 flex items-center gap-2">
                                <h3 className={`text-base font-semibold ${column.color}`}>
                                    {column.title}
                                </h3>

                                <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold text-white ${column.countClassName}`}>
                                    {columnOrders.length}
                                </span>
                            </div>

                            {isLoading ? (
                                <div className="border border-alquimia-border bg-white p-4 text-sm text-alquimia-muted">
                                    Cargando pedidos...
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {columnOrders.map((order, index) => (
                                        <article
                                            key={`${order.id}-${index}`}
                                            className="border border-alquimia-border bg-white p-3 shadow-[0_10px_24px_rgba(40,40,39,0.06)]"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <h4 className="text-sm font-semibold text-alquimia-black">
                                                        {order.id}
                                                    </h4>

                                                    <p className="mt-1 text-[11px] text-alquimia-muted">
                                                        Recoger · {order.pickupTime}
                                                    </p>
                                                </div>

                                                <span className="shrink-0 text-[10px] text-alquimia-muted">
                                                    {order.timeAgo}
                                                </span>
                                            </div>

                                            <div className="mt-3 border border-alquimia-border">
                                                {order.items.map((item) => (
                                                    <div
                                                        key={item.name}
                                                        className="flex items-center justify-between border-b border-alquimia-border px-2 py-1.5 text-[11px] last:border-b-0"
                                                    >
                                                        <span className="text-alquimia-black">
                                                            {item.name}
                                                        </span>

                                                        <span className="font-medium text-alquimia-black">
                                                            {item.quantity}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            {order.note && (
                                                <div className="mt-2 bg-[#FBE4F5] px-2 py-1.5 text-[11px] text-alquimia-black">
                                                    <span className="font-semibold text-[#A02B86]">
                                                        Nota
                                                    </span>

                                                    <p className="mt-0.5 line-clamp-2">
                                                        {order.note}
                                                    </p>
                                                </div>
                                            )}

                                            <div className="mt-3 flex gap-2">
                                                {order.status === "new" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => void handleStatusChange(order.id, "denied")}
                                                        className="h-8 flex-1 border border-alquimia-danger text-xs font-medium text-alquimia-danger transition hover:bg-alquimia-danger hover:text-white"
                                                    >
                                                        Denegar
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => void handleStatusChange(order.id, column.nextStatus)}
                                                    className={`h-8 flex-1 px-3 text-xs font-medium text-white transition ${column.actionClassName}`}
                                                >
                                                    {column.action}
                                                </button>
                                            </div>
                                        </article>
                                    ))}

                                    {!columnOrders.length && (
                                        <div className="border border-dashed border-alquimia-border bg-alquimia-soft px-3 py-8 text-center text-sm text-alquimia-muted">
                                            No hay pedidos en esta columna.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            <div className="grid border border-alquimia-border bg-white sm:grid-cols-2 xl:grid-cols-5">
                <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-r xl:border-b-0">
                    <p className="text-[11px] text-alquimia-muted">Pedidos hoy</p>
                    <strong className="text-sm font-semibold text-alquimia-black">
                        {todayOrders}
                    </strong>
                </div>

                <div className="border-b border-alquimia-border px-4 py-3 text-center xl:border-b-0 xl:border-r">
                    <p className="text-[11px] text-alquimia-muted">Tiempo promedio</p>
                    <strong className="text-sm font-semibold text-alquimia-black">
                        9 minutos
                    </strong>
                </div>

                <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-r xl:border-b-0">
                    <p className="text-[11px] text-alquimia-muted">Ingresos hoy</p>
                    <strong className="text-sm font-semibold text-alquimia-black">
                        Bs. 1,840
                    </strong>
                </div>

                <div className="border-b border-alquimia-border px-4 py-3 text-center xl:border-b-0 xl:border-r">
                    <p className="text-[11px] text-alquimia-muted">Puntos escaneados</p>
                    <strong className="text-sm font-semibold text-alquimia-black">
                        8 clientes
                    </strong>
                </div>

                <div className="px-4 py-3 text-center">
                    <p className="text-[11px] text-alquimia-muted">Estado de la app</p>

                    <div className="flex items-center justify-center gap-2">
                        <strong className="text-sm font-semibold text-alquimia-black">
                            Activa
                        </strong>

                        <span className="h-2 w-2 rounded-full bg-alquimia-success" />
                    </div>
                </div>
            </div>
        </section>
    )
}