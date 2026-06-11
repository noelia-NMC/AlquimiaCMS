import { ArrowLeft, CheckCircle2 } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { PageCardsContentPanel } from "../components/PageCardsContentPanel"
import { PageSectionActionsPanel } from "../components/PageSectionActionsPanel"
import { PageSectionBaseContentPanel } from "../components/PageSectionBaseContentPanel"
import { PageSectionMediaPanel } from "../components/PageSectionMediaPanel"
import { SectionLanguageSelector } from "../components/SectionLanguageSelector"
import {
    getActionTypes,
    getLinkTargetTypes,
    getLinkTypes,
    getPageSectionDisplayTypes,
    getRoleMediaTypes,
} from "../services/pageCommonTypesService"
import { getPublicSectionContent } from "../services/pageSectionContentService"
import { getPageById } from "../services/pagesService"
import type {
    CmsPage,
    CommonTypeOption,
    PageSection,
    SectionLanguage,
} from "../types/page.types"

function getEditPagePath(pageId: string) {
    return APP_ROUTES.pagesEdit.replace(":id", pageId)
}

export function SectionContentPage() {
    const { pageId, sectionId } = useParams()
    const navigate = useNavigate()

    const [page, setPage] = useState<CmsPage | null>(null)
    const [section, setSection] = useState<PageSection | null>(null)

    const [language, setLanguage] = useState<SectionLanguage>("es")
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)

    const [displayTypes, setDisplayTypes] = useState<CommonTypeOption[]>([])
    const [actionTypes, setActionTypes] = useState<CommonTypeOption[]>([])
    const [linkTypes, setLinkTypes] = useState<CommonTypeOption[]>([])
    const [linkTargetTypes, setLinkTargetTypes] = useState<CommonTypeOption[]>([])
    const [roleMediaTypes, setRoleMediaTypes] = useState<CommonTypeOption[]>([])

    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")

    useEffect(() => {
        loadInitialData()
    }, [pageId, sectionId])

    useEffect(() => {
        if (!successMessage) {
            return
        }

        const timeoutId = window.setTimeout(() => {
            setSuccessMessage("")
        }, 2600)

        return () => window.clearTimeout(timeoutId)
    }, [successMessage])

    async function loadInitialData() {
        await Promise.all([loadPageSection(), loadCommonTypes()])
    }

    async function loadCommonTypes() {
        try {
            const [
                displayTypesResponse,
                actionTypesResponse,
                linkTypesResponse,
                linkTargetTypesResponse,
                roleMediaTypesResponse,
            ] = await Promise.all([
                getPageSectionDisplayTypes(),
                getActionTypes(),
                getLinkTypes(),
                getLinkTargetTypes(),
                getRoleMediaTypes(),
            ])

            setDisplayTypes(displayTypesResponse)
            setActionTypes(actionTypesResponse)
            setLinkTypes(linkTypesResponse)
            setLinkTargetTypes(linkTargetTypesResponse)
            setRoleMediaTypes(roleMediaTypesResponse)
        } catch {
            setDisplayTypes([])
            setActionTypes([])
            setLinkTypes([])
            setLinkTargetTypes([])
            setRoleMediaTypes([])
        }
    }

    async function loadPageSection() {
        if (!pageId || !sectionId) {
            setIsLoading(false)
            setErrorMessage("No se recibió un pageId o sectionId válido.")
            return
        }

        try {
            setIsLoading(true)
            setErrorMessage("")

            const pageResponse = await getPageById(pageId)
            const assignedSection = pageResponse.sections.find(
                (currentSection) => currentSection.id === sectionId,
            )

            setPage(pageResponse.page)

            if (!assignedSection) {
                setSection(null)
                setErrorMessage("La sección no está asignada a esta página.")
                return
            }

            const fullSection = await getPublicSectionContent(sectionId, {
                id: pageResponse.page.id,
                name: pageResponse.page.name,
            })

            setSection(fullSection)
        } catch {
            setErrorMessage("No se pudo cargar la sección asignada a la página.")
        } finally {
            setIsLoading(false)
        }
    }

    function goBackToPageSections() {
        if (pageId) {
            navigate(getEditPagePath(pageId))
            return
        }

        navigate(APP_ROUTES.pages)
    }

    function handleSuccess(message: string) {
        setErrorMessage("")
        setSuccessMessage(message)
    }

    function handleError(message: string) {
        setSuccessMessage("")
        setErrorMessage(message)
    }

    if (isLoading) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-sm font-bold text-alquimia-black shadow-sm">
                Cargando información de la sección...
            </div>
        )
    }

    return (
        <section className="space-y-8">
            <div className="flex flex-col gap-5 border-b border-alquimia-border pb-5 xl:flex-row xl:items-start xl:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                    <button
                        type="button"
                        onClick={goBackToPageSections}
                        className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Volver"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold text-alquimia-black">
                            <Link
                                to={APP_ROUTES.pages}
                                className="transition hover:text-alquimia-gold"
                            >
                                Páginas
                            </Link>

                            <span>/</span>

                            {pageId ? (
                                <Link
                                    to={getEditPagePath(pageId)}
                                    className="transition hover:text-alquimia-gold"
                                >
                                    {page?.name ?? "Editar página"}
                                </Link>
                            ) : (
                                <span>Editar página</span>
                            )}

                            <span>/</span>
                            <span>Editar contenido</span>
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                            {section?.name ?? "Sección no encontrada"}
                        </h1>

                        <p className="mt-2 max-w-4xl text-sm font-bold leading-6 text-alquimia-black">
                            Desde Pages editas el contenido base de la sección,
                            sus cards asignadas, y sus actions/media propios. Los
                            actions y media propios de la sección se guardan usando
                            sectionId.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <SectionLanguageSelector
                        language={language}
                        isOpen={isLanguageOpen}
                        onToggle={() => setIsLanguageOpen((isOpen) => !isOpen)}
                        onSelect={(nextLanguage) => {
                            setLanguage(nextLanguage)
                            setIsLanguageOpen(false)
                        }}
                    />

                    <button
                        type="button"
                        onClick={goBackToPageSections}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        Volver a la página
                    </button>
                </div>
            </div>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            {successMessage ? (
                <div className="fixed right-6 top-6 z-[90] flex max-w-sm items-center gap-3 rounded-2xl border border-alquimia-success/30 bg-alquimia-white px-5 py-4 text-sm font-bold text-alquimia-success shadow-2xl">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>{successMessage}</span>
                </div>
            ) : null}

            {section ? (
                <>
                    <PageSectionBaseContentPanel
                        section={section}
                        language={language}
                        displayTypes={displayTypes}
                        onRefresh={loadPageSection}
                        onSuccess={handleSuccess}
                        onError={handleError}
                    />

                    <PageCardsContentPanel
                        cards={section.cards}
                        language={language}
                        actionTypes={actionTypes}
                        linkTypes={linkTypes}
                        linkTargetTypes={linkTargetTypes}
                        roleMediaTypes={roleMediaTypes}
                        onRefresh={loadPageSection}
                        onSuccess={handleSuccess}
                        onError={handleError}
                    />

                    <PageSectionActionsPanel
                        sectionId={section.id}
                        actions={section.actions}
                        language={language}
                        actionTypes={actionTypes}
                        linkTypes={linkTypes}
                        linkTargetTypes={linkTargetTypes}
                        onRefresh={loadPageSection}
                        onSuccess={handleSuccess}
                        onError={handleError}
                    />

                    <PageSectionMediaPanel
                        sectionId={section.id}
                        media={section.images}
                        roleMediaTypes={roleMediaTypes}
                        onRefresh={loadPageSection}
                        onSuccess={handleSuccess}
                        onError={handleError}
                    />
                </>
            ) : null}
        </section>
    )
}