import type { PageFilter } from "../types/page.types"

interface PageFilterTabsProps {
    value: PageFilter
    onChange: (value: PageFilter) => void
}

function getFilterButtonClass(isActive: boolean) {
    if (isActive) {
        return "bg-alquimia-black text-alquimia-white shadow-sm"
    }

    return "text-alquimia-black hover:bg-alquimia-cream/25"
}

export function PageFilterTabs({ value, onChange }: PageFilterTabsProps) {
    return (
        <div className="inline-flex rounded-2xl border border-alquimia-border bg-alquimia-white p-1 shadow-sm">
            <button
                type="button"
                onClick={() => onChange("active")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${getFilterButtonClass(value === "active")}`}
            >
                Activos
            </button>

            <button
                type="button"
                onClick={() => onChange("inactive")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${getFilterButtonClass(value === "inactive")}`}
            >
                Inactivos
            </button>

            <button
                type="button"
                onClick={() => onChange("all")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${getFilterButtonClass(value === "all")}`}
            >
                Todos
            </button>
        </div>
    )
}