import { matchPath } from "react-router"
import { navigationSections, type NavigationItem, type NavigationPermission } from "../../../config/navigation"
import type { AuthMenuItem, AuthRole } from "../types/auth.types"

const SUPER_ADMIN_ROLES = new Set(["SUPER_ADMIN", "SUPERADMIN", "ROOT"])

function normalizeText(value: string) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase()
}

export function normalizePath(value: string) {
    const cleanValue = value.trim().split("?")[0].split("#")[0]

    if (!cleanValue) {
        return "/"
    }

    const withSlash = cleanValue.startsWith("/") ? cleanValue : `/${cleanValue}`
    return withSlash.length > 1 ? withSlash.replace(/\/+$/, "") : withSlash
}

export function flattenMenus(menus: AuthMenuItem[]): AuthMenuItem[] {
    return menus.flatMap((menu) => [menu, ...flattenMenus(menu.children ?? [])])
}

export function isSuperAdmin(roles: AuthRole[]) {
    return roles.some((role) => SUPER_ADMIN_ROLES.has(role.trim().toUpperCase()))
}

function pathMatches(permissionPath: string, menuPath: string) {
    const expected = normalizePath(permissionPath)
    const received = normalizePath(menuPath)

    return (
        expected === received ||
        expected.startsWith(`${received}/`) ||
        received.startsWith(`${expected}/`)
    )
}

export function hasMenuPermission(
    menus: AuthMenuItem[],
    roles: AuthRole[],
    permission?: NavigationPermission,
) {
    if (!permission || isSuperAdmin(roles)) {
        return true
    }

    const flatMenus = flattenMenus(menus)
    const allowedTitles = permission.titles.map(normalizeText)
    const allowedSections = permission.sections?.map(normalizeText) ?? []

    return flatMenus.some((menu) => {
        const menuTitle = normalizeText(menu.title)
        const menuSection = normalizeText(menu.section || menu.subtitle || "")
        const sectionMatches = allowedSections.length === 0 || allowedSections.includes(menuSection)
        const matchesTitle = allowedTitles.includes(menuTitle) && sectionMatches
        const matchesPath = permission.paths.some((path) => pathMatches(path, menu.path))

        return matchesTitle || matchesPath
    })
}

export function getVisibleNavigation(menus: AuthMenuItem[], roles: AuthRole[]) {
    return navigationSections
        .map((section) => ({
            ...section,
            items: section.items.filter(
                (item) => item.isLogout || hasMenuPermission(menus, roles, item.permission),
            ),
        }))
        .filter((section) => section.items.length > 0)
}

const routePatterns: Array<{ pattern: string; item: NavigationItem }> = navigationSections.flatMap(
    (section) =>
        section.items
            .filter((item) => !item.isLogout)
            .flatMap((item) => {
                if (item.to === "/website/products") {
                    return [
                        { pattern: "/website/products/*", item },
                        { pattern: "/products/*", item },
                        { pattern: "/categories/*", item },
                    ]
                }

                if (item.to === "/pages") {
                    return [
                        { pattern: "/pages/*", item },
                        { pattern: "/website-pages/*", item },
                    ]
                }

                if (item.to === "/the-alchemist") {
                    return [
                        { pattern: "/the-alchemist/*", item },
                        { pattern: "/website/information/contact/*", item },
                    ]
                }

                return [{ pattern: `${item.to}/*`, item }]
            }),
)

export function canAccessRoute(pathname: string, menus: AuthMenuItem[], roles: AuthRole[]) {
    if (isSuperAdmin(roles)) {
        return true
    }

    const normalizedPath = normalizePath(pathname)
    const matchedRoute = routePatterns.find(({ pattern }) =>
        matchPath({ path: pattern, end: false }, normalizedPath),
    )

    if (!matchedRoute) {
        return false
    }

    return hasMenuPermission(menus, roles, matchedRoute.item.permission)
}

export function getFirstAllowedPath(menus: AuthMenuItem[], roles: AuthRole[]) {
    const firstItem = getVisibleNavigation(menus, roles)
        .flatMap((section) => section.items)
        .find((item) => !item.isLogout)

    return firstItem?.to ?? null
}
