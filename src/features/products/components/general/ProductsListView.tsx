import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react"
import { cn } from "../../../../lib/utils"
import type { ProductLanguage, ProductRecord } from "../../types/product.types"
import { ProductLanguageSelector } from "./ProductLanguageSelector"
import { ProductStatusBadge } from "./ProductStatusBadge"

interface ProductsListViewProps {
    products: ProductRecord[]
    totalCount: number
    query: string
    language: ProductLanguage
    isLoading: boolean
    isLanguageOpen: boolean
    onQueryChange: (value: string) => void
    onLanguageToggle: () => void
    onLanguageSelect: (language: ProductLanguage) => void
    onSelect: (product: ProductRecord) => void
    onCreate: () => void
}

export function ProductsListView({
    products,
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
}: ProductsListViewProps) {
    return (
        <section className="space-y-6 font-alquimia-sans">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex items-end gap-2">
                    <h1 className="text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Productos
                    </h1>

                    <span className="pb-0.5 text-xl font-semibold leading-none text-alquimia-muted/65">
                        {totalCount} Productos
                    </span>
                </div>

                <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
                    <div className="relative w-full sm:w-64">
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => onQueryChange(event.target.value)}
                            placeholder="Busca Productos"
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
                        Nuevo Producto
                    </button>

                    <ProductLanguageSelector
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
                                <td colSpan={3} className="px-3 py-10 text-center text-sm text-alquimia-muted">
                                    Cargando productos...
                                </td>
                            </tr>
                        )}

                        {!isLoading &&
                            products.map((product, index) => (
                                <tr
                                    key={product.id}
                                    onClick={() => onSelect(product)}
                                    className={cn(
                                        "cursor-pointer border-t border-alquimia-border transition hover:bg-alquimia-cream",
                                        index % 2 === 0 ? "bg-alquimia-white" : "bg-alquimia-cream/50",
                                    )}
                                >
                                    <td className="px-3 py-3 text-[13px] font-medium text-alquimia-black">
                                        {product.name[language]}
                                    </td>

                                    <td className="px-3 py-3 text-[13px] text-alquimia-black">
                                        {product.publishedAt}
                                    </td>

                                    <td className="px-3 py-3">
                                        <ProductStatusBadge status={product.status} />
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col gap-3 text-[13px] text-alquimia-black sm:flex-row sm:items-center sm:justify-between">
                <p>Mostrando 1-{products.length} de {totalCount}</p>

                <div className="flex items-center gap-4">
                    <button type="button" className="inline-flex items-center gap-1 transition hover:text-alquimia-gold">
                        <ChevronLeft size={14} />
                        Anterior
                    </button>

                    <button type="button" className="inline-flex items-center gap-1 transition hover:text-alquimia-gold">
                        Siguiente
                        <ChevronRight size={14} />
                    </button>
                </div>
            </div>
        </section>
    )
}