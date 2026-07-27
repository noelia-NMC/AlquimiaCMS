import { LayoutDashboard, Settings, Trophy } from "lucide-react"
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
        value: "tiers" as const,
        label: "Niveles",
        icon: Trophy,
    },
    {
        value: "settings" as const,
        label: "Configuración",
        icon: Settings,
    },
]

export function LoyaltyNavigation({
    activeSection,
    onSectionChange,
}: LoyaltyNavigationProps) {
    return (
        <nav
            aria-label="Secciones de Loyalty"
            className="flex flex-wrap gap-x-2 border-b border-alquimia-border"
        >
            {sections.map((section) => {
                const Icon = section.icon
                const isActive = activeSection === section.value

                return (
                    <button
                        key={section.value}
                        type="button"
                        onClick={() => onSectionChange(section.value)}
                        className={`inline-flex h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-sm transition ${
                            isActive
                                ? "border-alquimia-black font-medium text-alquimia-black"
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
