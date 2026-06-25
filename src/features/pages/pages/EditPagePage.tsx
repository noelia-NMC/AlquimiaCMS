import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { PageForm } from "../components/PageForm"
import { PageSectionsListView } from "../components/PageSectionsListView"
import { SectionPickerModal } from "../components/SectionPickerModal"
import { getPageSectionDisplayTypes } from "../services/pageCommonTypesService"
import {
    assignSectionToPage,
    getDisplayTypeIdForSection,
    getSectionsCatalog,
    removeSectionFromPage,
    updateSection,
} from "../services/pageSectionsService"
import { getPageById, publishPage, updatePage } from "../services/pagesService"
import {
    getPageStatuses,
    getStatusIdByPageStatus,
} from "../services/pageStatusService"
import type {
    CmsPage,
    CommonTypeOption,
    PageFormValues,
    PageSection,
    PageStatus,
    PageStatusOption,
} from "../types/page.types"

function getPageSectionContentPath(pageId: string, sectionId: string) {
    return APP_ROUTES.pagesSectionContent
        .replace(":pageId", pageId)
        .replace(":sectionId", sectionId)
}

function sortSections(sections: PageSection[]) {
    return [...sections].sort((firstSection, secondSection) => {
        if (firstSection.order !== secondSection.order) {
            return firstSection.order - secondSection.order
        }

        return firstSection.name.localeCompare(secondSection.name)
    })
}

export function EditPagePage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [currentPage, setCurrentPage] = useState<CmsPage | null>(null)
    const [pageSections, setPageSections] = useState<PageSection[]>([])
    const [sectionsCatalog, setSectionsCatalog] = useState<PageSection[]>([])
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
    const [isSectionPickerOpen, setIsSectionPickerOpen] = useState(false)
    const [isSectionsCatalogLoading, setIsSectionsCatalogLoading] = useState(false)
    const [isAssigningSection, setIsAssigningSection] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadPageData()
    }, [id])

    async function loadPageData() {
        if (!id) {
            setIsLoading(false)
            setErrorMessage("No existe un ID válido para editar la página.")
            return
        }

        try {
            setIsLoading(true)
            setErrorMessage("")

            const [pageResponse, statuses, displayTypesResponse] =
                await Promise.all([
                    getPageById(id),
                    getPageStatuses(),
                    getPageSectionDisplayTypes(),
                ])

            setCurrentPage(pageResponse.page)
            setPageSections(sortSections(pageResponse.sections))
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
        }
    }

    async function loadSectionsCatalog() {
        try {
            setIsSectionsCatalogLoading(true)
            setErrorMessage("")

            const sectionsResponse = await getSectionsCatalog()

            setSectionsCatalog(sortSections(sectionsResponse))
        } catch {
            setSectionsCatalog([])
            setErrorMessage("No se pudieron cargar las secciones disponibles.")
        } finally {
            setIsSectionsCatalogLoading(false)
        }
    }

    async function openSectionPicker() {
        setIsSectionPickerOpen(true)
        await loadSectionsCatalog()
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
                    .includes(searchValue) ||
                String(section.title ?? "")
                    .toLowerCase()
                    .includes(searchValue) ||
                String(section.description ?? "")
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
            actions: [],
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

    async function handleAssignExistingSection(section: PageSection) {
        if (!currentPage) {
            return
        }

        const alreadyAssigned = pageSections.some(
            (currentSection) => currentSection.id === section.id,
        )

        if (alreadyAssigned) {
            return
        }

        try {
            setIsAssigningSection(true)
            setErrorMessage("")

            await assignSectionToPage(section.id, currentPage.id)

            const refreshedPage = await getPageById(currentPage.id)

            setCurrentPage(refreshedPage.page)
            setPageSections(sortSections(refreshedPage.sections))
            setIsSectionPickerOpen(false)

            navigate(getPageSectionContentPath(currentPage.id, section.id))
        } catch {
            setErrorMessage("No se pudo asignar la sección a esta página.")
        } finally {
            setIsAssigningSection(false)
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

        navigate(getPageSectionContentPath(currentPage.id, section.id))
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
                onAdd={openSectionPicker}
                onEdit={handleEditSection}
                onReorder={sectionsSearch.trim() ? undefined : handleSectionsReorder}
                onDelete={handleDeleteSection}
                emptyTitle="No hay secciones registradas"
                emptyDescription="Agrega una sección para comenzar a construir esta página."
            />

            <SectionPickerModal
                isOpen={isSectionPickerOpen}
                sections={sectionsCatalog}
                assignedSectionIds={pageSections.map((section) => section.id)}
                isLoading={isSectionsCatalogLoading}
                isSubmitting={isAssigningSection}
                onClose={() => setIsSectionPickerOpen(false)}
                onSelectSection={handleAssignExistingSection}
            />
        </div>
    )
}