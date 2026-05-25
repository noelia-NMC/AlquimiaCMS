import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { PageForm } from "../components/PageForm"
import { PageSectionsListView } from "../components/PageSectionsListView"
import { SectionTemplatePickerModal } from "../components/SectionTemplatePickerModal"
import {
    createSectionForPage,
    createSectionNameFromDisplayType,
    getDisplayTypeIdForSection,
    getDisplayTypes,
    getPageById,
    getPageStatuses,
    getStatusIdByPageStatus,
    publishPage,
    removeSectionFromPage,
    updatePage,
    updateSection,
} from "../services/pagesService"
import type {
    CmsPage,
    CommonTypeOption,
    PageFormValues,
    PageSection,
    PageStatus,
    PageStatusOption,
} from "../types/page.types"

function getSectionContentPath(pageId: string, sectionId: string) {
    return APP_ROUTES.pagesSectionContent
        .replace(":pageId", pageId)
        .replace(":sectionId", sectionId)
}

export function EditPagePage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [currentPage, setCurrentPage] = useState<CmsPage | null>(null)
    const [pageSections, setPageSections] = useState<PageSection[]>([])
    const [statusOptions, setStatusOptions] = useState<PageStatusOption[]>([])
    const [displayTypes, setDisplayTypes] = useState<CommonTypeOption[]>([])
    const [values, setValues] = useState<PageFormValues>({
        path: "",
        name: "",
        title: "",
        description: "",
        status: "active",
    })
    const [sectionsSearch, setSectionsSearch] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isTemplatePickerOpen, setIsTemplatePickerOpen] = useState(false)
    const [isDisplayTypesLoading, setIsDisplayTypesLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadPageData()
    }, [id])

    async function loadPageData() {
        if (!id) {
            return
        }

        try {
            setIsLoading(true)
            setIsDisplayTypesLoading(true)
            setErrorMessage("")

            const [pageResponse, statuses, displayTypesResponse] = await Promise.all([
                getPageById(id),
                getPageStatuses(),
                getDisplayTypes(),
            ])

            setCurrentPage(pageResponse.page)
            setPageSections(pageResponse.sections)
            setStatusOptions(statuses)
            setDisplayTypes(displayTypesResponse)

            setValues({
                path: pageResponse.page.path,
                name: pageResponse.page.name,
                title: pageResponse.page.title,
                description: pageResponse.page.description,
                status: pageResponse.page.status,
            })
        } catch {
            setErrorMessage("No se pudo cargar la página.")
        } finally {
            setIsLoading(false)
            setIsDisplayTypesLoading(false)
        }
    }

    const sections = useMemo(() => {
        const searchValue = sectionsSearch.trim().toLowerCase()

        if (!searchValue) {
            return pageSections
        }

        return pageSections.filter((section) => {
            return (
                section.name.toLowerCase().includes(searchValue) ||
                section.template.toLowerCase().includes(searchValue) ||
                String(section.displayTypeCode ?? "")
                    .toLowerCase()
                    .includes(searchValue)
            )
        })
    }, [pageSections, sectionsSearch])

    async function savePage(nextStatus?: PageStatus) {
        if (!id) {
            return null
        }

        const statusToSave = nextStatus ?? values.status
        const statusId = getStatusIdByPageStatus(statusOptions, statusToSave)

        if (!statusId) {
            setErrorMessage("No existe un estado válido para actualizar la página.")
            return null
        }

        if (!values.name.trim() || !values.path.trim() || !values.title.trim()) {
            setErrorMessage("Completa Name, Path y Title antes de guardar.")
            return null
        }

        const updatedPage = await updatePage(id, {
            path: values.path.trim(),
            name: values.name.trim(),
            statusId,
            title: values.title.trim(),
            description: values.description.trim(),
            typeLevel: currentPage?.typeLevel ?? "ONE_LEVEL",
            images: [],
            links: [],
        })

        setCurrentPage(updatedPage)

        return updatedPage
    }

    async function handleSubmit() {
        try {
            setIsSubmitting(true)
            setErrorMessage("")

            await savePage()
            navigate(APP_ROUTES.pages)
        } catch {
            setErrorMessage("No se pudo actualizar la página.")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleToggleStatus() {
        if (!id) {
            return
        }

        const nextStatus: PageStatus =
            values.status === "active" ? "inactive" : "active"

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            if (nextStatus === "active") {
                const publishedPage = await publishPage(id)

                setCurrentPage(publishedPage)
                setValues((currentValues) => ({
                    ...currentValues,
                    status: publishedPage.status,
                }))
                return
            }

            const updatedPage = await savePage(nextStatus)

            if (updatedPage) {
                setValues((currentValues) => ({
                    ...currentValues,
                    status: updatedPage.status,
                }))
            }
        } catch {
            setErrorMessage("No se pudo cambiar el estado de la página.")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleCreateSection(displayType: CommonTypeOption) {
        if (!currentPage) {
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            const newSection = await createSectionForPage(currentPage, {
                name: createSectionNameFromDisplayType(displayType),
                displayTypeId: displayType.id,
                displayOrder: pageSections.length + 1,
                isVisible: true,
                typeLevel: "ONE_LEVEL",
            })

            setPageSections((currentSections) =>
                [...currentSections, newSection].sort(
                    (firstSection, secondSection) =>
                        firstSection.order - secondSection.order,
                ),
            )
            setIsTemplatePickerOpen(false)
            navigate(getSectionContentPath(currentPage.id, newSection.id))
        } catch {
            setErrorMessage("No se pudo crear la sección.")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleSectionsReorder(nextSections: PageSection[]) {
        if (!currentPage || sectionsSearch.trim()) {
            return
        }

        const previousSections = pageSections

        try {
            setPageSections(nextSections)
            setErrorMessage("")

            await Promise.all(
                nextSections.map((section) => {
                    const displayTypeId = getDisplayTypeIdForSection(
                        displayTypes,
                        section,
                    )

                    if (!displayTypeId) {
                        throw new Error("Missing displayTypeId")
                    }

                    return updateSection(section, {
                        name: section.name,
                        displayTypeId,
                        displayOrder: section.order,
                        isVisible: section.isVisible,
                        typeLevel: section.typeLevel,
                    })
                }),
            )
        } catch {
            setPageSections(previousSections)
            setErrorMessage("No se pudo actualizar el orden de las secciones.")
        }
    }

    async function handleDeleteSection(sectionId: string) {
        if (!currentPage) {
            return
        }

        try {
            setErrorMessage("")
            await removeSectionFromPage(sectionId, currentPage.id)

            setPageSections((currentSections) =>
                currentSections
                    .filter((section) => section.id !== sectionId)
                    .map((section, index) => ({
                        ...section,
                        order: index + 1,
                    })),
            )
        } catch {
            setErrorMessage("No se pudo quitar la sección de esta página.")
        }
    }

    function handleEditSection(section: PageSection) {
        if (!currentPage) {
            return
        }

        navigate(getSectionContentPath(currentPage.id, section.id))
    }

    if (isLoading) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-sm font-bold text-alquimia-black shadow-sm">
                Cargando página...
            </div>
        )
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
                    disabled={isSubmitting}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-danger px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {values.status === "active"
                        ? "Marcar como Inactivo"
                        : "Marcar como Activo"}
                </button>
            </section>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <PageForm
                values={values}
                submitLabel="Guardar cambios"
                statusOptions={statusOptions}
                isSubmitting={isSubmitting}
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
                displayTypes={displayTypes}
                isLoading={isDisplayTypesLoading}
                onClose={() => setIsTemplatePickerOpen(false)}
                onSelectDisplayType={handleCreateSection}
            />
        </div>
    )
}