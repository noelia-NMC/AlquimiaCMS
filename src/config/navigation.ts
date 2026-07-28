import {
    Building2,
    FileText,
    FlaskConical,
    Grid3X3,
    Layers3,
    LayoutDashboard,
    LogOut,
    Package,
    ShoppingBag,
    ShieldCheck,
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
                icon: Layers3,
                to: APP_ROUTES.typeGroups,
                permission: {
                    paths: ["/type-groups", "/web/type-groups", "/website/type-groups"],
                    titles: ["Type Groups", "Grupos de tipos"],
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
        ],
    },
    {
        title: "App",
        items: [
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
                label: "Empresas",
                icon: Building2,
                to: APP_ROUTES.appCompanies,
                permission: {
                    paths: ["/app/companies", "/companies"],
                    titles: ["Empresas", "Companies"],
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
                    paths: ["/the-alchemist", "/alchemist", "/settings/alchemist"],
                    titles: ["The Alchemist", "Alchemist"],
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
