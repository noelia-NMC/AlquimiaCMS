import { Navigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { useAuth } from "../context/AuthContext"

export function DefaultAuthorizedRoute() {
    const { firstAllowedPath, isRefreshingSession } = useAuth()

    if (isRefreshingSession) {
        return null
    }

    return <Navigate to={firstAllowedPath ?? APP_ROUTES.accessDenied} replace />
}
