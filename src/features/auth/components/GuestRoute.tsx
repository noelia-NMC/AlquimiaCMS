import type { ReactNode } from "react"
import { Navigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { useAuth } from "../context/AuthContext"

interface GuestRouteProps {
    children: ReactNode
}

export function GuestRoute({ children }: GuestRouteProps) {
    const { isAuthenticated } = useAuth()

    if (isAuthenticated) {
        return <Navigate to={APP_ROUTES.dashboard} replace />
    }

    return children
}