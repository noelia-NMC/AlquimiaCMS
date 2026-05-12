import { LogOut } from "lucide-react"
import { NavLink, useNavigate } from "react-router"
import { APP_ROUTES } from "../../app/router/routes"
import { BrandLogo } from "../common/BrandLogo"
import { navigationSections } from "../../config/navigation"
import { useAuth } from "../../features/auth/context/AuthContext"
import { cn } from "../../lib/utils"

interface CmsSidebarProps {
    isOpen: boolean
    onClose: () => void
}

export function CmsSidebar({ isOpen, onClose }: CmsSidebarProps) {
    const navigate = useNavigate()
    const { logout } = useAuth()

    function handleLogout() {
        logout()
        onClose()
        navigate(APP_ROUTES.login, { replace: true })
    }

    return (
        <aside
            className={cn(
                "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-alquimia-gold/20 bg-alquimia-black px-5 py-5 text-white transition-transform duration-300 lg:translate-x-0",
                isOpen ? "translate-x-0" : "-translate-x-full",
            )}
        >
            <div className="flex items-center gap-4 border-b border-white/10 pb-5">
                <div className="flex h-14 w-14 items-center justify-center border border-alquimia-gold/40 bg-white/4 p-2">
                    <BrandLogo variant="symbol" tone="gold" className="w-full" />
                </div>

                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.32em] text-white">
                        Alquimia
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-alquimia-gold">
                        CMS Panel
                    </p>
                </div>
            </div>

            <nav className="mt-7 flex flex-1 flex-col gap-7">
                {navigationSections.map((section) => (
                    <div key={section.title}>
                        <p className="px-3 text-[11px] font-medium uppercase tracking-[0.24em] text-white/40">
                            {section.title}
                        </p>

                        <div className="mt-3 space-y-1">
                            {section.items.map((item) => {
                                const Icon = item.icon

                                return (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        onClick={onClose}
                                        className={({ isActive }) =>
                                            cn(
                                                "flex items-center gap-3 px-3 py-3 text-sm font-medium transition",
                                                isActive
                                                    ? "bg-alquimia-gold text-alquimia-black"
                                                    : "text-white/70 hover:bg-white/10 hover:text-white",
                                            )
                                        }
                                    >
                                        <Icon size={18} />
                                        <span>{item.label}</span>
                                    </NavLink>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="space-y-4 border-t border-white/10 pt-5">
                

                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-12 w-full items-center justify-center gap-3 border border-white/10 bg-white/4 px-4 text-sm font-semibold text-white/75 transition hover:border-alquimia-gold/50 hover:bg-alquimia-gold hover:text-alquimia-black"
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </div>
        </aside>
    )
}