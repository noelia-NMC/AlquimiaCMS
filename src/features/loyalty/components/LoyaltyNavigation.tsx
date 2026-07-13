import { Gift, LayoutDashboard, Users } from "lucide-react"
import type { LoyaltySection } from "../types/loyalty.types"

interface LoyaltyNavigationProps {
    activeSection: LoyaltySection
    onSectionChange: (section: LoyaltySection) => void
}

const sections = [
    {
        value: "summary" as const,
        label: "Resumen",
        icon: LayoutDashboard,
    },
    {
        value: "members" as const,
        label: "Clientes",
        icon: Users,
    },
    {
        value: "rewards" as const,
        label: "Recompensas",
        icon: Gift,
    },
]

export function LoyaltyNavigation({
    activeSection,
    onSectionChange,
}: LoyaltyNavigationProps) {
    return (
        <nav className="flex flex-wrap gap-2 border-b border-alquimia-border">
            {sections.map((section) => {
                const Icon = section.icon
                const isActive = activeSection === section.value

                return (
                    <button
                        key={section.value}
                        type="button"
                        onClick={() => onSectionChange(section.value)}
                        className={`inline-flex h-12 items-center gap-2 border-b-2 px-4 text-sm transition ${
                            isActive
                                ? "border-alquimia-black text-alquimia-black"
                                : "border-transparent text-alquimia-gray hover:text-alquimia-black"
                        }`}
                    >
                        <Icon className="h-4 w-4" />
                        {section.label}
                    </button>
                )
            })}
        </nav>
    )
}