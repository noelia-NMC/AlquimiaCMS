import { ChevronLeft, ChevronRight } from "lucide-react"

interface UsersPaginationProps {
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
        <div className="grid gap-4 border-t border-alquimia-border bg-alquimia-white px-5 py-4 text-[13px] text-alquimia-black lg:grid-cols-3 lg:items-center">
            <p className="font-semibold">
                Mostrando {firstResult} a {lastResult} de {totalResults} usuarios
            </p>

            <div className="flex justify-start lg:justify-center">
                <select
                    value={pageSize}
                    onChange={(event) =>
                        onPageSizeChange(Number(event.target.value))
                    }
                    className="h-10 rounded-full border border-alquimia-border bg-alquimia-white px-5 text-[13px] font-semibold text-alquimia-black outline-none transition hover:bg-alquimia-cream focus:border-alquimia-black"
                >
                    <option value={5}>Mostrar 5 resultados</option>
                    <option value={10}>Mostrar 10 resultados</option>
                    <option value={25}>Mostrar 25 resultados</option>
                </select>
            </div>

            <div className="flex items-center justify-start gap-3 lg:justify-end">
                <button
                    type="button"
                    onClick={onPreviousPage}
                    disabled={currentPage <= 1}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-35"
                    aria-label="Página anterior"
                >
                    <ChevronLeft size={18} />
                </button>

                <span className="font-semibold">
                    Página {currentPage} de {totalPages}
                </span>

                <button
                    type="button"
                    onClick={onNextPage}
                    disabled={currentPage >= totalPages}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-35"
                    aria-label="Página siguiente"
                >
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    )
}
