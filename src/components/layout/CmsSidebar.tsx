import { NavLink, useNavigate } from "react-router"
import { APP_ROUTES } from "../../app/router/routes"
import { navigationSections } from "../../config/navigation"
import { useAuth } from "../../features/auth/context/AuthContext"
import { cn } from "../../lib/utils"
import { BrandLogo } from "../common/BrandLogo"

interface CmsSidebarProps {
    isOpen: boolean
    onClose: () => void
}

export function CmsSidebar({
    isOpen,
    onClose,
}: CmsSidebarProps) {
    const navigate = useNavigate()
    const { logout } = useAuth()

    function handleLogout() {
        logout()
        onClose()
        navigate(APP_ROUTES.login, {
            replace: true,
        })
    }

    return (
        <aside
            className={cn(
                "fixed inset-y-0 left-0 z-50 flex w-56.5 max-w-[82vw] flex-col border-r border-alquimia-border bg-alquimia-white px-4 py-5 text-alquimia-black shadow-xl transition-transform duration-300 lg:translate-x-0",
                "[@media(max-height:760px)]:py-3",
                isOpen
                    ? "translate-x-0"
                    : "-translate-x-full",
            )}
        >
            <div className="flex shrink-0 justify-center pb-7 pt-1 [@media(max-height:760px)]:pb-4">
                <BrandLogo
                    variant="logotext"
                    tone="black"
                    className="w-29 [@media(max-height:760px)]:w-24"
                />
            </div>

            <nav className="flex flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden pr-1 [@media(max-height:760px)]:gap-2.5">
                {navigationSections.map((section) => (
                    <div key={section.title}>
                        <p className="px-2 text-[11px] font-medium text-alquimia-muted [@media(max-height:760px)]:text-[10px]">
                            {section.title}
                        </p>

                        <div className="mt-2 space-y-1 [@media(max-height:760px)]:mt-1 [@media(max-height:760px)]:space-y-0.5">
                            {section.items.map((item) => {
                                const Icon = item.icon
                                const isLogout =
                                    item.label === "Cerrar sesión"

                                if (isLogout) {
                                    return (
                                        <button
                                            key={item.label}
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex h-9 w-full items-center gap-3 rounded-md px-2 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream [@media(max-height:760px)]:h-7 [@media(max-height:760px)]:text-[12px]"
                                        >
                                            <Icon
                                                size={16}
                                                strokeWidth={1.8}
                                            />

                                            <span className="truncate">
                                                {item.label}
                                            </span>
                                        </button>
                                    )
                                }

                                return (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        onClick={onClose}
                                        className={({ isActive }) =>
                                            cn(
                                                "flex h-9 w-full items-center gap-3 rounded-md px-2 text-[13px] font-medium transition [@media(max-height:760px)]:h-7 [@media(max-height:760px)]:text-[12px]",
                                                isActive
                                                    ? "bg-alquimia-black text-alquimia-white"
                                                    : "text-alquimia-black hover:bg-alquimia-cream",
                                            )
                                        }
                                    >
                                        <Icon
                                            size={16}
                                            strokeWidth={1.8}
                                        />

                                        <span className="truncate">
                                            {item.label}
                                        </span>
                                    </NavLink>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </nav>
        </aside>
    )
}