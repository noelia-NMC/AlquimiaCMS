import { useEffect, useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { SectionBaseForm } from "../components/SectionBaseForm"
import { getSectionDisplayTypes } from "../services/commonTypesService"
import { getSectionPageOptions } from "../services/sectionPagesService"
import {
    createEmptySectionFormValues,
    createSection,
    createSectionPayloadFromForm,
} from "../services/sectionsService"
import type {
    CommonTypeOption,
    SectionFormValues,
    SectionPageOption,
} from "../types/section.types"
import { getErrorMessage } from "../utils/apiHelpers"

interface CreateSectionLocationState {
    returnTo?: string
    returnLabel?: string
    sourcePageId?: string
}

function getLocationState(value: unknown): CreateSectionLocationState {
    if (!value || typeof value !== "object") {
        return {}
    }

    const state = value as CreateSectionLocationState

    return {
        returnTo: typeof state.returnTo === "string" ? state.returnTo : undefined,
        returnLabel:
            typeof state.returnLabel === "string" ? state.returnLabel : undefined,
        sourcePageId:
            typeof state.sourcePageId === "string" ? state.sourcePageId : undefined,
    }
}

export function CreateSectionPage() {
    const navigate = useNavigate()
    const location = useLocation()

    const navigationState = useMemo(
        () => getLocationState(location.state),
        [location.state],
    )

    const returnTo = navigationState.returnTo ?? APP_ROUTES.sections

    const [values, setValues] = useState<SectionFormValues>(() => ({
        ...createEmptySectionFormValues(),
        pageId: navigationState.sourcePageId ?? "",
    }))

    const [displayTypes, setDisplayTypes] = useState<CommonTypeOption[]>([])
    const [pageOptions, setPageOptions] = useState<SectionPageOption[]>([])
    const [isLoadingTypes, setIsLoadingTypes] = useState(true)
    const [isLoadingPages, setIsLoadingPages] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadInitialData()
    }, [])

    async function loadInitialData() {
        await Promise.all([loadDisplayTypes(), loadPages()])
    }

    async function loadDisplayTypes() {
        try {
            setIsLoadingTypes(true)
            setErrorMessage("")

            const displayTypesResponse = await getSectionDisplayTypes()

            setDisplayTypes(displayTypesResponse)
        } catch {
            setErrorMessage("No se pudieron cargar los tipos de sección.")
        } finally {
            setIsLoadingTypes(false)
        }
    }

    async function loadPages() {
        try {
            setIsLoadingPages(true)

            const pagesResponse = await getSectionPageOptions()

            setPageOptions(pagesResponse)
        } catch {
            setPageOptions([])
        } finally {
            setIsLoadingPages(false)
        }
    }

    async function handleSubmit() {
        if (!values.name.trim()) {
            setErrorMessage("Completa el nombre de la sección.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            const payload = createSectionPayloadFromForm(values)

            const newSection = await createSection({
                name: payload.name,
                title: payload.title,
                description: payload.description,
                displayTypeId: payload.displayTypeId,
                displayOrder: payload.displayOrder,
                isVisible: payload.isVisible,
                typeLevel: payload.typeLevel,
                pageId: payload.pageId,
                texts: payload.texts,
            })

            navigate(APP_ROUTES.sectionsEdit.replace(":id", newSection.id), {
                state: navigationState,
            })
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo crear la sección."))
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="space-y-8">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                        <button
                            type="button"
                            onClick={() => navigate(returnTo)}
                            className="font-bold text-alquimia-black transition hover:text-alquimia-gold"
                        >
                            Sections
                        </button>

                        <span>/</span>
                        <span>Crear</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        Crear sección
                    </h1>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        Crea la estructura base de la sección. Luego podrás asignar
                        cards existentes, imágenes, videos y actions desde la edición.
                    </p>
                </div>
            </section>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            {isLoadingTypes ? (
                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-4 text-sm font-bold text-alquimia-black shadow-sm">
                    Cargando tipos visuales...
                </div>
            ) : null}

            <SectionBaseForm
                values={values}
                displayTypes={displayTypes}
                pageOptions={pageOptions}
                submitLabel="Crear sección"
                isSubmitting={isSubmitting}
                isLoadingPages={isLoadingPages}
                showPageIdField={!navigationState.sourcePageId}
                onChange={setValues}
                onSubmit={handleSubmit}
                onCancel={() => navigate(returnTo)}
            />
        </div>
    )
}