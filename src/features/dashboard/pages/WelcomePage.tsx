import {
    ArrowRight,
    Coffee,
    Gift,
    LayoutDashboard,
    Sparkles,
} from "lucide-react"
import { Link } from "react-router"
import { useAuth } from "../../auth/context/AuthContext"

function getGreeting() {
    const hour = new Date().getHours()

    if (hour < 12) return "Buenos días"
    if (hour < 19) return "Buenas tardes"
    return "Buenas noches"
}

function formatDate() {
    return new Intl.DateTimeFormat("es-BO", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date())
}

export function WelcomePage() {
    const { user, canAccess, firstAllowedPath } = useAuth()

    const dashboardAvailable = canAccess("/dashboard")
    const loyaltyAvailable = canAccess("/app/loyalty")
    const mainDestination = dashboardAvailable
        ? "/dashboard"
        : firstAllowedPath ?? "/"

    return (
        <main className="flex min-h-[calc(100vh-7rem)] items-center justify-center py-4 font-alquimia-sans">
            <section className="relative w-full overflow-hidden rounded-[28px] border border-alquimia-border bg-alquimia-white px-6 py-8 shadow-sm sm:px-9 sm:py-10 lg:px-12 lg:py-12">
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-alquimia-gold/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-alquimia-black/5 blur-3xl" />

                <div className="relative mx-auto max-w-3xl text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-alquimia-black text-alquimia-white shadow-sm">
                        <Coffee size={24} strokeWidth={1.8} />
                    </span>

                    <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-alquimia-border bg-alquimia-soft px-3 py-1.5">
                        <Sparkles size={13} className="text-alquimia-gold" />
                        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-alquimia-muted">
                            Alquimia CMS
                        </span>
                    </div>

                    <h1 className="mt-5 text-[31px] font-semibold leading-tight tracking-[-0.04em] text-alquimia-black sm:text-[39px]">
                        {getGreeting()},{" "}
                        <span className="text-alquimia-gold">
                            {user?.fullName || user?.username || "bienvenido"}
                        </span>
                    </h1>

                    <p className="mx-auto mt-4 max-w-2xl text-[13px] leading-6 text-alquimia-muted sm:text-[14px]">
                        Este es tu punto de entrada al sistema. Desde aquí puedes continuar con los módulos asignados a tu rol sin mostrar mensajes de acceso innecesarios.
                    </p>

                    <p className="mt-3 text-[12px] font-medium capitalize text-alquimia-muted">
                        {formatDate()}
                    </p>

                    <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                        <Link
                            to={mainDestination}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                        >
                            {dashboardAvailable ? (
                                <LayoutDashboard size={16} />
                            ) : (
                                <ArrowRight size={16} />
                            )}
                            {dashboardAvailable
                                ? "Ir al Dashboard"
                                : "Ir a mi módulo principal"}
                        </Link>

                        {loyaltyAvailable && (
                            <Link
                                to="/app/loyalty"
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-[13px] font-semibold text-alquimia-black transition hover:border-alquimia-gold hover:bg-alquimia-soft"
                            >
                                <Gift size={16} />
                                Ir a Loyalty
                            </Link>
                        )}
                    </div>
                </div>
            </section>
        </main>
    )
}