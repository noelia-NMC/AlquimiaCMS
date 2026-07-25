import {
    ArrowRight,
    Coins,
    QrCode,
    RefreshCw,
    ScanLine,
    TicketCheck,
    Users,
} from "lucide-react"
import type {
    LoyaltySettings,
    LoyaltyTier,
    LoyaltyTierCounts,
    LoyaltyTodaySummary,
} from "../types/loyalty.types"

interface LoyaltySummaryProps {
    totalCustomers: number
    tierCounts: LoyaltyTierCounts
    tiers: LoyaltyTier[]
    settings: LoyaltySettings | null
    todaySummary: LoyaltyTodaySummary | null
    isLoading: boolean
    error: string
    onRetry: () => void
    onOpenCustomers: () => void
    onOpenScanner: () => void
    onOpenTiers: () => void
    onOpenSettings: () => void
}

const tierStyles: Record<string, string> = {
    BRONZE: "bg-orange-100 text-orange-700",
    SILVER: "bg-zinc-100 text-zinc-700",
    GOLD: "bg-amber-100 text-amber-700",
    PLATINUM: "bg-slate-200 text-slate-700",
}

const tierLabels: Record<string, string> = {
    BRONZE: "Bronce",
    SILVER: "Plata",
    GOLD: "Oro",
    PLATINUM: "Platino",
}

function formatDateTime(value: string | null | undefined) {
    if (!value) return "Sin registros todavía"

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return value

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date)
}

