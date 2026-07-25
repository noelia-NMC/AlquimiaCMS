import { Search, X } from "lucide-react"
import type { CustomerOnboardingStatus } from "../types/customer.types"

interface CustomerFiltersProps {
    search: string
    onboardingStatus: CustomerOnboardingStatus | "all"
    tierCode: string
    onSearchChange: (value: string) => void
    onOnboardingStatusChange: (
        value: CustomerOnboardingStatus | "all",
    ) => void
    onTierCodeChange: (value: string) => void
    onClear: () => void
}

export function CustomerFilters({
    search,
    onboardingStatus,
    tierCode,
    onSearchChange,
    onOnboardingStatusChange,
    onTierCodeChange,
    onClear,
}: CustomerFiltersProps) {
    const hasFilters =
        Boolean(search.trim()) ||
        onboardingStatus !== "all" ||
        tierCode !== "all"

    return (
        <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_210px_180px_auto]">
                <label className="flex h-11 min-w-0 items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 transition focus-within:border-alquimia-gold">
                    <Search className="h-5 w-5 shrink-0 text-alquimia-gray" />

                    <input
                        type="search"
                        value={search}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                        placeholder="Buscar nombre, correo o teléfono"
                        className="h-full min-w-0 flex-1 bg-transparent text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray"
                    />
                </label>

                <select
                    value={onboardingStatus}
                    onChange={(event) =>
                        onOnboardingStatusChange(
                            event.target.value as
                                | CustomerOnboardingStatus
                                | "all",
                        )
                    }
                    className="h-11 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none transition focus:border-alquimia-gold"
                >
                    <option value="all">Todos los registros</option>
                    <option value="COMPLETED">Completado</option>
                    <option value="PREFERENCES_PENDING">
                        Falta completar
                    </option>
                </select>

                <select
                    value={tierCode}
                    onChange={(event) =>
                        onTierCodeChange(event.target.value)
                    }
                    className="h-11 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none transition focus:border-alquimia-gold"
                >
                    <option value="all">Todos los niveles</option>
                    <option value="BRONZE">Bronce</option>
                    <option value="SILVER">Plata</option>
                    <option value="GOLD">Oro</option>
                    <option value="PLATINUM">Platino</option>
                </select>

                <button
                    type="button"
                    onClick={onClear}
                    disabled={!hasFilters}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <X className="mr-2 h-4 w-4" />
                    Limpiar
                </button>
            </div>
        </section>
    )
}
