import { ArrowLeft, ChevronDown, Layers, Pencil, Plus, Search } from "lucide-react"
import { useMemo, useState } from "react"
import { Link, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { PageStatusBadge } from "../components/PageStatusBadge"
import {
    getPageById,
    getSectionsByPageId,
    updateSectionsOrder,
} from "../services/pagesMockService"


function getEditPath(pageId: string) {
    return APP_ROUTES.pagesEdit.replace(":id", pageId)
}

export function PageBuilderPage() {
    const { id } = useParams()
    const page = id ? getPageById(id) : undefined
    const [search, setSearch] = useState("")
    const [sectionsVersion, setSectionsVersion] = useState(0)
    const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null)

    const sections = useMemo(() => {
        if (!id) {
            return []
        }

        const pageSections = getSectionsByPageId(id)
        const searchValue = search.trim().toLowerCase()

        if (!searchValue) {
            return pageSections
        }

        return pageSections.filter((section) => {
            return (
                section.name.toLowerCase().includes(searchValue) ||
                section.template.toLowerCase().includes(searchValue)
            )
        })
    }, [id, search, sectionsVersion])

    function handleDrop(targetSectionId: string) {
        if (!id || !draggedSectionId || draggedSectionId === targetSectionId || search.trim()) {
            setDraggedSectionId(null)
            return
        }

        const draggedIndex = sections.findIndex(
            (section) => section.id === draggedSectionId,
        )
        const targetIndex = sections.findIndex((section) => section.id === targetSectionId)

        if (draggedIndex === -1 || targetIndex === -1) {
            setDraggedSectionId(null)
            return
        }

        const nextSections = [...sections]
        const [draggedSection] = nextSections.splice(draggedIndex, 1)

        nextSections.splice(targetIndex, 0, draggedSection)

        const orderedSections = nextSections.map((section, index) => ({
            ...section,
            order: index + 1,
        }))

        updateSectionsOrder(id, orderedSections)
        setSectionsVersion((currentVersion) => currentVersion + 1)
        setDraggedSectionId(null)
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
                        Organiza las secciones reutilizables de la página{" "}
                        <span className="font-bold text-alquimia-black">{page.name}</span>.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to={getEditPath(page.id)}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver a editar
                    </Link>

                    <button
                        type="button"
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Agregar sección
                    </button>
                </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <div className="flex flex-col gap-4 border-b border-alquimia-border bg-alquimia-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-base font-bold text-alquimia-black">
                            Secciones
                        </h2>

                        <p className="mt-1 text-xs font-bold text-alquimia-black">
                            {sections.length} secciones configuradas
                        </p>
                    </div>

                    <label className="relative block">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Buscar sección"
                            className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-soft pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white sm:w-72"
                        />
                    </label>
                </div>

                {sections.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] border-collapse text-left">
                            <thead>
                                <tr className="border-b border-alquimia-border bg-alquimia-soft">
                                    <th className="px-5 py-4 text-xs font-bold text-alquimia-black">
                                        <span className="inline-flex items-center gap-1">
                                            Order
                                            <ChevronDown className="h-3.5 w-3.5 text-alquimia-black" />
                                        </span>
                                    </th>

                                    <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                        Name
                                    </th>

                                    <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                        Template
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
                                {sections.map((section) => {
                                    const isDragging = draggedSectionId === section.id

                                    return (
                                        <tr
                                            key={section.id}
                                            draggable={!search.trim()}
                                            onDragStart={(event) => {
                                                if (search.trim()) {
                                                    return
                                                }

                                                setDraggedSectionId(section.id)
                                                event.dataTransfer.effectAllowed = "move"
                                            }}
                                            onDragOver={(event) => {
                                                if (!draggedSectionId || search.trim()) {
                                                    return
                                                }

                                                event.preventDefault()
                                            }}
                                            onDrop={(event) => {
                                                event.preventDefault()
                                                handleDrop(section.id)
                                            }}
                                            onDragEnd={() => setDraggedSectionId(null)}
                                            className={`border-b border-alquimia-border/70 transition hover:bg-alquimia-soft/80 ${
                                                isDragging ? "bg-alquimia-soft opacity-60" : ""
                                            } ${
                                                search.trim()
                                                    ? ""
                                                    : "cursor-grab active:cursor-grabbing"
                                            }`}
                                        >
                                            <td className="px-5 py-4 text-sm font-bold text-alquimia-black">
                                                {section.order}
                                            </td>

                                            <td className="px-4 py-4 text-sm font-bold text-alquimia-black">
                                                {section.name}
                                            </td>

                                            <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                                {section.template}
                                            </td>

                                            <td className="px-4 py-4">
                                                <PageStatusBadge status={section.status} />
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-3">
                                                    <button
                                                        type="button"
                                                        className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-black transition hover:text-alquimia-gold"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                        Editar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-alquimia-soft text-alquimia-black">
                            <Layers className="h-7 w-7" />
                        </div>

                        <h3 className="text-lg font-bold text-alquimia-black">
                            No sections added yet
                        </h3>

                        <p className="mt-2 max-w-md text-sm font-bold leading-6 text-alquimia-black">
                            Este builder permitirá agregar templates como hero, productos destacados,
                            galería, ubicación, about section y banners.
                        </p>
                    </div>
                )}
            </section>
        </div>
    )
}