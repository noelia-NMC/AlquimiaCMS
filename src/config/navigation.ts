import {
    Bell,
    Building2,
    FileText,
    FlaskConical,
    Grid3X3,
    Layers3,
    LayoutDashboard,
    LogOut,
    Package,
    ShoppingBag,
    Star,
    Users,
    WalletCards,
} from "lucide-react"
import { APP_ROUTES } from "../app/router/routes"

export const navigationSections = [
    {
        title: "Página web",
        items: [
            {
                label: "Dashboard",
                icon: LayoutDashboard,
                to: APP_ROUTES.dashboard,
            },
            {
                label: "Páginas",
                icon: FileText,
                to: APP_ROUTES.pages,
            },
            {
                label: "Secciones",
                icon: Layers3,
                to: APP_ROUTES.sections,
            },
            {
                label: "Cards",
                icon: Grid3X3,
                to: APP_ROUTES.cards,
            },
            {
                label: "Type Groups",
                icon: Layers3,
                to: APP_ROUTES.typeGroups,
            },
            {
                label: "Productos",
                icon: Package,
                to: APP_ROUTES.websiteProducts,
                children: [
                    {
                        label: "Productos",
                        to: APP_ROUTES.websiteProductsList,
                    },
                    {
                        label: "Categorías",
                        to: APP_ROUTES.websiteProductCategories,
                    },
                ],
            },
            {
                label: "Productores",
                icon: Users,
                to: APP_ROUTES.websiteProducers,
            },
            {
                label: "Suscripción",
                icon: WalletCards,
                to: APP_ROUTES.websiteSubscription,
            },
        ],
    },
    {
        title: "App",
        items: [
            {
                label: "Dashboard",
                icon: LayoutDashboard,
                to: APP_ROUTES.appDashboard,
            },
            {
                label: "Pedidos",
                icon: ShoppingBag,
                to: APP_ROUTES.appOrders,
            },
            {
                label: "Loyalty",
                icon: Star,
                to: APP_ROUTES.appLoyalty,
            },
            {
                label: "Clientes",
                icon: Users,
                to: APP_ROUTES.appCustomers,
            },
            {
                label: "Empresas",
                icon: Building2,
                to: APP_ROUTES.appCompanies,
            },
            {
                label: "Notificaciones",
                icon: Bell,
                to: APP_ROUTES.appNotifications,
            },
        ],
    },
    {
        title: "General",
        items: [
            {
                label: "Usuarios",
                icon: Users,
                to: APP_ROUTES.users,
            },
            {
                label: "The Alchemist",
                icon: FlaskConical,
                to: APP_ROUTES.theAlchemist,
            },
            {
                label: "Cerrar sesión",
                icon: LogOut,
                to: APP_ROUTES.login,
            },
        ],
    },
] as const