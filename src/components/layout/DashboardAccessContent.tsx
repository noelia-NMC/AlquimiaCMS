import { Outlet } from "react-router"
import { PermissionRoute } from "../../features/auth/components/PermissionRoute"

export function DashboardAccessContent() {
    return (
        <PermissionRoute>
            <Outlet />
        </PermissionRoute>
    )
}
