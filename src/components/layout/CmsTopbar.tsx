import { Menu, User } from "lucide-react"
import { useLocation } from "react-router"
import { BrandLogo } from "../common/BrandLogo"
import { useAuth } from "../../features/auth/context/AuthContext"

interface CmsTopbarProps {
    onMenuClick: () => void
}

interface TopbarMeta {
    section: string
    title: string
}

function getTopbarMeta(pathname: string): TopbarMeta {
    if (pathname.startsWith("/products/create")) {
        return {
            section: "Catalog",
            title: "Create Product",
        }
    }

    if (pathname.startsWith("/products") && pathname.includes("/edit")) {
        return {
            section: "Catalog",
            title: "Edit Product",
        }
    }

    if (pathname.startsWith("/products")) {
        return {
            section: "Catalog",
            title: "Products",
        }
    }

    if (pathname.startsWith("/categories/create")) {
        return {
            section: "Catalog",
            title: "Create Category",
        }
    }

    if (pathname.startsWith("/categories") && pathname.includes("/edit")) {
        return {
            section: "Catalog",
            title: "Edit Category",
        }
    }

    if (pathname.startsWith("/categories")) {
        return {
            section: "Catalog",
            title: "Categories",
        }
    }

    if (pathname.startsWith("/media-library")) {
        return {
            section: "Assets",
            title: "Media Library",
        }
    }

    if (pathname.startsWith("/website-pages/create")) {
        return {
            section: "Website",
            title: "Create Page",
        }
    }

    if (pathname.startsWith("/website-pages") && pathname.includes("/builder")) {
        return {
            section: "Website",
            title: "Page Builder",
        }
    }

    if (pathname.startsWith("/website-pages") && pathname.includes("/edit")) {
        return {
            section: "Website",
            title: "Edit Page",
        }
    }

    if (pathname.startsWith("/website-pages")) {
        return {
            section: "Website",
            title: "Website Pages",
        }
    }

    if (pathname.startsWith("/users")) {
        return {
            section: "Administration",
            title: "Users",
        }
    }

    if (pathname.startsWith("/settings")) {
        return {
            section: "Administration",
            title: "Settings",
        }
    }

    return {
        section: "Overview",
        title: "Dashboard",
    }
}

export function CmsTopbar({ onMenuClick }: CmsTopbarProps) {
    const location = useLocation()
    const { user } = useAuth()
    const meta = getTopbarMeta(location.pathname)

    return (
        <header className="sticky top-0 z-30 border-b border-alquimia-border bg-white">
            <div className="grid h-18 grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-6 lg:px-8">
                <div className="flex min-w-0 items-center gap-4">
                    <button
                        type="button"
                        onClick={onMenuClick}
                        className="flex h-10 w-10 shrink-0 items-center justify-center border border-alquimia-border bg-white text-alquimia-black transition hover:border-alquimia-gold lg:hidden"
                        aria-label="Open sidebar"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-alquimia-gold">
                            {meta.section}
                        </p>

                        <h1 className="mt-1 truncate text-lg font-semibold tracking-[-0.03em] text-alquimia-black sm:text-xl">
                            {meta.title}
                        </h1>
                    </div>
                </div>

                <div className="flex items-center justify-center">
                    <BrandLogo
                        variant="symbol"
                        tone="black"
                        className="w-14 sm:w-15.5"
                    />
                </div>

                <div className="flex items-center justify-end gap-3">
                    <div className="hidden items-center gap-3 sm:flex">
                        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-alquimia-muted">
                            User
                        </span>

                        <span className="h-4 w-px bg-alquimia-border" />

                        <p className="max-w-45 truncate text-sm font-medium text-alquimia-black">
                            {user?.fullName ?? "Alquimia Admin"}
                        </p>
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center border border-alquimia-border text-alquimia-black">
                        <User size={16} />
                    </div>
                </div>
            </div>
        </header>
    )
}