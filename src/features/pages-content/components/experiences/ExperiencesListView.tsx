import { Plus, Search } from "lucide-react"
import { cn } from "../../../../lib/utils"
import type { ExperienceRecord } from "../../types/experience.types"
import { ExperienceStatusBadge } from "./ExperienceStatusBadge"

interface ExperiencesListViewProps {
    experiences: ExperienceRecord[]
    totalCount: number
    query: string
    isLoading: boolean
    onQueryChange: (value: string) => void
    onSelect: (experience: ExperienceRecord) => void
    onCreate: () => void
}

export function ExperiencesListView({
    experiences,
    totalCount,
    query,
    isLoading,
    onQueryChange,
    onSelect,
    onCreate,
}: ExperiencesListViewProps) {
    return (
        <section className="space-y-6 font-alquimia-sans">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-end gap-2">
                    <h1 className="text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Experiencias
                    </h1>

                    <span className="pb-0.5 text-xl font-semibold leading-none text-alquimia-muted/65">
                        {totalCount} Experiencias
                    </span>
                </div>

                <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
                    <div className="relative w-full sm:w-65">
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => onQueryChange(event.target.value)}
                            placeholder="Busca Experiencias"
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
                        Nueva Experiencia
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto border border-alquimia-border bg-alquimia-white">
                <table className="w-full min-w-180 border-collapse text-left">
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
                                    Cargando experiencias...
                                </td>
                            </tr>
                        )}

                        {!isLoading && experiences.length === 0 && (
                            <tr>
                                <td
                                    colSpan={3}
                                    className="px-3 py-10 text-center text-sm text-alquimia-muted"
                                >
                                    No se encontraron experiencias.
                                </td>
                            </tr>
                        )}

                        {!isLoading &&
                            experiences.map((experience, index) => (
                                <tr
                                    key={experience.id}
                                    onClick={() => onSelect(experience)}
                                    className={cn(
                                        "cursor-pointer border-t border-alquimia-border transition hover:bg-alquimia-cream",
                                        index % 2 === 0
                                            ? "bg-alquimia-white"
                                            : "bg-alquimia-border/25",
                                    )}
                                >
                                    <td className="px-3 py-3 text-[13px] font-medium text-alquimia-black">
                                        {experience.name}
                                    </td>

                                    <td className="px-3 py-3 text-[13px] text-alquimia-black">
                                        {experience.publishedAt}
                                    </td>

                                    <td className="px-3 py-3">
                                        <ExperienceStatusBadge status={experience.status} />
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>
        </section>
    )
}