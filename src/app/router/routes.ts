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
    websiteProductCoffees: "/website/products/coffees",
    websiteProductGeneral: "/website/products/general",

    websiteProducers: "/website/producers",
    websiteSubscription: "/website/subscription",
    websiteCourses: "/website/courses",

    pages: "/pages",
    pagesCreate: "/pages/create",
    pagesEdit: "/pages/:id/edit",
    pagesBuilder: "/pages/:id/builder",
    pagesSectionContent: "/pages/:pageId/sections/:sectionId/content",

    appDashboard: "/app/dashboard",
    appOrders: "/app/orders",
    appLoyalty: "/app/loyalty",
    appCustomers: "/app/customers",
    appCompanies: "/app/companies",
    appNotifications: "/app/notifications",

    users: "/users",
    theAlchemist: "/the-alchemist",
} as const