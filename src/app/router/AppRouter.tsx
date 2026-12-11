import {
    createBrowserRouter,
    Navigate,
    RouterProvider,
} from "react-router"

import { AuthLayout } from "../layouts/AuthLayout"
import { DashboardLayout } from "../layouts/DashboardLayout"
import { APP_ROUTES } from "./routes"

import { GuestRoute } from "../../features/auth/components/GuestRoute"
import { ProtectedRoute } from "../../features/auth/components/ProtectedRoute"
import { AccessDeniedPage } from "../../features/auth/pages/AccessDeniedPage"
import { LoginPage } from "../../features/auth/pages/LoginPage"

import { DashboardPage } from "../../features/dashboard/pages/DashboardPage"
import { WelcomePage } from "../../features/dashboard/pages/WelcomePage"

import { ProductsPage } from "../../features/products/pages/ProductsPage"
import { CreateProductPage } from "../../features/products/pages/CreateProductPage"
import { EditProductPage } from "../../features/products/pages/EditProductPage"
import { ProducersPage } from "../../features/producers/pages/ProducersPage"

import { CategoriesPage } from "../../features/categories/pages/CategoriesPage"
import { CatalogCategoriesPage } from "../../features/categories/pages/CatalogCategoriesPage"
import { CreateCategoryPage } from "../../features/categories/pages/CreateCategoryPage"
import { EditCategoryPage } from "../../features/categories/pages/EditCategoryPage"

import { MediaLibraryPage } from "../../features/media-library/pages/MediaLibraryPage"

import { PagesPage } from "../../features/pages/pages/PagesPage"
import { CreatePagePage } from "../../features/pages/pages/CreatePagePage"
import { EditPagePage } from "../../features/pages/pages/EditPagePage"
import { PageBuilderPage } from "../../features/pages/pages/PageBuilderPage"
import { SectionContentPage } from "../../features/pages/pages/SectionContentPage"

import { SectionsPage } from "../../features/sections/pages/SectionsPage"
import { CreateSectionPage } from "../../features/sections/pages/CreateSectionPage"
import { EditSectionPage } from "../../features/sections/pages/EditSectionPage"

import { CardsPage } from "../../features/cards/pages/CardsPage"
import { CreateCardPage } from "../../features/cards/pages/CreateCardPage"
import { EditCardPage } from "../../features/cards/pages/EditCardPage"

import { TypeGroupsPage } from "../../features/typeGroups/pages/TypeGroupsPage"

import { WebsiteInformationPage } from "../../features/pages-content/pages/WebsiteInformationPage"
import { WebsiteBaristasPage } from "../../features/pages-content/pages/WebsiteBaristasPage"
import { WebsiteExperiencesPage } from "../../features/pages-content/pages/WebsiteExperiencesPage"
import { WebsiteMilestonesPage } from "../../features/pages-content/pages/WebsiteMilestonesPage"
import { WebsitePressPage } from "../../features/pages-content/pages/WebsitePressPage"
import { WebsiteGalleryPage } from "../../features/pages-content/pages/WebsiteGalleryPage"
import { WebsiteSubscriptionPage } from "../../features/pages-content/pages/WebsiteSubscriptionPage"
import { AcademyPage } from "../../features/activities/pages/AcademyPage"
import { EventsPage } from "../../features/activities/pages/EventsPage"

import { OrdersPage } from "../../features/orders/pages/OrdersPage"
import { OrderScannerPage } from "../../features/orders/pages/OrderScannerPage"

import { LoyaltyPage } from "../../features/loyalty/pages/LoyaltyPage"
import { CustomersPage } from "../../features/customers/pages/CustomersPage"
import { WholesalersPage } from "../../features/wholesalers/pages/WholesalersPage"

import {
    AppDashboardPage,
    AppNotificationsPage,
} from "../../features/app-content/pages/AppContentPages"

