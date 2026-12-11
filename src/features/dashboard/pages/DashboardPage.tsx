import {
    ArrowRight,
    CalendarDays,
    ChevronDown,
    CircleDollarSign,
    Clock3,
    Factory,
    Gift,
    Package,
    QrCode,
    RefreshCw,
    TicketCheck,
    TrendingUp,
    Users,
    WalletCards,
    Boxes,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react"
import { Link } from "react-router"
import { useAuth } from "../../auth/context/AuthContext"
import { getDashboardOverview } from "../services/dashboardService"
import type {
    DashboardOrderStatus,
    DashboardOverview,
    DashboardQuery,
    DashboardRange,
    DashboardRecentCustomer,
    DashboardRecentOrder,
    DashboardSummary,
    DashboardTrendPoint,
} from "../types/dashboard.types"

interface RangeOption {
    value: DashboardRange
    label: string
}

type TopProductsView = "PIE" | "BARS"

const rangeOptions: RangeOption[] = [
    { value: "TODAY", label: "Hoy" },
    { value: "YESTERDAY", label: "Ayer" },
    { value: "THIS_WEEK", label: "Esta semana" },
    { value: "LAST_7_DAYS", label: "Últimos 7 días" },
    { value: "THIS_MONTH", label: "Este mes" },
    { value: "LAST_30_DAYS", label: "Últimos 30 días" },
    { value: "THIS_YEAR", label: "Este año" },
    { value: "CUSTOM", label: "Personalizado" },
]

const emptySummary: DashboardSummary = {
    totalSales: 0,
    paidOrders: 0,
    activeOrders: 0,
    completedOrders: 0,
    averageTicket: 0,
    newCustomers: 0,
    pointsAwarded: 0,
    pointsRedeemed: 0,
}

const statusStyles: Record<string, string> = {
    RECEIVED: "bg-amber-100 text-amber-800",
    ACCEPTED: "bg-sky-100 text-sky-800",
    IN_PREPARATION: "bg-violet-100 text-violet-800",
    READY_FOR_PICKUP: "bg-emerald-100 text-emerald-800",
    COMPLETED: "bg-green-100 text-green-800",
    CANCELLED: "bg-rose-100 text-rose-800",
}

const orderStatusColors: Record<string, string> = {
    RECEIVED: "#f59e0b",
    ACCEPTED: "#0ea5e9",
    IN_PREPARATION: "#8b5cf6",
    READY_FOR_PICKUP: "#22c55e",
    COMPLETED: "#16a34a",
    CANCELLED: "#f43f5e",
}

const productColors = [
    "#ff5c5c",
    "#ff9f1c",
    "#ffd60a",
    "#2ec4b6",
    "#3a86ff",
    "#8338ec",
    "#ff4d9d",
    "#00b4d8",
]

const emptyOrderStatuses: DashboardOrderStatus[] = [
    { status: "RECEIVED", label: "Recibido", count: 0, total: 0 },
    { status: "ACCEPTED", label: "Aceptado", count: 0, total: 0 },
    { status: "IN_PREPARATION", label: "En preparación", count: 0, total: 0 },
    { status: "READY_FOR_PICKUP", label: "Listo para recoger", count: 0, total: 0 },
    { status: "COMPLETED", label: "Completado", count: 0, total: 0 },
    { status: "CANCELLED", label: "Cancelado", count: 0, total: 0 },
]

function formatCurrency(value: number) {
    const safeValue = Number.isFinite(value) ? value : 0

    return `Bs ${new Intl.NumberFormat("es-BO", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(safeValue)}`
}

function formatNumber(value: number) {
    const safeValue = Number.isFinite(value) ? value : 0
    return new Intl.NumberFormat("es-BO").format(safeValue)
}

function formatDateTime(value: string) {
    if (!value) return "Sin fecha"

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(value))
}

function formatRole(role: string) {
    return role
        .toLowerCase()
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
}

