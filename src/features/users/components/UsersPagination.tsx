import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"

interface UsersPaginationProps {
    label: string
    firstResult: number
    lastResult: number
    totalResults: number
    currentPage: number
    totalPages: number
    pageSize: number
    onPageSizeChange: (value: number) => void
    onPreviousPage: () => void
    onNextPage: () => void
}

export function UsersPagination({
    label,
    firstResult,
    lastResult,
    totalResults,
    currentPage,
    totalPages,
    pageSize,
    onPageSizeChange,
    onPreviousPage,
    onNextPage,
}: UsersPaginationProps) {
    return (
        <div className="grid gap-4 border-t border-alquimia-border bg-alquimia-white px-5 py-4 text-sm text-alquimia-black lg:grid-cols-3 lg:items-center">
            <p className="font-bold text-alquimia-black">
                Mostrando {firstResult} a {lastResult} de {totalResults} {label}
            </p>

            <div className="flex justify-start lg:justify-center">
                <label className="relative">
                    <select
                        value={pageSize}
                        onChange={(event) =>
                            onPageSizeChange(Number(event.target.value))
                        }
                        className="h-11 appearance-none rounded-full border border-alquimia-border bg-alquimia-white px-5 pr-11 text-sm font-bold text-alquimia-black outline-none transition hover:bg-alquimia-cream/25 focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                    >
                        <option value="5">Mostrar 5 resultados</option>
                        <option value="10">Mostrar 10 resultados</option>
                        <option value="25">Mostrar 25 resultados</option>
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                </label>
            </div>

            <div className="flex items-center justify-start gap-4 lg:justify-end">
                <button
                    type="button"
                    onClick={onPreviousPage}
                    disabled={currentPage === 1}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Página anterior"
                >
                    <ChevronLeft className="h-5 w-5" />
                </button>

                <span className="font-bold text-alquimia-black">
                    Página {currentPage} de {totalPages}
                </span>

                <button
                    type="button"
                    onClick={onNextPage}
                    disabled={currentPage === totalPages}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Página siguiente"
                >
                    <ChevronRight className="h-5 w-5" />
                </button>
            </div>
        </div>
    )
}