import { SettingsPage } from "../../features/settings/pages/SettingsPage"
import { UsersPage } from "../../features/users/pages/UsersPage"
import { RolesPage } from "../../features/roles/pages/RolesPage"
import { TheAlchemistPage } from "../../features/the-alchemist/pages/TheAlchemistPage"
import { FormSubmissionsPage } from "../../features/form-submissions/pages/FormSubmissionsPage"
import { OnboardingPage } from "../../features/onboarding/pages/OnboardingPage"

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
        path: "/",
        element: (
            <ProtectedRoute>
                <DashboardLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <WelcomePage />,
            },
            {
                path: "access-denied",
                element: <AccessDeniedPage />,
            },
            {
                path: "dashboard",
                element: <DashboardPage />,
            },

            {
                path: "website/information",
                element: <WebsiteInformationPage />,
            },
            {
                path: "website/information/baristas",
                element: <WebsiteBaristasPage />,
            },
            {
                path: "website/information/experiences",
                element: <WebsiteExperiencesPage />,
            },
            {
                path: "website/information/milestones",
                element: <WebsiteMilestonesPage />,
            },
            {
                path: "website/information/press",
                element: <WebsitePressPage />,
            },
            {
                path: "website/information/contact",
                element: <Navigate to={APP_ROUTES.theAlchemistContact} replace />,
            },
            {
                path: "website/information/gallery",
                element: <WebsiteGalleryPage />,
            },

            {
                path: "website/products",
                element: <CatalogCategoriesPage />,
            },
            {
                path: "website/products/category/:categoryId",
                element: <CatalogCategoriesPage />,
            },
            {
                path: "website/products/list",
                element: (
                    <Navigate
                        to={APP_ROUTES.websiteProducts}
                        replace
                    />
                ),
            },
            {
                path: "website/products/categories",
                element: (
                    <Navigate
                        to={APP_ROUTES.websiteProducts}
                        replace
                    />
                ),
            },

            {
                path: "website/producers",
                element: <ProducersPage />,
            },
            {
                path: "website/form-submissions",
                element: <FormSubmissionsPage />,
            },
            {
                path: "website/academy",
                element: <AcademyPage />,
            },
            {
                path: "website/events",
                element: <EventsPage />,
            },
            {
                path: "website/subscription",
                element: <WebsiteSubscriptionPage />,
            },
            {
                path: "website/courses",
                element: <Navigate to={APP_ROUTES.websiteAcademy} replace />,
            },

            {
                path: "pages",
                element: <PagesPage />,
            },
            {
                path: "pages/create",
                element: <CreatePagePage />,
            },
            {
                path: "pages/:id/edit",
                element: <EditPagePage />,
            },
            {
                path: "pages/:id/builder",
                element: <PageBuilderPage />,
            },
            {
                path: "pages/:pageId/sections/:sectionId/content",
                element: <SectionContentPage />,
            },

            {
                path: "sections",
                element: <SectionsPage />,
            },
            {
                path: "sections/create",
                element: <CreateSectionPage />,
            },
            {
                path: "sections/:id/edit",
                element: <EditSectionPage />,
            },

            {
                path: "cards",
                element: <CardsPage />,
            },
            {
                path: "cards/create",
                element: <CreateCardPage />,
            },
            {
                path: "cards/:id/edit",
                element: <EditCardPage />,
            },

            {
                path: "type-groups",
                element: <TypeGroupsPage />,
            },

            {
                path: "app/dashboard",
                element: <AppDashboardPage />,
            },
            {
                path: "app/onboarding",
                element: <OnboardingPage />,
            },
            {
                path: "app/orders",
                element: <OrdersPage />,
            },
            {
                path: "app/orders/scanner",
                element: <OrderScannerPage />,
            },
            {
                path: "app/loyalty",
                element: <LoyaltyPage />,
            },
            {
                path: "app/customers",
                element: <CustomersPage />,
            },
            {
                path: "app/companies",
                element: <WholesalersPage />,
            },
            {
                path: "app/notifications",
                element: <AppNotificationsPage />,
            },

            {
                path: "the-alchemist",
                element: <TheAlchemistPage />,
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
                element: <PagesPage />,
            },
            {
                path: "website-pages/create",
                element: <CreatePagePage />,
            },
            {
                path: "website-pages/:id/edit",
                element: <EditPagePage />,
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
                path: "roles",
                element: <RolesPage />,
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
