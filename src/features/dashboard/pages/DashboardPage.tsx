import {
    ArrowRight,
    BarChart3,
    Coffee,
    Gift,
    Package,
    QrCode,
    ShoppingBag,
    Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router"
import { useAuth } from "../../auth/context/AuthContext"

interface DashboardAccess {
    title: string
    description: string
    path: string
    icon: LucideIcon
    iconContainerClass: string
    iconClass: string
}

const dashboardAccesses: DashboardAccess[] = [
    {
        title: "Pedidos",
        description: "Revisa pedidos nuevos y controla cada etapa de preparación.",
        path: "/app/orders",
        icon: ShoppingBag,
        iconContainerClass: "bg-amber-50",
        iconClass: "text-amber-700",
    },
    {
        title: "Loyalty",
        description: "Gestiona puntos, niveles y beneficios de los clientes.",
        path: "/app/loyalty",
        icon: Gift,
        iconContainerClass: "bg-fuchsia-50",
        iconClass: "text-fuchsia-700",
    },
    {
        title: "Escanear QR",
        description: "Registra compras presenciales y entrega puntos.",
        path: "/app/orders/scanner",
        icon: QrCode,
        iconContainerClass: "bg-emerald-50",
        iconClass: "text-emerald-700",
    },
    {
        title: "Clientes",
        description: "Consulta perfiles, niveles, puntos y actividad reciente.",
        path: "/app/customers",
        icon: Users,
        iconContainerClass: "bg-sky-50",
        iconClass: "text-sky-700",
    },
    {
        title: "Productos",
        description: "Administra productos, categorías y contenido del catálogo.",
        path: "/website/products",
        icon: Package,
        iconContainerClass: "bg-stone-100",
        iconClass: "text-stone-700",
    },
    {
        title: "Productores",
        description: "Gestiona productores e información asociada.",
        path: "/website/producers",
        icon: Coffee,
        iconContainerClass: "bg-lime-50",
        iconClass: "text-lime-700",
    },
]

const weeklyActivity = [43, 61, 53, 74, 66, 86, 72]
const weekLabels = ["L", "M", "M", "J", "V", "S", "D"]

function formatRole(role: string) {
    return role
        .toLowerCase()
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
}

function getInitials(value: string) {
    const words = value
        .trim()
        .split(/\s+/)
        .filter(Boolean)

    if (words.length === 0) {
        return "AL"
    }

    return words
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join("")
}

function AccessCard({ access }: { access: DashboardAccess }) {
    const Icon = access.icon

    return (
        <Link
            to={access.path}
            className="group flex min-h-[166px] flex-col justify-between rounded-2xl border border-[#dedbd5] bg-white p-5 shadow-[0_2px_8px_rgba(34,32,29,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c9b98f] hover:shadow-[0_8px_20px_rgba(34,32,29,0.09)]"
        >
            <div className="flex items-start justify-between gap-4">
                <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${access.iconContainerClass} ${access.iconClass}`}
                >
                    <Icon size={20} strokeWidth={1.8} />
                </span>

                <ArrowRight
                    size={17}
                    className="mt-1 text-[#9b9488] transition group-hover:translate-x-1 group-hover:text-[#242321]"
                />
            </div>

            <div className="mt-5">
                <h3 className="text-[16px] font-semibold text-[#242321]">
                    {access.title}
                </h3>
                <p className="mt-2 text-[12px] leading-5 text-[#7e766b]">
                    {access.description}
                </p>
            </div>
        </Link>
    )
}

export function DashboardPage() {
    const { user, canAccess, firstAllowedPath } = useAuth()

    const availableAccesses = dashboardAccesses.filter((access) =>
        canAccess(access.path)
    )

    const displayName =
        user?.fullName?.trim() || user?.username?.trim() || "Usuario Alquimia"
    const primaryRole = user?.roles?.[0] || user?.role || "Usuario"
    const destination = firstAllowedPath && firstAllowedPath !== "/dashboard"
        ? firstAllowedPath
        : availableAccesses[0]?.path

    return (
        <main className="space-y-6 pb-8 font-alquimia-sans">
            <section className="overflow-hidden rounded-3xl border border-[#dedbd5] bg-[#f3efe7] shadow-[0_3px_14px_rgba(34,32,29,0.06)]">
                <div className="grid gap-6 px-6 py-7 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:py-8">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#a68b55]">
                            Dashboard
                        </p>

                        <h1 className="mt-2 text-[30px] font-semibold tracking-[-0.04em] text-[#242321] sm:text-[36px]">
                            Hola, {displayName}
                        </h1>

                        <p className="mt-3 max-w-2xl text-[13px] leading-6 text-[#756d62]">
                            Revisa tus accesos principales y continúa rápidamente con las tareas disponibles para tu perfil.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 rounded-2xl border border-[#d7d0c4] bg-white/80 px-4 py-3 shadow-sm backdrop-blur-sm">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#242321] text-[13px] font-semibold text-white">
                            {getInitials(displayName)}
                        </span>

                        <div className="min-w-0">
                            <p className="max-w-[210px] truncate text-[13px] font-semibold text-[#242321]">
                                {displayName}
                            </p>
                            <p className="mt-0.5 max-w-[210px] truncate text-[11px] text-[#81796f]">
                                {user?.email || "Cuenta CMS"}
                            </p>
                            <span className="mt-2 inline-flex rounded-full bg-[#eee8dc] px-2.5 py-1 text-[10px] font-semibold text-[#7d673d]">
                                {formatRole(primaryRole)}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.5fr)]">
                <div className="rounded-3xl border border-[#dedbd5] bg-white p-5 shadow-[0_3px_14px_rgba(34,32,29,0.06)] sm:p-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#b19661]">
                                Accesos rápidos
                            </p>
                            <h2 className="mt-1 text-[22px] font-semibold tracking-[-0.025em] text-[#242321]">
                                Continúa con una tarea
                            </h2>
                            <p className="mt-1 text-[12px] leading-5 text-[#81796f]">
                                Solo se muestran los módulos habilitados para tu rol.
                            </p>
                        </div>

                        {destination && (
                            <Link
                                to={destination}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#d9d4cc] bg-[#faf9f6] px-4 text-[12px] font-semibold text-[#373431] transition hover:border-[#bda975] hover:bg-[#f4efe4]"
                            >
                                Ir al módulo principal
                                <ArrowRight size={15} />
                            </Link>
                        )}
                    </div>

                    {availableAccesses.length > 0 ? (
                        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {availableAccesses.map((access) => (
                                <AccessCard key={access.path} access={access} />
                            ))}
                        </div>
                    ) : (
                        <div className="mt-6 rounded-2xl border border-dashed border-[#d8d2c9] bg-[#faf9f6] px-6 py-10 text-center">
                            <p className="text-[15px] font-semibold text-[#242321]">
                                Tu espacio está listo
                            </p>
                            <p className="mx-auto mt-2 max-w-md text-[12px] leading-5 text-[#81796f]">
                                Los accesos asignados a tu rol aparecerán aquí automáticamente.
                            </p>
                        </div>
                    )}
                </div>

                <aside className="rounded-3xl border border-[#dedbd5] bg-white p-5 shadow-[0_3px_14px_rgba(34,32,29,0.06)] sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#b19661]">
                                Actividad
                            </p>
                            <h2 className="mt-1 text-[19px] font-semibold text-[#242321]">
                                Vista semanal
                            </h2>
                        </div>

                        <BarChart3 size={19} className="text-[#9a9287]" />
                    </div>

                    <div className="mt-7 flex h-40 items-end justify-between gap-2">
                        {weeklyActivity.map((height, index) => (
                            <div
                                key={`${height}-${index}`}
                                className="flex h-full flex-1 items-end"
                            >
                                <div
                                    className={`w-full rounded-t-md ${
                                        index === weeklyActivity.length - 1
                                            ? "bg-[#cbbb8d]"
                                            : "bg-[#dedede]"
                                    }`}
                                    style={{ height: `${height}%` }}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-3 flex justify-between text-[10px] font-medium text-[#8c8479]">
                        {weekLabels.map((label, index) => (
                            <span key={`${label}-${index}`}>{label}</span>
                        ))}
                    </div>

                    <div className="mt-6 rounded-2xl bg-[#f7f3eb] px-4 py-3">
                        <p className="text-[11px] leading-5 text-[#786f63]">
                            Este gráfico es parte de la maquetación. Podrá conectarse a métricas reales cuando exista un endpoint consolidado.
                        </p>
                    </div>
                </aside>
            </section>
        </main>
    )
}