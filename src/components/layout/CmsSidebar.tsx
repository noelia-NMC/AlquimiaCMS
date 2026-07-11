import { ChevronRight } from "lucide-react"
import { NavLink, useLocation, useNavigate } from "react-router"
import { APP_ROUTES } from "../../app/router/routes"
import { navigationSections } from "../../config/navigation"
import { useAuth } from "../../features/auth/context/AuthContext"
import { cn } from "../../lib/utils"
import { BrandLogo } from "../common/BrandLogo"

interface CmsSidebarProps {
    isOpen: boolean
    onClose: () => void
}

type NavigationItem = (typeof navigationSections)[number]["items"][number]

function isParentActive(pathname: string, paths: readonly string[]) {
    return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

function getChildren(item: NavigationItem) {
    return "children" in item ? item.children : undefined
}

function getItemPath(item: NavigationItem) {
    if ("to" in item && item.to) {
        return item.to
    }

    const children = getChildren(item)

    return children?.[0]?.to ?? APP_ROUTES.dashboard
}

export function CmsSidebar({ isOpen, onClose }: CmsSidebarProps) {
    const navigate = useNavigate()
    const location = useLocation()
    const { logout } = useAuth()

    function handleLogout() {
        logout()
        onClose()
        navigate(APP_ROUTES.login, { replace: true })
    }

    return (
        <aside
            className={cn(
                "fixed inset-y-0 left-0 z-50 flex w-56.5 max-w-[82vw] flex-col border-r border-alquimia-border bg-alquimia-white px-4 py-5 text-alquimia-black shadow-xl transition-transform duration-300 lg:translate-x-0",
                "[@media(max-height:760px)]:py-3",
                isOpen ? "translate-x-0" : "-translate-x-full",
            )}
        >
            <div className="flex shrink-0 justify-center pb-7 pt-1 [@media(max-height:760px)]:pb-4">
                <BrandLogo
                    variant="logotext"
                    tone="black"
                    className="w-29 [@media(max-height:760px)]:w-24"
                />
            </div>

            <nav className="flex flex-1 flex-col gap-5 overflow-visible [@media(max-height:760px)]:gap-2.5">
                {navigationSections.map((section) => (
                    <div key={section.title}>
                        <p className="px-2 text-[11px] font-medium text-alquimia-muted [@media(max-height:760px)]:text-[10px]">
                            {section.title}
                        </p>

                        <div className="mt-2 space-y-1 [@media(max-height:760px)]:mt-1 [@media(max-height:760px)]:space-y-0.5">
                            {section.items.map((item) => {
                                const Icon = item.icon
                                const children = getChildren(item)
                                const hasChildren = Boolean(children?.length)
                                const childPaths = children?.map((child) => child.to) ?? []
                                const activeByChildren = isParentActive(
                                    location.pathname,
                                    childPaths,
                                )
                                const isLogout = item.label === "Cerrar sesión"
                                const itemPath = getItemPath(item)

                                if (isLogout) {
                                    return (
                                        <button
                                            key={item.label}
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex h-9 w-full items-center gap-3 rounded-md px-2 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream [@media(max-height:760px)]:h-7 [@media(max-height:760px)]:text-[12px]"
                                        >
                                            <Icon size={16} strokeWidth={1.8} />
                                            <span className="truncate">
                                                {item.label}
                                            </span>
                                        </button>
                                    )
                                }

                                if (hasChildren) {
                                    return (
                                        <div
                                            key={item.label}
                                            className="group relative"
                                        >
                                            <NavLink
                                                to={itemPath}
                                                onClick={onClose}
                                                className={({ isActive }) =>
                                                    cn(
                                                        "flex h-9 w-full items-center justify-between rounded-md px-2 text-[13px] font-medium transition [@media(max-height:760px)]:h-7 [@media(max-height:760px)]:text-[12px]",
                                                        isActive || activeByChildren
                                                            ? "bg-alquimia-black text-alquimia-white"
                                                            : "text-alquimia-black hover:bg-alquimia-cream",
                                                    )
                                                }
                                            >
                                                <span className="flex min-w-0 items-center gap-3">
                                                    <Icon
                                                        size={16}
                                                        strokeWidth={1.8}
                                                    />
                                                    <span className="truncate">
                                                        {item.label}
                                                    </span>
                                                </span>

                                                <ChevronRight
                                                    size={14}
                                                    strokeWidth={1.8}
                                                />
                                            </NavLink>

                                            <div className="invisible absolute left-[calc(100%+16px)] top-0 z-50 min-w-54.5 -translate-x-1 border border-alquimia-border bg-alquimia-white py-2 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:translate-x-0 group-hover:opacity-100 [@media(max-height:760px)]:py-1">
                                                <div className="absolute -left-4 top-0 h-full w-4" />

                                                {children?.map((child) => (
                                                    <NavLink
                                                        key={child.to}
                                                        to={child.to}
                                                        onClick={onClose}
                                                        className={({ isActive }) =>
                                                            cn(
                                                                "flex h-9 items-center gap-3 px-4 text-[13px] font-medium transition [@media(max-height:760px)]:h-7 [@media(max-height:760px)]:text-[12px]",
                                                                isActive
                                                                    ? "bg-alquimia-cream text-alquimia-black"
                                                                    : "text-alquimia-black hover:bg-alquimia-cream",
                                                            )
                                                        }
                                                    >
                                                        <span className="text-[15px] leading-none">
                                                            ↳
                                                        </span>
                                                        <span>{child.label}</span>
                                                    </NavLink>
                                                ))}
                                            </div>
                                        </div>
                                    )
                                }

                                return (
                                    <NavLink
                                        key={itemPath}
                                        to={itemPath}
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
                                        <Icon size={16} strokeWidth={1.8} />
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