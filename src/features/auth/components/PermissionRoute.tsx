import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { useAuth } from "../context/AuthContext"

interface PermissionRouteProps {
    children: ReactNode
}

export function PermissionRoute({ children }: PermissionRouteProps) {
    const location = useLocation()
    const { canAccess, isRefreshingSession } = useAuth()

    if (isRefreshingSession) {
        return (
            <div className="flex min-h-[55vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3 text-center">
                    <span className="h-8 w-8 animate-spin rounded-full border-2 border-alquimia-border border-t-alquimia-black" />
                    <p className="text-sm text-alquimia-muted">Cargando tus accesos...</p>
                </div>
            </div>
        )
    }

    if (
        location.pathname === "/" ||
        location.pathname === APP_ROUTES.accessDenied
    ) {
        return children
    }

    if (!canAccess(location.pathname)) {
        return <Navigate to={APP_ROUTES.accessDenied} replace state={{ from: location.pathname }} />
    }

    return children
}