import { createBrowserRouter, Navigate, RouterProvider } from "react-router"

import { AuthLayout } from "../layouts/AuthLayout"
import { DashboardLayout } from "../layouts/DashboardLayout"
import { APP_ROUTES } from "./routes"

import { GuestRoute } from "../../features/auth/components/GuestRoute"
import { ProtectedRoute } from "../../features/auth/components/ProtectedRoute"
import { AccessDeniedPage } from "../../features/auth/pages/AccessDeniedPage"
import { LoginPage } from "../../features/auth/pages/LoginPage"

import { DashboardPage } from "../../features/dashboard/pages/DashboardPage"

import { ProductsPage } from "../../features/products/pages/ProductsPage"
import { CreateProductPage } from "../../features/products/pages/CreateProductPage"
import { EditProductPage } from "../../features/products/pages/EditProductPage"

import { CategoriesPage } from "../../features/categories/pages/CategoriesPage"
import { CreateCategoryPage } from "../../features/categories/pages/CreateCategoryPage"
import { EditCategoryPage } from "../../features/categories/pages/EditCategoryPage"

import { MediaLibraryPage } from "../../features/media-library/pages/MediaLibraryPage"

import { WebsitePagesPage } from "../../features/pages-content/pages/WebsitePagesPage"
import { CreateWebsitePage } from "../../features/pages-content/pages/CreateWebsitePage"
import { EditWebsitePage } from "../../features/pages-content/pages/EditWebsitePage"
import { PageBuilderPage } from "../../features/pages-content/pages/PageBuilderPage"

import { SettingsPage } from "../../features/settings/pages/SettingsPage"
import { UsersPage } from "../../features/users/pages/UsersPage"

const router = createBrowserRouter([
    {
        element: <AuthLayout />,
        children: [
            {
                path: APP_ROUTES.login,
                element: (
                    <GuestRoute>
                        <LoginPage />
                    </GuestRoute>
                ),
            },
        ],
    },
    {
        path: APP_ROUTES.accessDenied,
        element: (
            <ProtectedRoute>
                <AccessDeniedPage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/",
        element: (
            <ProtectedRoute>
                <DashboardLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <Navigate to={APP_ROUTES.dashboard} replace />,
            },
            {
                path: "dashboard",
                element: <DashboardPage />,
            },
            {
                path: "products",
                element: <ProductsPage />,
            },
            {
                path: "products/create",
                element: <CreateProductPage />,
            },
            {
                path: "products/:id/edit",
                element: <EditProductPage />,
            },
            {
                path: "categories",
                element: <CategoriesPage />,
            },
            {
                path: "categories/create",
                element: <CreateCategoryPage />,
            },
            {
                path: "categories/:id/edit",
                element: <EditCategoryPage />,
            },
            {
                path: "media-library",
                element: <MediaLibraryPage />,
            },
            {
                path: "website-pages",
                element: <WebsitePagesPage />,
            },
            {
                path: "website-pages/create",
                element: <CreateWebsitePage />,
            },
            {
                path: "website-pages/:id/edit",
                element: <EditWebsitePage />,
            },
            {
                path: "website-pages/:id/builder",
                element: <PageBuilderPage />,
            },
            {
                path: "users",
                element: <UsersPage />,
            },
            {
                path: "settings",
                element: <SettingsPage />,
            },
        ],
    },
])

export function AppRouter() {
    return <RouterProvider router={router} />
}