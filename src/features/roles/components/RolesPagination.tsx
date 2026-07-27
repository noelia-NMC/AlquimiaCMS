import { ChevronLeft, ChevronRight } from "lucide-react"

interface RolesPaginationProps {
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

const pageSizeOptions = [5, 10, 25]

export function RolesPagination({
    firstResult,
    lastResult,
    totalResults,
    currentPage,
    totalPages,
    pageSize,
    onPageSizeChange,
    onPreviousPage,
    onNextPage,
}: RolesPaginationProps) {
    return (
        <div className="flex flex-col gap-4 border-t border-alquimia-border px-5 py-4 text-[13px] font-semibold text-alquimia-black lg:flex-row lg:items-center lg:justify-between">
            <p>
                Mostrando {firstResult} a {lastResult} de {totalResults} roles
            </p>

            <div className="flex items-center justify-center">
                <select
                    value={pageSize}
                    onChange={(event) =>
                        onPageSizeChange(Number(event.target.value))
                    }
                    className="h-11 rounded-full border border-alquimia-gold/40 bg-alquimia-white px-5 text-[13px] font-semibold outline-none"
                    aria-label="Roles por página"
                >
                    {pageSizeOptions.map((option) => (
                        <option key={option} value={option}>
                            Mostrar {option} resultados
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex items-center justify-end gap-5">
                <button
                    type="button"
                    onClick={onPreviousPage}
                    disabled={currentPage <= 1}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Página anterior"
                >
                    <ChevronLeft size={18} />
                </button>

                <span>
                    Página {currentPage} de {Math.max(totalPages, 1)}
                </span>

                <button
                    type="button"
                    onClick={onNextPage}
                    disabled={currentPage >= totalPages}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Página siguiente"
                >
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    )
}