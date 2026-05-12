import {
    Coffee,
    FileText,
    Images,
    LayoutDashboard,
    //Package,
    Settings,
    Tags,
    Users,
    type LucideIcon,
} from "lucide-react"
import { APP_ROUTES } from "../app/router/routes"

export interface NavigationItem {
    label: string
    to: string
    icon: LucideIcon
}

export interface NavigationSection {
    title: string
    items: NavigationItem[]
}

export const navigationSections: NavigationSection[] = [
    {
        title: "Overview",
        items: [
            {
                label: "Dashboard",
                to: APP_ROUTES.dashboard,
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: "Content",
        items: [
            {
                label: "Website Pages",
                to: APP_ROUTES.websitePages,
                icon: FileText,
            },
            {
                label: "Products",
                to: APP_ROUTES.products,
                icon: Coffee,
            },
            {
                label: "Categories",
                to: APP_ROUTES.categories,
                icon: Tags,
            },
            {
                label: "Media Library",
                to: APP_ROUTES.mediaLibrary,
                icon: Images,
            },
        ],
    },
    {
        title: "Administration",
        items: [
            {
                label: "Users",
                to: APP_ROUTES.users,
                icon: Users,
            },
            {
                label: "Settings",
                to: APP_ROUTES.settings,
                icon: Settings,
            },
        ],
    },
]