function formatCurrentDate() {
    return new Intl.DateTimeFormat("es-BO", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(new Date())
}

function buildZeroTrend(range: DashboardRange): DashboardTrendPoint[] {
    const labelsByRange: Record<DashboardRange, string[]> = {
        TODAY: ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "23:59"],
        YESTERDAY: ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "23:59"],
        THIS_WEEK: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
        LAST_7_DAYS: ["Día 1", "Día 2", "Día 3", "Día 4", "Día 5", "Día 6", "Día 7"],
        THIS_MONTH: ["Sem 1", "Sem 2", "Sem 3", "Sem 4"],
        LAST_30_DAYS: ["Inicio", "5", "10", "15", "20", "25", "Fin"],
        THIS_YEAR: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
        CUSTOM: ["Inicio", "25%", "50%", "75%", "Fin"],
    }

    return labelsByRange[range].map((label, index) => ({
        periodKey: `zero-${range}-${index}`,
        label,
        periodStart: "",
        sales: 0,
        orders: 0,
    }))
}

function KpiCard({
    label,
    value,
    helper,
    icon: Icon,
}: {
    label: string
    value: string
    helper?: string
    icon: LucideIcon
}) {
    return (
        <article className="min-w-0 rounded-2xl border border-[#dedbd5] bg-white p-4 shadow-[0_2px_8px_rgba(34,32,29,0.05)] sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8b8378]">
                        {label}
                    </p>
                    <p className="mt-2 truncate text-[22px] font-semibold tracking-[-0.035em] text-[#242321]">
                        {value}
                    </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3efe7] text-[#8b7345]">
                    <Icon size={18} strokeWidth={1.9} />
                </span>
            </div>

            {helper && (
                <p className="mt-3 text-[11px] leading-5 text-[#81796f]">
                    {helper}
                </p>
            )}
        </article>
    )
}

function SalesTrendChart({ data }: { data: DashboardTrendPoint[] }) {
    const width = 760
    const height = 260
    const left = 54
    const right = 18
    const top = 18
    const bottom = 42
    const plotWidth = width - left - right
    const plotHeight = height - top - bottom
    const maxSales = Math.max(1, ...data.map((item) => item.sales))
    const maxOrders = Math.max(1, ...data.map((item) => item.orders))
    const step = data.length > 1 ? plotWidth / (data.length - 1) : plotWidth
    const points = data.map((item, index) => ({
        x: left + (data.length === 1 ? plotWidth / 2 : index * step),
        y: top + plotHeight - (item.sales / maxSales) * plotHeight,
    }))
    const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ")
    const visibleLabelStep = Math.max(1, Math.ceil(data.length / 7))

    return (
        <div className="overflow-hidden">
            <svg
                viewBox={`0 0 ${width} ${height}`}
                className="h-auto w-full min-w-0"
                role="img"
                aria-label="Ventas y pedidos por periodo"
            >
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = top + plotHeight * ratio
                    const value = maxSales * (1 - ratio)

                    return (
                        <g key={ratio}>
                            <line
                                x1={left}
                                x2={width - right}
                                y1={y}
                                y2={y}
                                stroke="#e7e2da"
                                strokeDasharray="4 5"
                            />
                            <text
                                x={left - 8}
                                y={y + 4}
                                textAnchor="end"
                                fontSize="10"
                                fill="#948c81"
                            >
                                {value >= 1000
                                    ? `${(value / 1000).toFixed(1)}k`
                                    : Math.round(value)}
                            </text>
                        </g>
                    )
                })}

                {data.map((item, index) => {
                    const x = points[index]?.x ?? left
                    const barHeight = item.orders === 0
                        ? 0
                        : (item.orders / maxOrders) * (plotHeight * 0.72)

                    return (
                        <rect
                            key={`${item.periodKey}-bar`}
                            x={x - Math.min(14, step * 0.28)}
                            y={top + plotHeight - barHeight}
                            width={Math.min(28, step * 0.56)}
                            height={barHeight}
                            rx="5"
                            fill="#d9cfbb"
                        />
                    )
                })}

                <polyline
                    fill="none"
                    stroke="#2d2a26"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={linePoints}
                />

                {points.map((point, index) => (
                    <circle
                        key={`${data[index]?.periodKey}-point`}
                        cx={point.x}
                        cy={point.y}
                        r="4"
                        fill="#b59659"
                        stroke="#ffffff"
                        strokeWidth="2"
                    />
                ))}

                {data.map((item, index) => {
                    if (index % visibleLabelStep !== 0 && index !== data.length - 1) {
                        return null
                    }

                    return (
                        <text
                            key={`${item.periodKey}-label`}
                            x={points[index]?.x ?? left}
                            y={height - 13}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#8d857a"
                        >
                            {item.label}
                        </text>
                    )
                })}
            </svg>

            <div className="mt-2 flex items-center justify-center gap-5 text-[11px] text-[#756f66]">
                <span className="inline-flex items-center gap-2">
                    <span className="h-0.5 w-5 bg-[#2d2a26]" />
                    Ventas
                </span>
                <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-5 rounded bg-[#d9cfbb]" />
                    Pedidos
                </span>
            </div>
        </div>
    )
}

