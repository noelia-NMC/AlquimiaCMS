import { Search } from "lucide-react"
import type { LoyaltyLevel, LoyaltyStatus } from "../types/loyalty.types"

interface LoyaltyFiltersProps {
    search: string
    level: LoyaltyLevel | "all"
    status: LoyaltyStatus | "all"
    onSearchChange: (value: string) => void
    onLevelChange: (value: LoyaltyLevel | "all") => void
    onStatusChange: (value: LoyaltyStatus | "all") => void
}

export function LoyaltyFilters({
    search,
    level,
    status,
    onSearchChange,
    onLevelChange,
    onStatusChange,
}: LoyaltyFiltersProps) {
    return (
        <div className="grid gap-4 border-b border-alquimia-border p-5 lg:grid-cols-[1fr_180px_180px]">
            <label className="flex h-11 items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4">
                <Search className="h-5 w-5 text-alquimia-gray" />
                <input
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Buscar cliente..."
                    className="h-full w-full bg-transparent text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray"
                />
            </label>

            <select
                value={level}
                onChange={(event) =>
                    onLevelChange(event.target.value as LoyaltyLevel | "all")
                }
                className="h-11 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none"
            >
                <option value="all">Todos los niveles</option>
                <option value="Bronze">Bronze</option>
                <option value="Silver">Silver</option>
                <option value="Gold">Gold</option>
            </select>

            <select
                value={status}
                onChange={(event) =>
                    onStatusChange(event.target.value as LoyaltyStatus | "all")
                }
                className="h-11 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none"
            >
                <option value="all">Todos los estados</option>
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
                <option value="blocked">Bloqueado</option>
            </select>
        </div>
    )
}