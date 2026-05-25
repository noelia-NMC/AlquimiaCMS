import {
    Bell,
    BookOpen,
    Building2,
    DollarSign,
    FileText,
    Gauge,
    Gift,
    Info,
    LayoutDashboard,
    LogOut,
    Package,
    ShoppingCart,
    Star,
    Users,
} from "lucide-react"
import { APP_ROUTES } from "../app/router/routes"

export interface NavigationChildItem {
    label: string
    to: string
}

export interface NavigationItem {
    label: string
    to?: string
    icon: typeof LayoutDashboard
    children?: NavigationChildItem[]
}

export interface NavigationSection {
    title: string
    items: NavigationItem[]
}

export const navigationSections: NavigationSection[] = [
    {
        title: "Página web",
        items: [
            {
                label: "Dashboard",
                to: APP_ROUTES.dashboard,
                icon: LayoutDashboard,
            },
            {
                label: "Páginas",
                to: APP_ROUTES.pages,
                icon: FileText,
            },
            {
                label: "Información general",
                to: APP_ROUTES.websiteInformation,
                icon: Info,
                children: [
                    {
                        label: "Baristas",
                        to: APP_ROUTES.websiteBaristas,
                    },
                    {
                        label: "Experiencias",
                        to: APP_ROUTES.websiteExperiences,
                    },
                    {
                        label: "Hitos",
                        to: APP_ROUTES.websiteMilestones,
                    },
                    {
                        label: "Prensa",
                        to: APP_ROUTES.websitePress,
                    },
                    {
                        label: "Contacto",
                        to: APP_ROUTES.websiteContact,
                    },
                    {
                        label: "Galería",
                        to: APP_ROUTES.websiteGallery,
                    },
                ],
            },
            {
                label: "Productos",
                to: APP_ROUTES.websiteProducts,
                icon: Package,
                children: [
                    {
                        label: "Cafés",
                        to: APP_ROUTES.websiteProductCoffees,
                    },
                    {
                        label: "General",
                        to: APP_ROUTES.websiteProductGeneral,
                    },
                ],
            },
            {
                label: "Productores",
                to: APP_ROUTES.websiteProducers,
                icon: Users,
            },
            {
                label: "Suscripción",
                to: APP_ROUTES.websiteSubscription,
                icon: DollarSign,
            },
            {
                label: "Cursos",
                to: APP_ROUTES.websiteCourses,
                icon: BookOpen,
            },
        ],
    },
    {
        title: "App",
        items: [
            {
                label: "Dashboard",
                to: APP_ROUTES.appDashboard,
                icon: Gauge,
            },
            {
                label: "Pedidos",
                to: APP_ROUTES.appOrders,
                icon: ShoppingCart,
            },
            {
                label: "Loyalty",
                to: APP_ROUTES.appLoyalty,
                icon: Star,
            },
            {
                label: "Clientes",
                to: APP_ROUTES.appCustomers,
                icon: Users,
            },
            {
                label: "Empresas",
                to: APP_ROUTES.appCompanies,
                icon: Building2,
            },
            {
                label: "Notificaciones",
                to: APP_ROUTES.appNotifications,
                icon: Bell,
            },
        ],
    },
    {
        title: "General",
        items: [
            {
                label: "Usuarios",
                to: APP_ROUTES.users,
                icon: Users,
            },
            {
                label: "The Alchemist",
                to: APP_ROUTES.theAlchemist,
                icon: Gift,
            },
            {
                label: "Cerrar sesión",
                icon: LogOut,
            },
        ],
    },
]