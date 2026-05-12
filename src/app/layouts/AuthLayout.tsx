import { Outlet } from "react-router"

export function AuthLayout() {
    return (
        <main className="relative min-h-screen overflow-hidden bg-alquimia-cream text-alquimia-black">
            <div className="pointer-events-none absolute -right-40 -top-56 h-115 w-215 rounded-[50%] border border-alquimia-black/20" />
            <div className="pointer-events-none absolute -right-56 -top-48 h-105 w-230 rounded-[50%] border border-dashed border-alquimia-black/20" />
            <div className="pointer-events-none absolute -right-20 top-20 h-80 w-180 rounded-[50%] border border-alquimia-black/10" />

            <section className="relative z-10 flex min-h-screen items-center justify-center px-6 py-10">
                <Outlet />
            </section>
        </main>
    )
}