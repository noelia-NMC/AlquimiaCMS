import { useState } from "react"
import { Outlet } from "react-router"
import { CmsSidebar } from "../../components/layout/CmsSidebar"
import { CmsTopbar } from "../../components/layout/CmsTopbar"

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

            <div className="min-h-screen lg:pl-72">
                <CmsTopbar onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="mx-auto w-full max-w-360 px-5 py-6 sm:px-6 lg:px-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}