export function LoyaltySummary({
    totalCustomers,
    tierCounts,
    tiers,
    settings,
    todaySummary,
    isLoading,
    error,
    onRetry,
    onOpenCustomers,
    onOpenScanner,
    onOpenTiers,
    onOpenSettings,
}: LoyaltySummaryProps) {
    const stats = [
        {
            label: "Clientes registrados",
            value: totalCustomers.toLocaleString("es-BO"),
            description: "Clientes con cuenta en Alquimia",
            icon: Users,
        },
        {
            label: "Compras presenciales hoy",
            value: (todaySummary?.scansToday ?? 0).toLocaleString(
                "es-BO",
            ),
            description: "Registradas con QR o código",
            icon: ScanLine,
        },
        {
            label: "Puntos entregados hoy",
            value: (
                todaySummary?.pointsGrantedToday ?? 0
            ).toLocaleString("es-BO"),
            description: "Solo compras presenciales",
            icon: Coins,
        },
        {
            label: "Canje por Bs 1",
            value: settings
                ? `${settings.pointsPerCurrencyUnit.toLocaleString("es-BO")} pts`
                : "--",
            description: "Equivalencia vigente",
            icon: TicketCheck,
        },
    ]

    if (isLoading && !settings && tiers.length === 0) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-sm text-alquimia-gray">
                Cargando resumen de Loyalty...
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {error ? (
                <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex shrink-0 items-center gap-2 font-medium"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${
                                isLoading ? "animate-spin" : ""
                            }`}
                        />
                        Actualizar datos
                    </button>
                </div>
            ) : null}

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon

                    return (
                        <article
                            key={stat.label}
                            className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm text-alquimia-gray">
                                        {stat.label}
                                    </p>
                                    <p className="mt-3 text-2xl font-semibold text-alquimia-black">
                                        {stat.value}
                                    </p>
                                </div>
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-alquimia-black text-alquimia-white">
                                    <Icon className="h-5 w-5" />
                                </span>
                            </div>
                            <p className="mt-3 text-xs text-alquimia-gray">
                                {stat.description}
                            </p>
                        </article>
                    )
                })}
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
                <article className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                    <header className="flex flex-col gap-4 border-b border-alquimia-border p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-[0.25em] text-alquimia-gray">
                                Niveles
                            </p>
                            <h2 className="mt-2 text-xl font-semibold text-alquimia-black">
                                Distribución de clientes
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={onOpenTiers}
                            className="inline-flex items-center gap-2 text-sm font-medium text-alquimia-black"
                        >
                            Administrar
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </header>

                    {tiers.length > 0 ? (
                        <div className="grid gap-4 p-5 sm:grid-cols-2">
                            {tiers.map((tier) => {
                                const code = tier.code.toUpperCase()
                                const count = tierCounts[code] ?? 0

                                return (
                                    <div
                                        key={tier.id}
                                        className="rounded-xl border border-alquimia-border p-4"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                                    tierStyles[code] ??
                                                    "bg-alquimia-soft text-alquimia-black"
                                                }`}
                                            >
                                                {tierLabels[code] ?? tier.name}
                                            </span>
                                            <strong className="text-xl text-alquimia-black">
                                                {count.toLocaleString("es-BO")}
                                            </strong>
                                        </div>
                                        <p className="mt-3 text-sm text-alquimia-gray">
                                            Desde {tier.minLifetimePoints.toLocaleString("es-BO")} puntos acumulados
                                        </p>
                                        {!tier.isActive ? (
                                            <p className="mt-2 text-xs font-medium text-amber-700">
                                                Nivel inactivo
                                            </p>
                                        ) : null}
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="p-6 text-sm text-alquimia-gray">
                            No se pudieron mostrar los niveles. Abre la pestaña Niveles para volver a cargarlos.
                        </div>
                    )}
                </article>

                <div className="space-y-6">
                    <article className="rounded-2xl bg-alquimia-black p-5 text-alquimia-white shadow-sm">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-alquimia-white/10">
                            <QrCode className="h-5 w-5" />
                        </span>
                        <h2 className="mt-5 text-xl font-semibold">
                            Registrar compra presencial
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-alquimia-white/70">
                            Escanea el QR del cliente o escribe su código para asignarle puntos.
                        </p>
                        <button
                            type="button"
                            onClick={onOpenScanner}
                            className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-white px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                        >
                            Abrir escáner
                        </button>
                    </article>

                    <article className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.25em] text-alquimia-gray">
                            Último registro presencial
                        </p>
                        <p className="mt-3 font-medium text-alquimia-black">
                            {todaySummary?.lastCustomerName ??
                                "Sin compras presenciales"}
                        </p>
                        {todaySummary?.lastCustomerCode ? (
                            <p className="mt-1 text-xs text-alquimia-gray">
                                {todaySummary.lastCustomerCode}
                            </p>
                        ) : null}
                        <p className="mt-1 text-sm text-alquimia-gray">
                            {formatDateTime(todaySummary?.lastScanAt)}
                        </p>
                        {todaySummary?.lastPointsGranted != null ? (
                            <p className="mt-3 text-sm font-medium text-emerald-700">
                                +{todaySummary.lastPointsGranted.toLocaleString(
                                    "es-BO",
                                )} puntos
                            </p>
                        ) : null}
                    </article>
                </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
                <button
                    type="button"
                    onClick={onOpenCustomers}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-alquimia-border bg-alquimia-white p-5 text-left shadow-sm transition hover:bg-alquimia-soft"
                >
                    <span>
                        <strong className="block text-alquimia-black">
                            Ver clientes y movimientos
                        </strong>
                        <span className="mt-1 block text-sm text-alquimia-gray">
                            Consulta puntos, pedidos e historial de cada persona.
                        </span>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 text-alquimia-gray" />
                </button>

                <button
                    type="button"
                    onClick={onOpenSettings}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-alquimia-border bg-alquimia-white p-5 text-left shadow-sm transition hover:bg-alquimia-soft"
                >
                    <span>
                        <strong className="block text-alquimia-black">
                            Configurar puntos
                        </strong>
                        <span className="mt-1 block text-sm text-alquimia-gray">
                            Ajusta cuánto se gana y cuánto vale el canje.
                        </span>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 text-alquimia-gray" />
                </button>
            </section>
        </div>
    )
}
