import { Plus, Search } from "lucide-react"
import { cn } from "../../../../lib/utils"
import type { CoffeeLanguage, CoffeeRecord } from "../../types/coffee.types"
import { CoffeeLanguageSelector } from "./CoffeeLanguageSelector"
import { CoffeeStatusBadge } from "./CoffeeStatusBadge"

interface CoffeesListViewProps {
    coffees: CoffeeRecord[]
    totalCount: number
    query: string
    language: CoffeeLanguage
    isLoading: boolean
    isLanguageOpen: boolean
    onQueryChange: (value: string) => void
    onLanguageToggle: () => void
    onLanguageSelect: (language: CoffeeLanguage) => void
    onSelect: (coffee: CoffeeRecord) => void
    onCreate: () => void
}

export function CoffeesListView({
    coffees,
    totalCount,
    query,
    language,
    isLoading,
    isLanguageOpen,
    onQueryChange,
    onLanguageToggle,
    onLanguageSelect,
    onSelect,
    onCreate,
}: CoffeesListViewProps) {
    return (
        <section className="space-y-6 font-alquimia-sans">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex items-end gap-2">
                    <h1 className="text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Cafés
                    </h1>

                    <span className="pb-0.5 text-xl font-semibold leading-none text-alquimia-muted/65">
                        {totalCount} Cafés
                    </span>
                </div>

                <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
                    <div className="relative w-full sm:w-64">
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => onQueryChange(event.target.value)}
                            placeholder="Busca Cafés"
                            className="h-9 w-full rounded-full border border-alquimia-border bg-alquimia-white px-4 pr-10 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted/60 focus:border-alquimia-black"
                        />

                        <Search
                            size={15}
                            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-alquimia-black"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={onCreate}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                    >
                        <Plus size={15} />
                        Nuevo Café
                    </button>

                    <CoffeeLanguageSelector
                        language={language}
                        isOpen={isLanguageOpen}
                        onToggle={onLanguageToggle}
                        onSelect={onLanguageSelect}
                    />
                </div>
            </div>

            <div className="overflow-x-auto border border-alquimia-border bg-alquimia-white">
                <table className="w-full min-w-190 border-collapse text-left">
                    <thead>
                        <tr className="bg-alquimia-border">
                            <th className="px-3 py-3 text-[13px] font-semibold text-alquimia-black">
                                Nombre
                            </th>
                            <th className="px-3 py-3 text-[13px] font-semibold text-alquimia-black">
                                Publicado
                            </th>
                            <th className="px-3 py-3 text-[13px] font-semibold text-alquimia-black">
                                Estado
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {isLoading && (
                            <tr>
                                <td
                                    colSpan={3}
                                    className="px-3 py-10 text-center text-sm text-alquimia-muted"
                                >
                                    Cargando cafés...
                                </td>
                            </tr>
                        )}

                        {!isLoading && coffees.length === 0 && (
                            <tr>
                                <td
                                    colSpan={3}
                                    className="px-3 py-10 text-center text-sm text-alquimia-muted"
                                >
                                    No se encontraron cafés.
                                </td>
                            </tr>
                        )}

                        {!isLoading &&
                            coffees.map((coffee, index) => (
                                <tr
                                    key={coffee.id}
                                    onClick={() => onSelect(coffee)}
                                    className={cn(
                                        "cursor-pointer border-t border-alquimia-border transition hover:bg-alquimia-cream",
                                        index % 2 === 0
                                            ? "bg-alquimia-white"
                                            : "bg-alquimia-cream/50",
                                    )}
                                >
                                    <td className="px-3 py-3 text-[13px] font-medium text-alquimia-black">
                                        {coffee.name[language]}
                                    </td>

                                    <td className="px-3 py-3 text-[13px] text-alquimia-black">
                                        {coffee.publishedAt}
                                    </td>

                                    <td className="px-3 py-3">
                                        <CoffeeStatusBadge status={coffee.status} />
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>
        </section>
    )
}