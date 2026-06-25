import {
    AlertTriangle,
    ArrowLeft,
    Check,
    CheckCircle2,
    ChevronDown,
    Globe2,
    Save,
    X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { SectionActionsPanel } from "../components/SectionActionsPanel"
import { SectionBaseForm } from "../components/SectionBaseForm"
import { SectionCardsPanel } from "../components/SectionCardsPanel"
import { SectionMediaPanel } from "../components/SectionMediaPanel"
import {
    getActionTypes,
    getLinkTargetTypes,
    getLinkTypes,
    getRoleMediaTypes,
    getSectionDisplayTypes,
} from "../services/commonTypesService"
import {
    createSectionPayloadFromForm,
    getSectionById,
    updateSection,
} from "../services/sectionsService"
import type {
    BuilderSection,
    CommonTypeOption,
    SectionFormValues,
    SectionLanguage,
} from "../types/section.types"
import { getErrorMessage } from "../utils/apiHelpers"
import { findTypeIdByValue, getSectionBehavior } from "../utils/sectionMappers"

const languageLabels: Record<SectionLanguage, string> = {
    es: "Español",
    en: "English",
}

interface FloatingFeedbackModalProps {
    type: "success" | "error"
    title: string
    description: string
    onClose: () => void
}

function FloatingFeedbackModal({
    type,
    title,
    description,
    onClose,
}: FloatingFeedbackModalProps) {
    const isSuccess = type === "success"
    const Icon = isSuccess ? CheckCircle2 : AlertTriangle

    return (
        <div className="pointer-events-none fixed inset-x-0 top-5 z-120 flex justify-center px-4 sm:inset-x-auto sm:right-5 sm:justify-end">
            <div
                role={isSuccess ? "status" : "alert"}
                className={`pointer-events-auto w-full max-w-md overflow-hidden rounded-2xl border bg-alquimia-white shadow-2xl ${
                    isSuccess
                        ? "border-alquimia-success/30"
                        : "border-alquimia-danger/30"
                }`}
            >
                <div className="flex items-start gap-4 px-5 py-4">
                    <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                            isSuccess
                                ? "bg-alquimia-success/10 text-alquimia-success"
                                : "bg-alquimia-danger/10 text-alquimia-danger"
                        }`}
                    >
                        <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h3
                            className={`text-sm font-bold ${
                                isSuccess
                                    ? "text-alquimia-success"
                                    : "text-alquimia-danger"
                            }`}
                        >
                            {title}
                        </h3>

                        <p className="mt-1 text-sm font-semibold leading-6 text-alquimia-black">
                            {description}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Cerrar mensaje"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="h-1 w-full bg-alquimia-cream/50">
                    <div
                        className={`h-full w-full ${
                            isSuccess
                                ? "bg-alquimia-success"
                                : "bg-alquimia-danger"
                        }`}
                    />
                </div>
            </div>
        </div>
    )
}

function createInitialSectionValues(): SectionFormValues {
    return {
        name: "",
        title: "",
        description: "",
        titleEn: "",
        descriptionEn: "",
        titleEs: "",
        descriptionEs: "",
        displayTypeId: "",
        displayOrder: 1,
        isVisible: true,
        typeLevel: "ONE_LEVEL",
        pageId: "",
    }
}

function getStateReturnTo(locationState: unknown) {
    if (
        locationState &&
        typeof locationState === "object" &&
        "returnTo" in locationState &&
        typeof locationState.returnTo === "string"
    ) {
        return locationState.returnTo
    }

    return ""
}

function mapSectionToFormValues(
    section: BuilderSection,
    displayTypes: CommonTypeOption[],
): SectionFormValues {
    const displayTypeId =
        section.displayTypeId || findTypeIdByValue(displayTypes, section.displayType)

    return {
        name: section.name,
        title: section.title,
        description: section.description,
        titleEn: section.texts?.en?.title ?? "",
        descriptionEn: section.texts?.en?.description ?? "",
        titleEs: section.texts?.es?.title ?? "",
        descriptionEs: section.texts?.es?.description ?? "",
        displayTypeId,
        displayOrder: section.displayOrder,
        isVisible: section.isVisible,
        typeLevel: section.typeLevel,
        pageId: section.pageId,
    }
}

export function EditSectionPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const location = useLocation()

    const [section, setSection] = useState<BuilderSection | null>(null)
    const [values, setValues] = useState<SectionFormValues>(
        createInitialSectionValues(),
    )

    const [displayTypes, setDisplayTypes] = useState<CommonTypeOption[]>([])
    const [roleMediaTypes, setRoleMediaTypes] = useState<CommonTypeOption[]>([])
    const [actionTypes, setActionTypes] = useState<CommonTypeOption[]>([])
    const [linkTypes, setLinkTypes] = useState<CommonTypeOption[]>([])
    const [linkTargetTypes, setLinkTargetTypes] = useState<CommonTypeOption[]>([])

    const [language, setLanguage] = useState<SectionLanguage>("en")
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)

    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")

    useEffect(() => {
        loadSectionEditor()
    }, [id])

    useEffect(() => {
        if (!errorMessage && !successMessage) {
            return
        }

        const timeoutId = window.setTimeout(() => {
            setErrorMessage("")
            setSuccessMessage("")
        }, errorMessage ? 4200 : 3000)

        return () => window.clearTimeout(timeoutId)
    }, [errorMessage, successMessage])

    const searchParams = new URLSearchParams(location.search)
    const pageIdFromQuery = searchParams.get("pageId") ?? ""
    const returnToFromState = getStateReturnTo(location.state)

    const backPath = useMemo(() => {
        if (returnToFromState) {
            return returnToFromState
        }

        const relatedPageId = pageIdFromQuery || section?.pageId || ""

        if (relatedPageId) {
            return APP_ROUTES.pagesEdit.replace(":id", relatedPageId)
        }

        return APP_ROUTES.sections
    }, [pageIdFromQuery, returnToFromState, section?.pageId])

    const selectedDisplayType = useMemo(() => {
        return displayTypes.find(
            (displayType) => displayType.id === values.displayTypeId,
        )
    }, [displayTypes, values.displayTypeId])

    const selectedDisplayTypeCode =
        selectedDisplayType?.code || section?.displayType || ""

    const behavior = useMemo(() => {
        return getSectionBehavior(selectedDisplayTypeCode)
    }, [selectedDisplayTypeCode])

    function closeFeedback() {
        setErrorMessage("")
        setSuccessMessage("")
    }

    async function loadSectionEditor() {
        if (!id) {
            setErrorMessage("No existe un ID válido para editar la sección.")
            setIsLoading(false)
            return
        }

        try {
            setIsLoading(true)
            setErrorMessage("")
            setSuccessMessage("")

            const [
                sectionResponse,
                displayTypesResponse,
                roleMediaTypesResponse,
                actionTypesResponse,
                linkTypesResponse,
                linkTargetTypesResponse,
            ] = await Promise.all([
                getSectionById(id),
                getSectionDisplayTypes(),
                getRoleMediaTypes(),
                getActionTypes(),
                getLinkTypes(),
                getLinkTargetTypes(),
            ])

            setSection(sectionResponse)
            setDisplayTypes(displayTypesResponse)
            setRoleMediaTypes(roleMediaTypesResponse)
            setActionTypes(actionTypesResponse)
            setLinkTypes(linkTypesResponse)
            setLinkTargetTypes(linkTargetTypesResponse)
            setValues(mapSectionToFormValues(sectionResponse, displayTypesResponse))
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo cargar la sección."))
        } finally {
            setIsLoading(false)
        }
    }

    async function handleRefreshSection() {
        if (!id) {
            return
        }

        try {
            setErrorMessage("")

            const sectionResponse = await getSectionById(id)
            const nextValues = mapSectionToFormValues(sectionResponse, displayTypes)

            setSection(sectionResponse)
            setValues((currentValues) => ({
                ...currentValues,
                ...nextValues,
                displayTypeId: nextValues.displayTypeId || currentValues.displayTypeId,
            }))
        } catch {
            setErrorMessage("No se pudo refrescar el contenido de la sección.")
        }
    }

    async function handleSaveSection(shouldNavigateBack = true) {
        if (!id) {
            return
        }

        if (!values.name.trim()) {
            setErrorMessage("Completa el nombre de la sección.")
            return
        }

        if (!values.displayTypeId) {
            setErrorMessage("Selecciona un tipo visual para la sección.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")
            setSuccessMessage("")

            const payload = createSectionPayloadFromForm(values)

            const updatedSection = await updateSection(id, {
                name: payload.name,
                title: payload.title,
                description: payload.description,
                displayTypeId: payload.displayTypeId,
                displayOrder: payload.displayOrder,
                isVisible: payload.isVisible,
                typeLevel: payload.typeLevel,
                texts: payload.texts,
            })

            setSection(updatedSection)
            setValues(mapSectionToFormValues(updatedSection, displayTypes))
            setSuccessMessage("Sección guardada correctamente.")

            if (shouldNavigateBack) {
                navigate(backPath)
            }
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo guardar la sección."))
        } finally {
            setIsSubmitting(false)
        }
    }

    function handleBack() {
        navigate(backPath)
    }

    if (isLoading) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-sm font-bold text-alquimia-black shadow-sm">
                Cargando sección...
            </div>
        )
    }

    if (!section) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 shadow-sm">
                {errorMessage ? (
                    <FloatingFeedbackModal
                        type="error"
                        title="Ocurrió un problema"
                        description={errorMessage}
                        onClose={closeFeedback}
                    />
                ) : null}

                <button
                    type="button"
                    onClick={handleBack}
                    className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-alquimia-black transition hover:text-alquimia-gold"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Volver
                </button>

                <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                    Sección no encontrada
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-bold leading-6 text-alquimia-black">
                    La sección que intentas editar no existe o fue eliminada.
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {errorMessage ? (
                <FloatingFeedbackModal
                    type="error"
                    title="Ocurrió un problema"
                    description={errorMessage}
                    onClose={closeFeedback}
                />
            ) : null}

            {successMessage ? (
                <FloatingFeedbackModal
                    type="success"
                    title="Operación realizada"
                    description={successMessage}
                    onClose={closeFeedback}
                />
            ) : null}

            <section className="flex flex-col gap-5 border-b border-alquimia-border pb-6 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <button
                        type="button"
                        onClick={handleBack}
                        className="mb-3 inline-flex items-center gap-2 text-sm font-bold text-alquimia-black transition hover:text-alquimia-gold"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Volver
                    </button>

                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                        <span>Sections</span>
                        <span>/</span>
                        <span>Editar</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        {section.name}
                    </h1>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        {behavior.helperText}
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() =>
                                setIsLanguageOpen((currentValue) => !currentValue)
                            }
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-blue px-5 text-sm font-bold text-alquimia-white transition hover:bg-alquimia-black/90"
                        >
                            <Globe2 className="h-4 w-4" />
                            {languageLabels[language]}
                            <ChevronDown className="h-4 w-4" />
                        </button>

                        {isLanguageOpen ? (
                            <div className="absolute right-0 top-13 z-20 w-40 rounded-xl border border-alquimia-border bg-alquimia-white p-1 shadow-xl">
                                {(["en", "es"] as SectionLanguage[]).map(
                                    (languageOption) => (
                                        <button
                                            key={languageOption}
                                            type="button"
                                            onClick={() => {
                                                setLanguage(languageOption)
                                                setIsLanguageOpen(false)
                                            }}
                                            className="flex h-10 w-full items-center justify-between rounded-lg px-3 text-left text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/50"
                                        >
                                            {languageLabels[languageOption]}
                                            {language === languageOption ? (
                                                <Check className="h-4 w-4" />
                                            ) : null}
                                        </button>
                                    ),
                                )}
                            </div>
                        ) : null}
                    </div>

                    <button
                        type="button"
                        onClick={() => handleSaveSection(true)}
                        disabled={isSubmitting}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Save className="mr-2 h-4 w-4" />
                        {isSubmitting ? "Guardando..." : "Guardar sección"}
                    </button>
                </div>
            </section>

            <SectionBaseForm
                values={values}
                displayTypes={displayTypes}
                submitLabel="Guardar sección"
                isSubmitting={isSubmitting}
                onChange={setValues}
                onSubmit={() => handleSaveSection(true)}
                onCancel={handleBack}
            />

            <SectionCardsPanel
                cards={section.cards}
                sectionId={section.id}
                language={language}
                roleMediaTypes={roleMediaTypes}
                actionTypes={actionTypes}
                linkTypes={linkTypes}
                linkTargetTypes={linkTargetTypes}
                onRefresh={handleRefreshSection}
            />

            <SectionActionsPanel
                title="Actions de la sección"
                description="Botones o enlaces generales de la sección."
                owner={{ sectionId: section.id }}
                actions={section.actions}
                language={language}
                actionTypes={actionTypes}
                linkTypes={linkTypes}
                linkTargetTypes={linkTargetTypes}
                onRefresh={handleRefreshSection}
            />

            <SectionMediaPanel
                title="Media de la sección"
                description="Imágenes o videos generales de la sección."
                owner={{ sectionId: section.id }}
                media={section.images}
                roleMediaTypes={roleMediaTypes}
                onRefresh={handleRefreshSection}
            />
        </div>
    )
}