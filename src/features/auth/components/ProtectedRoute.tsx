import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { useAuth } from "../context/AuthContext"

interface ProtectedRouteProps {
    children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const location = useLocation()
    const { isAuthenticated } = useAuth()

    if (!isAuthenticated) {
        return <Navigate to={APP_ROUTES.login} replace state={{ from: location.pathname }} />
    }

    return children
}