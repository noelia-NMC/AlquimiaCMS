import { Link } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"

export function AccessDeniedPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-alquimia-soft px-6">
            <section className="w-full max-w-md rounded-4xl border border-alquimia-border bg-white p-8 text-center shadow-sm shadow-alquimia-black/5">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-alquimia-gold">
                    Access denied
                </p>

                <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-alquimia-black">
                    You do not have permission to access this section.
                </h1>

                <Link
                    to={APP_ROUTES.dashboard}
                    className="mt-6 inline-flex rounded-2xl bg-alquimia-black px-5 py-3 text-sm font-semibold text-white"
                >
                    Back to dashboard
                </Link>
            </section>
        </main>
    )
}