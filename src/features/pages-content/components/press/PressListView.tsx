import { Plus, Search } from "lucide-react"
import { cn } from "../../../../lib/utils"
import type { PressLanguage, PressRecord } from "../../types/press.types"
import { PressLanguageSelector } from "./PressLanguageSelector"
import { PressStatusBadge } from "./PressStatusBadge"

interface PressListViewProps {
    articles: PressRecord[]
    totalCount: number
    query: string
    language: PressLanguage
    isLoading: boolean
    isLanguageOpen: boolean
    onQueryChange: (value: string) => void
    onLanguageToggle: () => void
    onLanguageSelect: (language: PressLanguage) => void
    onSelect: (article: PressRecord) => void
    onCreate: () => void
}

export function PressListView({
    articles,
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
}: PressListViewProps) {
    return (
        <section className="space-y-6 font-alquimia-sans">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex items-end gap-2">
                    <h1 className="text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Prensa
                    </h1>

                    <span className="pb-0.5 text-xl font-semibold leading-none text-alquimia-muted/65">
                        {totalCount} Prensa
                    </span>
                </div>

                <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
                    <div className="relative w-full sm:w-64">
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => onQueryChange(event.target.value)}
                            placeholder="Busca Prensa"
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
                        Nuevo Prensa
                    </button>

                    <PressLanguageSelector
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
                                    Cargando notas de prensa...
                                </td>
                            </tr>
                        )}

                        {!isLoading && articles.length === 0 && (
                            <tr>
                                <td
                                    colSpan={3}
                                    className="px-3 py-10 text-center text-sm text-alquimia-muted"
                                >
                                    No se encontraron notas de prensa.
                                </td>
                            </tr>
                        )}

                        {!isLoading &&
                            articles.map((article, index) => (
                                <tr
                                    key={article.id}
                                    onClick={() => onSelect(article)}
                                    className={cn(
                                        "cursor-pointer border-t border-alquimia-border transition hover:bg-alquimia-cream",
                                        index % 2 === 0
                                            ? "bg-alquimia-white"
                                            : "bg-alquimia-cream/50",
                                    )}
                                >
                                    <td className="max-w-80 truncate px-3 py-3 text-[13px] font-medium text-alquimia-black">
                                        {article.name[language]}
                                    </td>

                                    <td className="px-3 py-3 text-[13px] text-alquimia-black">
                                        {article.publishedAt}
                                    </td>

                                    <td className="px-3 py-3">
                                        <PressStatusBadge status={article.status} />
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>
        </section>
    )
}