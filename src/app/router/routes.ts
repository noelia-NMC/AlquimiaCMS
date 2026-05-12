export const APP_ROUTES = {
    login: "/login",
    dashboard: "/dashboard",

    products: "/products",
    createProduct: "/products/create",
    editProduct: "/products/:id/edit",

    categories: "/categories",
    createCategory: "/categories/create",
    editCategory: "/categories/:id/edit",

    mediaLibrary: "/media-library",

    websitePages: "/website-pages",
    createWebsitePage: "/website-pages/create",
    editWebsitePage: "/website-pages/:id/edit",
    pageBuilder: "/website-pages/:id/builder",

    users: "/users",
    settings: "/settings",
    accessDenied: "/access-denied",
} as const

export function buildRoute(path: string, params: Record<string, string | number>) {
    return Object.entries(params).reduce((currentPath, [key, value]) => {
        return currentPath.replace(`:${key}`, String(value))
    }, path)
}