import { ArrowLeft, ShieldAlert } from "lucide-react"
import { Link, useLocation } from "react-router"
import { useAuth } from "../context/AuthContext"

interface AccessDeniedLocationState {
    from?: string
}

export function AccessDeniedPage() {
    const location = useLocation()
    const { firstAllowedPath } = useAuth()
    const state = location.state as AccessDeniedLocationState | null
    const destination = firstAllowedPath ?? "/"

    return (
        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center py-8">
            <section className="w-full max-w-xl rounded-3xl border border-alquimia-border bg-white px-7 py-10 text-center shadow-sm shadow-alquimia-black/5 sm:px-10">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-alquimia-soft text-alquimia-black">
                    <ShieldAlert size={26} strokeWidth={1.8} />
                </span>

                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-alquimia-gold">
                    Acceso restringido
                </p>

                <h1 className="mt-3 text-2xl font-semibold tracking-[-0.035em] text-alquimia-black sm:text-3xl">
                    No tienes permisos para ingresar a esta sección.
                </h1>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-alquimia-muted">
                    Puedes continuar utilizando las opciones disponibles en el menú lateral según los accesos asignados a tu rol.
                </p>

                {state?.from && (
                    <p className="mt-4 break-all text-xs text-alquimia-muted">
                        Ruta solicitada: {state.from}
                    </p>
                )}

                <Link
                    to={destination}
                    replace
                    className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-semibold text-white transition hover:bg-alquimia-black/90"
                >
                    <ArrowLeft size={17} />
                    Ir a una sección permitida
                </Link>
            </section>
        </div>
    )
}