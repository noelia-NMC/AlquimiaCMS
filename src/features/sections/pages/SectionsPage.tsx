import { Plus } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { SectionsListView } from "../components/SectionsListView"
import { SectionsPagination } from "../components/SectionsPagination"
import { deleteSection, getSections } from "../services/sectionsService"
import type { BuilderSection, SectionFilter } from "../types/section.types"

export function SectionsPage() {
    const [sections, setSections] = useState<BuilderSection[]>([])
    const [filter, setFilter] = useState<SectionFilter>("visible")
    const [search, setSearch] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadSections()
    }, [])

    async function loadSections() {
        try {
            setIsLoading(true)
            setErrorMessage("")

            const sectionsResponse = await getSections()

            setSections(sectionsResponse)
        } catch {
            setErrorMessage("No se pudieron cargar las secciones.")
        } finally {
            setIsLoading(false)
        }
    }

    const filteredSections = useMemo(() => {
        return sections.filter((section) => {
            const matchesFilter =
                filter === "all" ||
                (filter === "visible" && section.isVisible) ||
                (filter === "hidden" && !section.isVisible)

            const searchValue = search.trim().toLowerCase()

            const matchesSearch =
                !searchValue ||
                section.name.toLowerCase().includes(searchValue) ||
                section.displayType.toLowerCase().includes(searchValue) ||
                section.typeLevel.toLowerCase().includes(searchValue)

            return matchesFilter && matchesSearch
        })
    }, [filter, search, sections])

    const totalResults = filteredSections.length
    const totalPages = Math.max(1, Math.ceil(totalResults / pageSize))
    const safeCurrentPage = Math.min(currentPage, totalPages)
    const startIndex = (safeCurrentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedSections = filteredSections.slice(startIndex, endIndex)
    const firstResult = totalResults === 0 ? 0 : startIndex + 1
    const lastResult = Math.min(endIndex, totalResults)

    function handleFilterChange(nextFilter: SectionFilter) {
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

    async function handleDeleteSection(sectionId: string) {
        try {
            await deleteSection(sectionId)

            setSections((currentSections) =>
                currentSections.filter((section) => section.id !== sectionId),
            )

            setCurrentPage(1)
        } catch {
            setErrorMessage("No se pudo eliminar la sección.")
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
                        <span>Sections</span>
                        <span>/</span>
                        <span>Listado</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        Sections
                    </h1>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        Administra las secciones reutilizables del builder. Desde aquí
                        podrás crear la estructura base y luego cargar cards, actions e
                        imágenes/videos.
                    </p>
                </div>

                <Link
                    to={APP_ROUTES.sectionsCreate}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Crear sección
                </Link>
            </section>

            <section className="flex justify-center">
                <div className="inline-flex rounded-2xl border border-alquimia-border bg-alquimia-white p-1 shadow-sm">
                    <button
                        type="button"
                        onClick={() => handleFilterChange("visible")}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            filter === "visible"
                                ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                : "text-alquimia-black hover:bg-alquimia-cream/25"
                        }`}
                    >
                        Visibles
                    </button>

                    <button
                        type="button"
                        onClick={() => handleFilterChange("hidden")}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            filter === "hidden"
                                ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                : "text-alquimia-black hover:bg-alquimia-cream/25"
                        }`}
                    >
                        Ocultas
                    </button>

                    <button
                        type="button"
                        onClick={() => handleFilterChange("all")}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            filter === "all"
                                ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                : "text-alquimia-black hover:bg-alquimia-cream/25"
                        }`}
                    >
                        Todas
                    </button>
                </div>
            </section>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <SectionsListView
                    sections={paginatedSections}
                    search={search}
                    isLoading={isLoading}
                    onSearchChange={handleSearchChange}
                    onDelete={handleDeleteSection}
                />

                <SectionsPagination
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