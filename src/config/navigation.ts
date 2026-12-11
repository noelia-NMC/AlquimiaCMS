import {
    Building2,
    CalendarDays,
    FileText,
    FlaskConical,
    GraduationCap,
    Grid3X3,
    Inbox,
    Layers3,
    LayoutDashboard,
    LogOut,
    Package,
    ShoppingBag,
    ShieldCheck,
    Settings2,
    Smartphone,
    Star,
    Users,
} from "lucide-react"
import { APP_ROUTES } from "../app/router/routes"

export interface NavigationPermission {
    paths: string[]
    titles: string[]
    sections?: string[]
}

export interface NavigationItem {
    label: string
    icon: typeof LayoutDashboard
    to: string
    permission?: NavigationPermission
    isLogout?: boolean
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
                icon: LayoutDashboard,
                to: APP_ROUTES.dashboard,
                permission: {
                    paths: ["/dashboard", "/web/dashboard", "/website/dashboard"],
                    titles: ["Dashboard", "Dashboard web", "Dashboard página web"],
                    sections: ["Página web", "Pagina web", "Web"],
                },
            },
            {
                label: "Páginas",
                icon: FileText,
                to: APP_ROUTES.pages,
                permission: {
                    paths: ["/pages", "/web/pages", "/website/pages"],
                    titles: ["Páginas", "Paginas", "Pages"],
                },
            },
            {
                label: "Productos",
                icon: Package,
                to: APP_ROUTES.websiteProducts,
                permission: {
                    paths: [
                        "/website/products",
                        "/web/products",
                        "/products",
                        "/categories",
                    ],
                    titles: ["Productos", "Products", "Categorías", "Categorias"],
                },
            },
            {
                label: "Productores",
                icon: Users,
                to: APP_ROUTES.websiteProducers,
                permission: {
                    paths: ["/website/producers", "/web/producers", "/producers"],
                    titles: ["Productores", "Producers"],
                },
            },
            {
                label: "Academy",
                icon: GraduationCap,
                to: APP_ROUTES.websiteAcademy,
                permission: {
                    paths: [
                        "/website/academy",
                        "/web/academy",
                        "/academy",
                        "/cms/site/activities",
                    ],
                    titles: ["Academy", "Academia", "Cursos", "Curso"],
                    sections: ["Página web", "Pagina web", "Web"],
                },
            },
            {
                label: "Eventos",
                icon: CalendarDays,
                to: APP_ROUTES.websiteEvents,
                permission: {
                    paths: [
                        "/website/events",
                        "/web/events",
                        "/events",
                        "/eventos",
                        "/cms/site/activities",
                    ],
                    titles: ["Eventos", "Evento", "Events", "Event"],
                    sections: ["Página web", "Pagina web", "Web"],
                },
            },
            {
                label: "Formularios WEB",
                icon: Inbox,
                to: APP_ROUTES.websiteFormSubmissions,
                permission: {
                    paths: [
                        "/website/form-submissions",
                        "/web/form-submissions",
                        "/form-submissions",
                        "/cms/site/form-submissions",
                    ],
                    titles: [
                        "Formularios WEB",
                        "Formularios",
                        "Recepción de formularios",
                        "Solicitudes WEB",
                    ],
                    sections: ["Página web", "Pagina web", "Web"],
                },
            },
        ],
    },
    {
        title: "Settings",
        items: [
            {
                label: "Secciones",
                icon: Layers3,
                to: APP_ROUTES.sections,
                permission: {
                    paths: ["/sections", "/web/sections", "/website/sections"],
                    titles: ["Secciones", "Sections"],
                },
            },
            {
                label: "Cards",
                icon: Grid3X3,
                to: APP_ROUTES.cards,
                permission: {
                    paths: ["/cards", "/web/cards", "/website/cards"],
                    titles: ["Cards", "Tarjetas"],
                },
            },
            {
                label: "Type Groups",
                icon: Settings2,
                to: APP_ROUTES.typeGroups,
                permission: {
                    paths: ["/type-groups", "/web/type-groups", "/website/type-groups"],
                    titles: ["Type Groups", "Grupos de tipos"],
                },
            },
        ],
    },
    {
        title: "App",
        items: [
            {
                label: "Onboarding APP",
                icon: Smartphone,
                to: APP_ROUTES.appOnboarding,
                permission: {
                    paths: [
                        "/app/onboarding",
                        "/onboarding",
                        "/cms/app/onboarding",
                    ],
                    titles: [
                        "Onboarding APP",
                        "Onboarding",
                        "Contenido Onboarding",
                    ],
                    sections: ["App", "Aplicación", "Aplicacion"],
                },
            },
            {
                label: "Pedidos",
                icon: ShoppingBag,
                to: APP_ROUTES.appOrders,
                permission: {
                    paths: ["/app/orders", "/orders"],
                    titles: ["Pedidos", "Orders"],
                },
            },
            {
                label: "Loyalty",
                icon: Star,
                to: APP_ROUTES.appLoyalty,
                permission: {
                    paths: ["/app/loyalty", "/loyalty"],
                    titles: ["Loyalty", "Lealtad", "Fidelización"],
                },
            },
            {
                label: "Clientes",
                icon: Users,
                to: APP_ROUTES.appCustomers,
                permission: {
                    paths: ["/app/customers", "/customers", "/clients"],
                    titles: ["Clientes", "Customers"],
                },
            },
            {
                label: "Mayoristas",
                icon: Building2,
                to: APP_ROUTES.appCompanies,
                permission: {
                    paths: ["/app/companies", "/companies"],
                    titles: ["Mayoristas", "Mayorista", "Empresas", "Empresa", "Companies"],
                },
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
                permission: {
                    paths: ["/users", "/access/users", "/cms/access/users"],
                    titles: ["Usuarios", "Users"],
                },
            },
            {
                label: "Roles",
                icon: ShieldCheck,
                to: APP_ROUTES.roles,
                permission: {
                    paths: ["/roles", "/access/roles", "/cms/access/roles"],
                    titles: ["Roles", "Rol"],
                },
            },
            {
                label: "The Alchemist",
                icon: FlaskConical,
                to: APP_ROUTES.theAlchemist,
                permission: {
                    paths: [
                        "/the-alchemist",
                        "/alchemist",
                        "/settings/alchemist",
                        "/website/information/contact",
                        "/web/contact",
                        "/cms/site/contact",
                    ],
                    titles: ["The Alchemist", "Alchemist", "Contacto", "Contacto WEB"],
                },
            },
            {
                label: "Cerrar sesión",
                icon: LogOut,
                to: APP_ROUTES.login,
                isLogout: true,
            },
        ],
    },
]