function OrdersByStatus({ data }: { data: DashboardOrderStatus[] }) {
    const maxCount = Math.max(1, ...data.map((item) => item.count))

    return (
        <div className="space-y-4">
            {data.map((item) => (
                <div key={item.status}>
                    <div className="flex items-center justify-between gap-3 text-[12px]">
                        <span className="font-medium text-[#45413c]">
                            {item.label}
                        </span>
                        <span className="font-semibold text-[#242321]">
                            {formatNumber(item.count)}
                        </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#eeeae3]">
                        <div
                            className="h-full rounded-full transition-[width] duration-300"
                            style={{
                                width: item.count === 0 ? "0%" : `${(item.count / maxCount) * 100}%`,
                                backgroundColor: orderStatusColors[item.status] ?? "#b59659",
                            }}
                        />
                    </div>
                </div>
            ))}
        </div>
    )
}

function TopProductsBars({ data }: { data: DashboardOverview["topProducts"] }) {
    const maxQuantity = Math.max(1, ...data.map((item) => item.quantitySold))

    if (data.length === 0) {
        return (
            <div className="space-y-4">
                {[0, 1, 2, 3, 4].map((item) => (
                    <div key={item}>
                        <div className="mb-2 flex items-center justify-between gap-3 text-[11px] text-[#81796f]">
                            <span>Sin producto</span>
                            <span>0 unidades</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-[#eeeae3]" />
                    </div>
                ))}
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {data.map((product, index) => (
                <div key={product.productId}>
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="truncate text-[12px] font-semibold text-[#2d2a26]">
                                {index + 1}. {product.name}
                            </p>
                            <p className="mt-1 text-[10px] text-[#81796f]">
                                {formatNumber(product.quantitySold)} unidades
                            </p>
                        </div>
                        <p className="shrink-0 text-[11px] font-semibold text-[#2d2a26]">
                            {formatCurrency(product.revenue)}
                        </p>
                    </div>
                    <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#eeeae3]">
                        <div
                            className="h-full rounded-full transition-[width] duration-300"
                            style={{
                                width: `${(product.quantitySold / maxQuantity) * 100}%`,
                                backgroundColor: productColors[index % productColors.length],
                            }}
                        />
                    </div>
                </div>
            ))}
        </div>
    )
}

function TopProductsPie({ data }: { data: DashboardOverview["topProducts"] }) {
    const size = 230
    const center = size / 2
    const radius = 78
    const strokeWidth = 34
    const circumference = 2 * Math.PI * radius
    const total = data.reduce((sum, product) => sum + product.quantitySold, 0)
    let consumed = 0

    if (data.length === 0 || total === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-2">
                <svg viewBox={`0 0 ${size} ${size}`} className="h-[220px] w-[220px]" role="img" aria-label="Productos vendidos en cero">
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="none"
                        stroke="#eeeae3"
                        strokeWidth={strokeWidth}
                    />
                    <text x={center} y={center - 2} textAnchor="middle" fontSize="28" fontWeight="700" fill="#2d2a26">
                        0
                    </text>
                    <text x={center} y={center + 20} textAnchor="middle" fontSize="11" fill="#81796f">
                        unidades
                    </text>
                </svg>
            </div>
        )
    }

    return (
        <div className="grid items-center gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
            <div className="flex justify-center">
                <svg viewBox={`0 0 ${size} ${size}`} className="h-[220px] w-[220px] -rotate-90" role="img" aria-label="Distribución de productos más vendidos">
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="none"
                        stroke="#eeeae3"
                        strokeWidth={strokeWidth}
                    />
                    {data.map((product, index) => {
                        const fraction = product.quantitySold / total
                        const segmentLength = fraction * circumference
                        const dashOffset = -consumed * circumference
                        consumed += fraction

                        return (
                            <circle
                                key={product.productId}
                                cx={center}
                                cy={center}
                                r={radius}
                                fill="none"
                                stroke={productColors[index % productColors.length]}
                                strokeWidth={strokeWidth}
                                strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                                strokeDashoffset={dashOffset}
                                strokeLinecap="butt"
                            />
                        )
                    })}
                    <g className="rotate-90 origin-center">
                        <text x={center} y={center - 2} textAnchor="middle" fontSize="28" fontWeight="700" fill="#2d2a26">
                            {formatNumber(total)}
                        </text>
                        <text x={center} y={center + 20} textAnchor="middle" fontSize="11" fill="#81796f">
                            unidades
                        </text>
                    </g>
                </svg>
            </div>

            <div className="space-y-3">
                {data.map((product, index) => (
                    <div key={product.productId} className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                            <span
                                className="h-3 w-3 shrink-0 rounded-full"
                                style={{ backgroundColor: productColors[index % productColors.length] }}
                            />
                            <span className="truncate text-[11px] font-medium text-[#45413c]">
                                {product.name}
                            </span>
                        </div>
                        <span className="shrink-0 text-[11px] font-semibold text-[#242321]">
                            {formatNumber(product.quantitySold)}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    )
}

function RecentOrderItem({ order }: { order: DashboardRecentOrder }) {
    return (
        <Link
            to="/app/orders"
            className="flex items-center justify-between gap-4 border-b border-[#ece8e1] py-3 last:border-b-0"
        >
            <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-[#2d2a26]">
                    {order.orderNumber}
                </p>
                <p className="mt-1 truncate text-[11px] text-[#81796f]">
                    {order.customerName} · {formatDateTime(order.orderedAt)}
                </p>
            </div>
            <div className="shrink-0 text-right">
                <p className="text-[12px] font-semibold text-[#2d2a26]">
                    {formatCurrency(order.total)}
                </p>
                <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold ${statusStyles[order.status] ?? "bg-stone-100 text-stone-700"}`}>
                    {order.statusLabel}
                </span>
            </div>
        </Link>
    )
}

function RecentCustomerItem({ customer }: { customer: DashboardRecentCustomer }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-[#ece8e1] py-3 last:border-b-0">
            <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-[#2d2a26]">
                    {customer.fullName}
                </p>
                <p className="mt-1 truncate text-[11px] text-[#81796f]">
                    {customer.email}
                </p>
            </div>
            <div className="shrink-0 text-right">
                <p className="text-[10px] font-semibold text-[#806a3e]">
                    {customer.customerCode}
                </p>
                <p className="mt-1 text-[10px] text-[#81796f]">
                    {formatDateTime(customer.createdAt)}
                </p>
            </div>
        </div>
    )
}

interface QuickAccessItem {
    label: string
    path: string
    icon: LucideIcon
}

const quickAccessItems: QuickAccessItem[] = [
    { label: "Pedidos", path: "/app/orders", icon: Package },
    { label: "Loyalty", path: "/app/loyalty", icon: Gift },
    { label: "Escanear QR", path: "/app/orders/scanner", icon: QrCode },
    { label: "Clientes", path: "/app/customers", icon: Users },
    { label: "Productos", path: "/app/products", icon: Boxes },
    { label: "Productores", path: "/app/producers", icon: Factory },
]

export function DashboardPage() {
    const { user, canAccess } = useAuth()
    const [overview, setOverview] = useState<DashboardOverview | null>(null)
    const [selectedRange, setSelectedRange] = useState<DashboardRange>("LAST_30_DAYS")
    const [from, setFrom] = useState("")
    const [to, setTo] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState("")
    const [customError, setCustomError] = useState("")
    const [topProductsView, setTopProductsView] = useState<TopProductsView>("BARS")

    const displayName = user?.fullName?.trim() || user?.username?.trim() || "Usuario"
    const primaryRole = user?.roles?.[0] || user?.role || "Usuario"
    const summary = overview?.summary ?? emptySummary

    const trendData = useMemo(() => {
        const backendData = overview?.salesTrend ?? []
        return backendData.length > 0 ? backendData : buildZeroTrend(selectedRange)
    }, [overview?.salesTrend, selectedRange])

    const orderStatusData = useMemo(() => {
        const backendData = overview?.ordersByStatus ?? []
        return backendData.length > 0 ? backendData : emptyOrderStatuses
    }, [overview?.ordersByStatus])

    const loadDashboard = useCallback(async (query: DashboardQuery) => {
        setIsLoading(true)
        setError("")

        try {
            const data = await getDashboardOverview(query)
            setOverview(data)
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "No se pudo cargar el Dashboard.",
            )
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        void loadDashboard({ range: "LAST_30_DAYS" })
    }, [loadDashboard])

    const handleRangeChange = (range: DashboardRange) => {
        setSelectedRange(range)
        setCustomError("")

        if (range !== "CUSTOM") {
            setFrom("")
            setTo("")
            void loadDashboard({ range })
        }
    }

    const handleCustomSearch = () => {
        if (!from || !to) {
            setCustomError("Selecciona la fecha inicial y final.")
            return
        }

        if (from > to) {
            setCustomError("La fecha inicial no puede ser posterior a la fecha final.")
            return
        }

        setCustomError("")
        void loadDashboard({ range: "CUSTOM", from, to })
    }

    const activeRangeLabel = rangeOptions.find((item) => item.value === selectedRange)?.label
        ?? "Últimos 30 días"

    return (
        <main className="space-y-5 pb-8 font-alquimia-sans">
            <section className="rounded-3xl border border-[#dedbd5] bg-[#f6f3ed] px-5 py-5 shadow-[0_3px_14px_rgba(34,32,29,0.05)] sm:px-6 lg:px-7">
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[#a68b55]">
                            Dashboard
                        </p>
                        <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.035em] text-[#242321] sm:text-[32px]">
                            Hola, {displayName}
                        </h1>
                        <p className="mt-2 text-[12px] text-[#766f65]">
                            {formatRole(primaryRole)} · {activeRangeLabel}
                        </p>
                        <p className="mt-1 capitalize text-[11px] text-[#8d857a]">
                            {formatCurrentDate()}
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center xl:justify-end">
                        <label className="relative min-w-[190px]">
                            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8d857a]" size={16} />
                            <select
                                value={selectedRange}
                                onChange={(event) => handleRangeChange(event.target.value as DashboardRange)}
                                className="h-11 w-full appearance-none rounded-xl border border-[#d8d2c9] bg-white pl-10 pr-9 text-[12px] font-medium text-[#38342f] outline-none transition focus:border-[#b59659]"
                            >
                                {rangeOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8d857a]" size={15} />
                        </label>

                        <button
                            type="button"
                            onClick={() => {
                                if (selectedRange === "CUSTOM") {
                                    handleCustomSearch()
                                    return
                                }

                                void loadDashboard({ range: selectedRange })
                            }}
                            disabled={isLoading}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#242321] px-4 text-[12px] font-semibold text-white transition hover:bg-[#34312e] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />
                            Actualizar
                        </button>
                    </div>
                </div>

                {selectedRange === "CUSTOM" && (
                    <div className="mt-4 flex flex-col gap-3 border-t border-[#e0dbd2] pt-4 sm:flex-row sm:flex-wrap sm:items-end">
                        <label className="flex min-w-[180px] flex-1 flex-col gap-1.5 text-[11px] font-semibold text-[#6f685f]">
                            Fecha inicial
                            <input
                                type="date"
                                value={from}
                                onChange={(event) => setFrom(event.target.value)}
                                className="h-10 rounded-xl border border-[#d8d2c9] bg-white px-3 text-[12px] font-normal text-[#38342f] outline-none focus:border-[#b59659]"
                            />
                        </label>
                        <label className="flex min-w-[180px] flex-1 flex-col gap-1.5 text-[11px] font-semibold text-[#6f685f]">
                            Fecha final
                            <input
                                type="date"
                                value={to}
                                onChange={(event) => setTo(event.target.value)}
                                className="h-10 rounded-xl border border-[#d8d2c9] bg-white px-3 text-[12px] font-normal text-[#38342f] outline-none focus:border-[#b59659]"
                            />
                        </label>
                        <button
                            type="button"
                            onClick={handleCustomSearch}
                            className="h-10 rounded-xl border border-[#b59659] bg-white px-4 text-[12px] font-semibold text-[#745d31] transition hover:bg-[#f7f2e8]"
                        >
                            Aplicar rango
                        </button>
                        {customError && (
                            <p className="w-full text-[11px] font-medium text-rose-600">
                                {customError}
                            </p>
                        )}
                    </div>
                )}
            </section>

            {error && (
                <section className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] text-rose-700">
                    {error}
                </section>
            )}

            <section className="rounded-3xl border border-[#dedbd5] bg-white p-5 shadow-[0_3px_14px_rgba(34,32,29,0.05)] sm:p-6">
                <h2 className="text-[18px] font-semibold text-[#2d2a26]">
                    Accesos rápidos
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    {quickAccessItems
                        .filter((item) => canAccess(item.path))
                        .map((item) => {
                            const Icon = item.icon

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#e3ded6] bg-[#faf8f4] px-3 py-4 text-center transition hover:border-[#b59659] hover:bg-[#f7f2e8]"
                                >
                                    <Icon size={19} className="text-[#8b7345]" />
                                    <span className="text-[11px] font-semibold text-[#38342f]">
                                        {item.label}
                                    </span>
                                </Link>
                            )
                        })}
                </div>
            </section>

            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
                <KpiCard
                    label="Ventas del periodo"
                    value={formatCurrency(summary.totalSales)}
                    helper={`${formatNumber(summary.paidOrders)} pedidos pagados`}
                    icon={CircleDollarSign}
                />
                <KpiCard
                    label="Pedidos activos"
                    value={formatNumber(summary.activeOrders)}
                    icon={Clock3}
                />
                <KpiCard
                    label="Pedidos completados"
                    value={formatNumber(summary.completedOrders)}
                    icon={TicketCheck}
                />
                <KpiCard
                    label="Ticket promedio"
                    value={formatCurrency(summary.averageTicket)}
                    icon={WalletCards}
                />
                <KpiCard
                    label="Clientes nuevos"
                    value={formatNumber(summary.newCustomers)}
                    icon={Users}
                />
                <KpiCard
                    label="Puntos entregados"
                    value={formatNumber(summary.pointsAwarded)}
                    helper={`${formatNumber(summary.pointsRedeemed)} puntos canjeados`}
                    icon={Gift}
                />
            </section>

            <section className="rounded-3xl border border-[#dedbd5] bg-white p-5 shadow-[0_3px_14px_rgba(34,32,29,0.05)] sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-3">
                    <h2 className="text-[18px] font-semibold text-[#2d2a26]">
                        Últimos pedidos
                    </h2>
                    {canAccess("/app/orders") && (
                        <Link
                            to="/app/orders"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#806a3e]"
                        >
                            Ver pedidos
                            <ArrowRight size={13} />
                        </Link>
                    )}
                </div>

                {(overview?.recentOrders?.length ?? 0) > 0 ? (
                    <div className="grid gap-x-8 lg:grid-cols-2">
                        {overview?.recentOrders.map((order) => (
                            <RecentOrderItem key={order.id} order={order} />
                        ))}
                    </div>
                ) : (
                    <div className="flex min-h-[110px] items-center justify-center rounded-2xl bg-[#faf9f6] text-[12px] text-[#81796f]">
                        No hay pedidos recientes
                    </div>
                )}
            </section>

            <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.7fr)]">
                <article className="rounded-3xl border border-[#dedbd5] bg-white p-5 shadow-[0_3px_14px_rgba(34,32,29,0.05)] sm:p-6">
                    <div className="mb-5 flex items-start justify-between gap-4">
                        <h2 className="text-[18px] font-semibold text-[#2d2a26]">
                            Ventas y pedidos
                        </h2>
                        <TrendingUp size={19} className="text-[#a68b55]" />
                    </div>

                    {isLoading && !overview ? (
                        <div className="flex h-[260px] items-center justify-center text-[12px] text-[#81796f]">
                            Cargando información...
                        </div>
                    ) : (
                        <SalesTrendChart data={trendData} />
                    )}
                </article>

                <article className="rounded-3xl border border-[#dedbd5] bg-white p-5 shadow-[0_3px_14px_rgba(34,32,29,0.05)] sm:p-6">
                    <div className="mb-5">
                        <h2 className="text-[18px] font-semibold text-[#2d2a26]">
                            Pedidos por estado
                        </h2>
                    </div>
                    <OrdersByStatus data={orderStatusData} />
                </article>
            </section>

            <section className="rounded-3xl border border-[#dedbd5] bg-white p-5 shadow-[0_3px_14px_rgba(34,32,29,0.05)] sm:p-6">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <h2 className="text-[18px] font-semibold text-[#2d2a26]">
                            Productos más vendidos
                        </h2>
                        <Package size={19} className="text-[#a68b55]" />
                    </div>

                    <div className="inline-flex w-fit rounded-xl border border-[#dedbd5] bg-[#f7f4ee] p-1">
                        <button
                            type="button"
                            onClick={() => setTopProductsView("BARS")}
                            className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${topProductsView === "BARS" ? "bg-white text-[#242321] shadow-sm" : "text-[#81796f]"}`}
                        >
                            Barras
                        </button>
                        <button
                            type="button"
                            onClick={() => setTopProductsView("PIE")}
                            className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${topProductsView === "PIE" ? "bg-white text-[#242321] shadow-sm" : "text-[#81796f]"}`}
                        >
                            Torta
                        </button>
                    </div>
                </div>

                {topProductsView === "BARS" ? (
                    <TopProductsBars data={overview?.topProducts ?? []} />
                ) : (
                    <TopProductsPie data={overview?.topProducts ?? []} />
                )}
            </section>

            <section className="rounded-3xl border border-[#dedbd5] bg-white p-5 shadow-[0_3px_14px_rgba(34,32,29,0.05)] sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-3">
                    <h2 className="text-[18px] font-semibold text-[#2d2a26]">
                        Clientes recientes
                    </h2>
                    {canAccess("/app/customers") && (
                        <Link
                            to="/app/customers"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#806a3e]"
                        >
                            Ver clientes
                            <ArrowRight size={13} />
                        </Link>
                    )}
                </div>

                {(overview?.recentCustomers?.length ?? 0) > 0 ? (
                    <div className="grid gap-x-8 lg:grid-cols-2">
                        {overview?.recentCustomers.map((customer) => (
                            <RecentCustomerItem
                                key={customer.customerProfileId}
                                customer={customer}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex min-h-[110px] items-center justify-center rounded-2xl bg-[#faf9f6] text-[12px] text-[#81796f]">
                        No hay clientes recientes
                    </div>
                )}
            </section>
        </main>
    )
}