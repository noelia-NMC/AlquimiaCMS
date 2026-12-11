export const APP_ROUTES = {
    login: "/login",
    accessDenied: "/access-denied",

    dashboard: "/dashboard",

    websiteInformation: "/website/information",
    websiteBaristas: "/website/information/baristas",
    websiteExperiences: "/website/information/experiences",
    websiteMilestones: "/website/information/milestones",
    websitePress: "/website/information/press",
    websiteContact: "/website/information/contact",
    websiteGallery: "/website/information/gallery",

    websiteProducts: "/website/products",
    websiteProductCategoryDetail:
        "/website/products/category/:categoryId",
    websiteProductsList: "/website/products/list",
    websiteProductCategories: "/website/products/categories",

    websiteProducers: "/website/producers",
    websiteAcademy: "/website/academy",
    websiteEvents: "/website/events",
    websiteFormSubmissions: "/website/form-submissions",
    websiteSubscription: "/website/subscription",
    websiteCourses: "/website/courses",

    pages: "/pages",
    pagesCreate: "/pages/create",
    pagesEdit: "/pages/:id/edit",
    pagesBuilder: "/pages/:id/builder",
    pagesSectionContent:
        "/pages/:pageId/sections/:sectionId/content",

    sections: "/sections",
    sectionsCreate: "/sections/create",
    sectionsEdit: "/sections/:id/edit",

    cards: "/cards",
    cardsCreate: "/cards/create",
    cardsEdit: "/cards/:id/edit",

    typeGroups: "/type-groups",

    appDashboard: "/app/dashboard",
    appOnboarding: "/app/onboarding",
    appOrders: "/app/orders",
    appOrderScanner: "/app/orders/scanner",
    appLoyalty: "/app/loyalty",
    appCustomers: "/app/customers",
    appCompanies: "/app/companies",
    appNotifications: "/app/notifications",

    products: "/products",

    categories: "/categories",
    categoriesCreate: "/categories/create",
    categoriesEdit: "/categories/:id/edit",

    mediaLibrary: "/media-library",

    websitePages: "/website-pages",
    websitePagesCreate: "/website-pages/create",
    websitePagesEdit: "/website-pages/:id/edit",
    websitePagesBuilder: "/website-pages/:id/builder",

    users: "/users",
    roles: "/roles",
    settings: "/settings",
    theAlchemist: "/the-alchemist",
    theAlchemistContact: "/the-alchemist?tab=contact",
} as const
