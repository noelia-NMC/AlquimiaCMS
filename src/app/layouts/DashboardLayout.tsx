import { useState } from "react"
import { Menu } from "lucide-react"
import { Outlet } from "react-router"
import { CmsSidebar } from "../../components/layout/CmsSidebar"
import { BrandLogo } from "../../components/common/BrandLogo"

export function DashboardLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    return (
        <div className="min-h-screen bg-alquimia-soft text-alquimia-black">
            <CmsSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {isSidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar overlay"
                    className="fixed inset-0 z-40 bg-alquimia-black/40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <header className="fixed left-0 top-0 z-30 flex h-20 w-full items-center justify-center bg-alquimia-soft px-5 lg:hidden">
                <button
                    type="button"
                    onClick={() => setIsSidebarOpen(true)}
                    className="absolute left-5 flex h-11 w-11 items-center justify-center rounded-full border border-alquimia-border bg-white text-alquimia-black shadow-[0_12px_30px_rgba(40,40,39,0.12)] transition hover:border-alquimia-gold"
                    aria-label="Open sidebar"
                >
                    <Menu size={20} />
                </button>

                <BrandLogo
                    variant="full"
                    tone="black"
                    className="w-33"
                />
            </header>

            <div className="min-h-screen lg:pl-56.5">
                <main className="mx-auto w-full max-w-360 px-5 py-6 pt-24 sm:px-6 lg:px-8 lg:pt-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}