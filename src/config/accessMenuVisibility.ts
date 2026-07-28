import type { CmsMenu } from "../features/roles/types/role.types"

export const CMS_MENU_SECTION_ORDER = ["Página web", "App", "General", "Otros"] as const

function normalizeMenuText(value: string | null | undefined) {
    return (value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase()
}

function resolveCmsMenuSection(menu: CmsMenu) {
    const title = normalizeMenuText(menu.title)
    const path = normalizeMenuText(menu.path)

    const generalTitles = new Set([
        "usuarios",
        "usuario",
        "roles",
        "rol",
        "the alchemist",
        "alchemist",
    ])

    const appTitles = new Set([
        "pedidos",
        "pedido",
        "loyalty",
        "clientes",
        "cliente",
        "empresas",
        "empresa",
    ])

    const websiteTitles = new Set([
        "dashboard",
        "paginas",
        "pagina",
        "secciones",
        "seccion",
        "cards",
        "card",
        "type groups",
        "type group",
        "productos",
        "producto",
        "productores",
        "productor",
    ])

    if (
        generalTitles.has(title) ||
        path === "/roles" ||
        path.startsWith("/roles/") ||
        path.startsWith("/users") ||
        path.startsWith("/usuarios") ||
        path.includes("the-alchemist")
    ) {
        return "General"
    }

    if (
        appTitles.has(title) ||
        path.startsWith("/app/orders") ||
        path.startsWith("/app/loyalty") ||
        path.startsWith("/app/customers") ||
        path.startsWith("/app/companies")
    ) {
        return "App"
    }

    if (
        websiteTitles.has(title) ||
        path.startsWith("/website") ||
        path.startsWith("/web") ||
        path.startsWith("/products") ||
        path.startsWith("/producers")
    ) {
        return "Página web"
    }

    const backendSection = normalizeMenuText(menu.section || menu.subtitle)

    if (backendSection === "app") {
        return "App"
    }

    if (backendSection === "general") {
        return "General"
    }

    if (
        backendSection === "website" ||
        backendSection === "pagina web" ||
        backendSection === "web"
    ) {
        return "Página web"
    }

    return "Otros"
}

export function isMenuVisibleInCms(menu: CmsMenu) {
    const title = normalizeMenuText(menu.title)
    const section = normalizeMenuText(menu.section)
    const path = normalizeMenuText(menu.path)

    const isSubscription =
        title === "suscripcion" ||
        title === "suscripciones" ||
        path.includes("subscription") ||
        path.includes("suscripcion")

    const isNotifications =
        title === "notificaciones" ||
        title === "notificacion" ||
        path.includes("notification") ||
        path.includes("notificacion")

    const isAppDashboard =
        title === "dashboard" &&
        (section === "app" ||
            path === "/app" ||
            path.startsWith("/app/dashboard"))

    const isLogout =
        title === "cerrar sesion" ||
        title === "logout" ||
        path === "/login" ||
        path.includes("logout") ||
        path.includes("cerrar-sesion")

    return !isSubscription && !isNotifications && !isAppDashboard && !isLogout
}

export function getVisibleCmsMenus(menus: CmsMenu[]) {
    return menus
        .filter(isMenuVisibleInCms)
        .map((menu) => {
            const section = resolveCmsMenuSection(menu)

            return {
                ...menu,
                section,
                subtitle: section,
            }
        })
        .sort((firstMenu, secondMenu) => {
            const firstSectionIndex = CMS_MENU_SECTION_ORDER.indexOf(
                firstMenu.section as (typeof CMS_MENU_SECTION_ORDER)[number],
            )
            const secondSectionIndex = CMS_MENU_SECTION_ORDER.indexOf(
                secondMenu.section as (typeof CMS_MENU_SECTION_ORDER)[number],
            )

            if (firstSectionIndex !== secondSectionIndex) {
                return firstSectionIndex - secondSectionIndex
            }

            if (firstMenu.sortOrder !== secondMenu.sortOrder) {
                return firstMenu.sortOrder - secondMenu.sortOrder
            }

            return firstMenu.title.localeCompare(secondMenu.title, "es")
        })
}