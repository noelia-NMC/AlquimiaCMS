import { Plus } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { PageFilterTabs } from "../components/PageFilterTabs"
import { PagesListView } from "../components/PagesListView"
import { PagesPagination } from "../components/PagesPagination"
import { deletePage, getPages } from "../services/pagesService"
import type { CmsPage, PageFilter } from "../types/page.types"

export function PagesPage() {
    const [pages, setPages] = useState<CmsPage[]>([])
    const [filter, setFilter] = useState<PageFilter>("active")
    const [search, setSearch] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadPages()
    }, [])

    async function loadPages() {
        try {
            setIsLoading(true)
            setErrorMessage("")

            const pagesResponse = await getPages()

            setPages(pagesResponse)
        } catch {
            setErrorMessage("No se pudieron cargar las páginas.")
        } finally {
            setIsLoading(false)
        }
    }

    const filteredPages = useMemo(() => {
        return pages.filter((page) => {
            const matchesFilter = filter === "all" || page.status === filter
            const searchValue = search.trim().toLowerCase()

            const matchesSearch =
                !searchValue ||
                page.name.toLowerCase().includes(searchValue) ||
                page.title.toLowerCase().includes(searchValue) ||
                page.description.toLowerCase().includes(searchValue) ||
                page.path.toLowerCase().includes(searchValue)

            return matchesFilter && matchesSearch
        })
    }, [filter, pages, search])

    const totalResults = filteredPages.length
    const totalPages = Math.max(1, Math.ceil(totalResults / pageSize))
    const safeCurrentPage = Math.min(currentPage, totalPages)
    const startIndex = (safeCurrentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedPages = filteredPages.slice(startIndex, endIndex)
    const firstResult = totalResults === 0 ? 0 : startIndex + 1
    const lastResult = Math.min(endIndex, totalResults)

    function handleFilterChange(nextFilter: PageFilter) {
        setFilter(nextFilter)
        setCurrentPage(1)
    }

    function handleSearchChange(value: string) {
        setSearch(value)
        setCurrentPage(1)
    }

    function handlePageSizeChange(value: number) {
        setPageSize(value)
        setCurrentPage(1)
    }

    async function handleDeletePage(pageId: string) {
        try {
            await deletePage(pageId)

            setPages((currentPages) =>
                currentPages.filter((page) => page.id !== pageId),
            )
            setCurrentPage(1)
        } catch {
            setErrorMessage("No se pudo eliminar la página.")
        }
    }

    function goToPreviousPage() {
        setCurrentPage((page) => Math.max(1, page - 1))
    }

    function goToNextPage() {
        setCurrentPage((page) => Math.min(totalPages, page + 1))
    }

    return (
        <div className="space-y-8">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                        <span>Páginas</span>
                        <span>/</span>
                        <span>Listado</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        Páginas
                    </h1>
                </div>

                <Link
                    to={APP_ROUTES.pagesCreate}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Crear Página
                </Link>
            </section>

            <section className="flex justify-center">
                <PageFilterTabs value={filter} onChange={handleFilterChange} />
            </section>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <PagesListView
                    pages={paginatedPages}
                    search={search}
                    isLoading={isLoading}
                    onSearchChange={handleSearchChange}
                    onDelete={handleDeletePage}
                />

                <PagesPagination
                    label="pages"
                    firstResult={firstResult}
                    lastResult={lastResult}
                    totalResults={totalResults}
                    currentPage={safeCurrentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    onPageSizeChange={handlePageSizeChange}
                    onPreviousPage={goToPreviousPage}
                    onNextPage={goToNextPage}
                />
            </section>
        </div>
    )
}