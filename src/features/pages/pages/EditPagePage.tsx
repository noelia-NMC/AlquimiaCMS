import { useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { PageForm } from "../components/PageForm"
import { PageSectionsListView } from "../components/PageSectionsListView"
import { SectionTemplatePickerModal } from "../components/SectionTemplatePickerModal"
import {
    createSection,
    deleteSection,
    getPageById,
    getSectionsByPageId,
    updatePage,
    updateSectionsOrder,
} from "../services/pagesMockService"
import type {
    PageFormValues,
    PageSection,
    PageStatus,
    SectionTemplate,
} from "../types/page.types"

function getSectionContentPath(pageId: string, sectionId: string) {
    return APP_ROUTES.pagesSectionContent
        .replace(":pageId", pageId)
        .replace(":sectionId", sectionId)
}

export function EditPagePage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const currentPage = id ? getPageById(id) : undefined
    const [sectionsVersion, setSectionsVersion] = useState(0)
    const [isTemplatePickerOpen, setIsTemplatePickerOpen] = useState(false)

    const [values, setValues] = useState<PageFormValues>({
        name: currentPage?.name ?? "",
        description: currentPage?.description ?? "",
        status: currentPage?.status ?? "active",
    })

    const [sectionsSearch, setSectionsSearch] = useState("")

    const sections = useMemo(() => {
        if (!id) {
            return []
        }

        const pageSections = getSectionsByPageId(id)
        const searchValue = sectionsSearch.trim().toLowerCase()

        if (!searchValue) {
            return pageSections
        }

        return pageSections.filter((section) => {
            return (
                section.name.toLowerCase().includes(searchValue) ||
                section.template.toLowerCase().includes(searchValue)
            )
        })
    }, [id, sectionsSearch, sectionsVersion])

    function refreshSections() {
        setSectionsVersion((currentVersion) => currentVersion + 1)
    }

    function savePage(nextStatus?: PageStatus) {
        if (!id) {
            return
        }

        updatePage(id, {
            name: values.name.trim() || "Página sin nombre",
            description: values.description.trim() || "Sin descripción",
            unit: currentPage?.unit ?? "PÁGINA PRINCIPAL",
            order: currentPage?.order ?? 0,
            status: nextStatus ?? values.status,
        })
    }

    function handleSubmit() {
        savePage()
        navigate(APP_ROUTES.pages)
    }

    function handleToggleStatus() {
        const nextStatus: PageStatus = values.status === "active" ? "inactive" : "active"

        setValues((currentValues) => ({
            ...currentValues,
            status: nextStatus,
        }))

        savePage(nextStatus)
    }

    function handleSectionsReorder(nextSections: PageSection[]) {
        if (!id || sectionsSearch.trim()) {
            return
        }

        updateSectionsOrder(id, nextSections)
        refreshSections()
    }

    function handleDeleteSection(sectionId: string) {
        deleteSection(sectionId)
        refreshSections()
    }

    function handleCreateSection(template: SectionTemplate) {
        if (!currentPage) {
            return
        }

        const newSection = createSection(currentPage, template)

        setIsTemplatePickerOpen(false)
        refreshSections()
        navigate(getSectionContentPath(currentPage.id, newSection.id))
    }

    function handleEditSection(section: PageSection) {
        if (!currentPage) {
            return
        }

        navigate(getSectionContentPath(currentPage.id, section.id))
    }

    if (!currentPage) {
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
                    <span>Editar</span>
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                    Página no encontrada
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-bold leading-6 text-alquimia-black">
                    La página que intentas editar no existe o fue eliminada.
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
                        <span>Editar</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        Editar Página
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={handleToggleStatus}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-danger px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:brightness-95"
                >
                    {values.status === "active"
                        ? "Marcar como Inactivo"
                        : "Marcar como Activo"}
                </button>
            </section>

            <PageForm
                values={values}
                submitLabel="Guardar cambios"
                onChange={setValues}
                onSubmit={handleSubmit}
                onCancel={() => navigate(APP_ROUTES.pages)}
            />

            <PageSectionsListView
                sections={sections}
                search={sectionsSearch}
                onSearchChange={setSectionsSearch}
                onAdd={() => setIsTemplatePickerOpen(true)}
                onEdit={handleEditSection}
                onReorder={sectionsSearch.trim() ? undefined : handleSectionsReorder}
                onDelete={handleDeleteSection}
                emptyTitle="No hay secciones registradas"
                emptyDescription="Agrega una sección para comenzar a construir esta página."
            />

            <SectionTemplatePickerModal
                isOpen={isTemplatePickerOpen}
                onClose={() => setIsTemplatePickerOpen(false)}
                onSelectTemplate={handleCreateSection}
            />
        </div>
    )
}