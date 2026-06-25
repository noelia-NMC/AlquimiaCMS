import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { CardActionsPanel } from "../components/CardActionsPanel"
import { CardForm } from "../components/CardForm"
import { CardLanguageSelector } from "../components/CardLanguageSelector"
import { CardMediaPanel } from "../components/CardMediaPanel"
import {
    getActionTypes,
    getLinkTargetTypes,
    getLinkTypes,
    getRoleMediaTypes,
} from "../services/cardCommonTypesService"
import {
    createCard,
    createEmptyCardFormValues,
    getCardById,
    updateCard,
} from "../services/cardsService"
import type {
    BuilderCard,
    CardFormValues,
    CardLanguage,
    CommonTypeOption,
} from "../types/card.types"
import { getErrorMessage } from "../utils/cardApiHelpers"

interface CreateCardLocationState {
    returnTo?: string
    returnLabel?: string
    sourceSectionId?: string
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

function getLocationState(value: unknown): CreateCardLocationState {
    if (!value || typeof value !== "object") {
        return {}
    }

    const state = value as CreateCardLocationState

    return {
        returnTo: typeof state.returnTo === "string" ? state.returnTo : undefined,
        returnLabel:
            typeof state.returnLabel === "string" ? state.returnLabel : undefined,
        sourceSectionId:
            typeof state.sourceSectionId === "string"
                ? state.sourceSectionId
                : undefined,
    }
}

function getHeaderTitle(createdCard: BuilderCard | null) {
    if (createdCard) {
        return "Editar card creada"
    }

    return "Crear card"
}

function getHeaderDescription(createdCard: BuilderCard | null) {
    if (createdCard) {
        return "La card ya fue creada. Puedes seguir actualizando su contenido y agregar actions o imágenes/videos propios con cardId."
    }

    return "Crea una card global. Después podrás asignarla a una sección desde el módulo Sections o crearla directamente ligada a una sección."
}

export function CreateCardPage() {
    const navigate = useNavigate()
    const location = useLocation()

    const navigationState = useMemo(
        () => getLocationState(location.state),
        [location.state],
    )

    const returnTo = navigationState.returnTo ?? APP_ROUTES.cards
    const returnLabel = navigationState.returnLabel ?? "Cards"

    const [values, setValues] = useState<CardFormValues>(
        createEmptyCardFormValues(),
    )
    const [createdCard, setCreatedCard] = useState<BuilderCard | null>(null)

    const [language, setLanguage] = useState<CardLanguage>("en")
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)

    const [roleMediaTypes, setRoleMediaTypes] = useState<CommonTypeOption[]>([])
    const [actionTypes, setActionTypes] = useState<CommonTypeOption[]>([])
    const [linkTypes, setLinkTypes] = useState<CommonTypeOption[]>([])
    const [linkTargetTypes, setLinkTargetTypes] = useState<CommonTypeOption[]>([])

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isLoadingTypes, setIsLoadingTypes] = useState(true)
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")

    useEffect(() => {
        loadCommonTypes()
    }, [])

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

    function closeFeedback() {
        setErrorMessage("")
        setSuccessMessage("")
    }

    async function loadCommonTypes() {
        try {
            setIsLoadingTypes(true)

            const [
                roleMediaTypesResponse,
                actionTypesResponse,
                linkTypesResponse,
                linkTargetTypesResponse,
            ] = await Promise.all([
                getRoleMediaTypes(),
                getActionTypes(),
                getLinkTypes(),
                getLinkTargetTypes(),
            ])

            setRoleMediaTypes(roleMediaTypesResponse)
            setActionTypes(actionTypesResponse)
            setLinkTypes(linkTypesResponse)
            setLinkTargetTypes(linkTargetTypesResponse)
        } catch {
            setRoleMediaTypes([])
            setActionTypes([])
            setLinkTypes([])
            setLinkTargetTypes([])
        } finally {
            setIsLoadingTypes(false)
        }
    }

    async function handleRefreshCreatedCard() {
        if (!createdCard) {
            return
        }

        try {
            const cardResponse = await getCardById(createdCard.id)

            setCreatedCard(cardResponse)
        } catch (error) {
            setErrorMessage(
                getErrorMessage(
                    error,
                    "No se pudo refrescar la información de la card.",
                ),
            )
        }
    }

    async function handleSubmit() {
        if (!values.title.trim()) {
            setErrorMessage("Completa el Title default / English antes de guardar.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")
            setSuccessMessage("")

            if (createdCard) {
                await updateCard(createdCard.id, values)

                const refreshedCard = await getCardById(createdCard.id)

                setCreatedCard(refreshedCard)
                setSuccessMessage("Card actualizada correctamente.")
                return
            }

            const newCard = await createCard(values, {
                sectionId: navigationState.sourceSectionId,
            })

            const refreshedCard = await getCardById(newCard.id)

            setCreatedCard(refreshedCard)
            setSuccessMessage(
                navigationState.sourceSectionId
                    ? "Card creada y asignada a la sección correctamente."
                    : "Card creada correctamente. Ahora puedes agregar actions y media.",
            )
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo guardar la card."))
        } finally {
            setIsSubmitting(false)
        }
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

            <section className="flex flex-col gap-5 border-b border-alquimia-border pb-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(returnTo)}
                        className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Volver"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                            <button
                                type="button"
                                onClick={() => navigate(returnTo)}
                                className="font-bold text-alquimia-black transition hover:text-alquimia-gold"
                            >
                                {returnLabel}
                            </button>
                            <span>/</span>
                            <span>Crear</span>
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                            {getHeaderTitle(createdCard)}
                        </h1>

                        <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                            {getHeaderDescription(createdCard)}
                        </p>
                    </div>
                </div>

                <CardLanguageSelector
                    language={language}
                    isOpen={isLanguageOpen}
                    onToggle={() => setIsLanguageOpen((isOpen) => !isOpen)}
                    onSelect={(nextLanguage) => {
                        setLanguage(nextLanguage)
                        setIsLanguageOpen(false)
                    }}
                />
            </section>

            {isLoadingTypes ? (
                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-4 text-sm font-bold text-alquimia-black shadow-sm">
                    Cargando tipos para actions y media...
                </div>
            ) : null}

            <CardForm
                values={values}
                language={language}
                submitLabel={createdCard ? "Guardar cambios" : "Crear card"}
                isSubmitting={isSubmitting}
                onChange={setValues}
                onSubmit={handleSubmit}
                onCancel={() => navigate(returnTo)}
            />

            {createdCard ? (
                <>
                    <CardActionsPanel
                        actions={createdCard.actions}
                        owner={{ cardId: createdCard.id }}
                        language={language}
                        actionTypes={actionTypes}
                        linkTypes={linkTypes}
                        linkTargetTypes={linkTargetTypes}
                        onRefresh={handleRefreshCreatedCard}
                    />

                    <CardMediaPanel
                        media={createdCard.images}
                        owner={{ cardId: createdCard.id }}
                        roleMediaTypes={roleMediaTypes}
                        onRefresh={handleRefreshCreatedCard}
                    />
                </>
            ) : null}
        </div>
    )
}