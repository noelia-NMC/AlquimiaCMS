import { Search } from "lucide-react"
import type { CustomerSegment, CustomerStatus } from "../types/customer.types"

interface CustomerFiltersProps {
    search: string
    segment: CustomerSegment | "all"
    status: CustomerStatus | "all"
    onSearchChange: (value: string) => void
    onSegmentChange: (value: CustomerSegment | "all") => void
    onStatusChange: (value: CustomerStatus | "all") => void
}

export function CustomerFilters({
    search,
    segment,
    status,
    onSearchChange,
    onSegmentChange,
    onStatusChange,
}: CustomerFiltersProps) {
    return (
        <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
            <div className="grid gap-4 lg:grid-cols-[1fr_190px_190px]">
                <label className="flex h-11 items-center gap-3 rounded-xl border border-alquimia-border px-4">
                    <Search className="h-5 w-5 text-alquimia-gray" />
                    <input
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Buscar por nombre, email o teléfono..."
                        className="h-full w-full bg-transparent text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray"
                    />
                </label>

                <select
                    value={segment}
                    onChange={(event) =>
                        onSegmentChange(event.target.value as CustomerSegment | "all")
                    }
                    className="h-11 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none"
                >
                    <option value="all">Segmentos</option>
                    <option value="regular">Regular</option>
                    <option value="frequent">Frecuente</option>
                    <option value="vip">VIP</option>
                </select>

                <select
                    value={status}
                    onChange={(event) =>
                        onStatusChange(event.target.value as CustomerStatus | "all")
                    }
                    className="h-11 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none"
                >
                    <option value="all">Estados</option>
                    <option value="active">Activo</option>
                    <option value="inactive">Inactivo</option>
                    <option value="blocked">Bloqueado</option>
                </select>
            </div>
        </section>
    )
}