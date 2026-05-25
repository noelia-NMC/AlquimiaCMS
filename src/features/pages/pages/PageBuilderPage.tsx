import { ArrowLeft, Layers, Pencil, Search } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { PageStatusBadge } from "../components/PageStatusBadge"
import { getPageById } from "../services/pagesService"
import type { CmsPage, PageSection } from "../types/page.types"

function getEditPath(pageId: string) {
    return APP_ROUTES.pagesEdit.replace(":id", pageId)
}

function getSectionContentPath(pageId: string, sectionId: string) {
    return APP_ROUTES.pagesSectionContent
        .replace(":pageId", pageId)
        .replace(":sectionId", sectionId)
}

export function PageBuilderPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [page, setPage] = useState<CmsPage | null>(null)
    const [sections, setSections] = useState<PageSection[]>([])
    const [search, setSearch] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadPageBuilder()
    }, [id])

    async function loadPageBuilder() {
        if (!id) {
            setIsLoading(false)
            setPage(null)
            setSections([])
            return
        }

        try {
            setIsLoading(true)
            setErrorMessage("")

            const pageResponse = await getPageById(id)

            setPage(pageResponse.page)
            setSections(pageResponse.sections)
        } catch {
            setErrorMessage("No se pudo cargar el builder de la página.")
            setPage(null)
            setSections([])
        } finally {
            setIsLoading(false)
        }
    }

    const filteredSections = useMemo(() => {
        const searchValue = search.trim().toLowerCase()

        if (!searchValue) {
            return sections
        }

        return sections.filter((section) => {
            return (
                section.name.toLowerCase().includes(searchValue) ||
                section.template.toLowerCase().includes(searchValue) ||
                String(section.displayTypeCode ?? "")
                    .toLowerCase()
                    .includes(searchValue)
            )
        })
    }, [sections, search])

    if (isLoading) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-sm font-bold text-alquimia-black shadow-sm">
                Cargando builder de página...
            </div>
        )
    }

    if (!page) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 shadow-sm">
                <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                    <Link
                        to={APP_ROUTES.pages}
                        className="font-bold text-alquimia-black transition hover:text-alquimia-gold"
                    >
                        Páginas
                    </Link>
                    <span>/</span>
                    <span>Builder</span>
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                    Página no encontrada
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-bold leading-6 text-alquimia-black">
                    No se encontró la página que intentas construir.
                </p>

                <Link
                    to={APP_ROUTES.pages}
                    className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    Volver al listado
                </Link>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                        <Link
                            to={APP_ROUTES.pages}
                            className="font-bold text-alquimia-black transition hover:text-alquimia-gold"
                        >
                            Páginas
                        </Link>
                        <span>/</span>
                        <span>Builder</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        Builder de Página
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm font-bold leading-6 text-alquimia-black">
                        Organiza y revisa las secciones configuradas para{" "}
                        <span className="font-bold text-alquimia-black">
                            {page.name}
                        </span>
                        .
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to={getEditPath(page.id)}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver a editar
                    </Link>

                    <Link
                        to={getEditPath(page.id)}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        Gestionar secciones
                    </Link>
                </div>
            </section>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <div className="flex flex-col gap-4 border-b border-alquimia-border bg-alquimia-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-base font-bold text-alquimia-black">
                            Secciones
                        </h2>

                        <p className="mt-1 text-xs font-bold text-alquimia-black">
                            {filteredSections.length} secciones configuradas
                        </p>
                    </div>

                    <label className="relative block w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Buscar sección"
                            className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                        />
                    </label>
                </div>

                {filteredSections.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[880px] border-collapse text-left">
                            <thead>
                                <tr className="border-b border-alquimia-border bg-alquimia-cream/25">
                                    <th className="px-5 py-4 text-xs font-bold text-alquimia-black">
                                        Order
                                    </th>

                                    <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                        Name
                                    </th>

                                    <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                        Display type
                                    </th>

                                    <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                        Cards
                                    </th>

                                    <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                        Estado
                                    </th>

                                    <th className="px-5 py-4 text-right text-xs font-bold text-alquimia-black">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredSections.map((section) => (
                                    <tr
                                        key={section.id}
                                        className="border-b border-alquimia-border/70 transition hover:bg-alquimia-cream/25"
                                    >
                                        <td className="px-5 py-4 text-sm font-bold text-alquimia-black">
                                            {section.order}
                                        </td>

                                        <td className="px-4 py-4">
                                            <p className="text-sm font-bold text-alquimia-black">
                                                {section.name}
                                            </p>

                                            <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                                {section.typeLevel}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                            {section.displayTypeCode || section.template}
                                        </td>

                                        <td className="px-4 py-4 text-sm font-bold text-alquimia-black">
                                            {section.cards.length}
                                        </td>

                                        <td className="px-4 py-4">
                                            <PageStatusBadge status={section.status} />
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navigate(
                                                            getSectionContentPath(
                                                                page.id,
                                                                section.id,
                                                            ),
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-black transition hover:text-alquimia-gold"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    Editar contenido
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-alquimia-cream/25 text-alquimia-black">
                            <Layers className="h-7 w-7" />
                        </div>

                        <h3 className="text-lg font-bold text-alquimia-black">
                            No hay secciones registradas
                        </h3>

                        <p className="mt-2 max-w-md text-sm font-bold leading-6 text-alquimia-black">
                            Para agregar secciones, vuelve a editar la página y usa el botón
                            de gestión de secciones.
                        </p>

                        <Link
                            to={getEditPath(page.id)}
                            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                        >
                            Gestionar secciones
                        </Link>
                    </div>
                )}
            </section>
        </div>
    )
}