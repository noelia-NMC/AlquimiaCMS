import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    Eye,
    ImageIcon,
    Link2,
    Pencil,
    Trash2,
    X,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { CardActionsPanel } from "../components/CardActionsPanel"
import { CardForm } from "../components/CardForm"
import { CardLanguageSelector } from "../components/CardLanguageSelector"
import { CardMediaPanel } from "../components/CardMediaPanel"
import { DeleteConfirmationModal } from "../components/DeleteConfirmationModal"
import {
    getActionTypes,
    getLinkTargetTypes,
    getLinkTypes,
    getRoleMediaTypes,
} from "../services/cardCommonTypesService"
import {
    createEmptyCardFormValues,
    deleteCard,
    getCardById,
    getCardTranslationByLanguage,
    mapCardToFormValues,
    updateCard,
} from "../services/cardsService"
import type {
    BuilderCard,
    CardAlignmentValue,
    CardFormValues,
    CardLanguage,
    CommonTypeOption,
} from "../types/card.types"
import { getErrorMessage } from "../utils/cardApiHelpers"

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

function getLanguageLabel(language: CardLanguage) {
    return language === "es" ? "español" : "default / English"
}

function getReadableAlignment(alignment: CardAlignmentValue) {
    if (alignment === "LEFT") {
        return "Izquierda"
    }

    if (alignment === "CENTER") {
        return "Centro"
    }

    if (alignment === "RIGHT") {
        return "Derecha"
    }

    return "Sin definir"
}

function getVisibleCardContent(values: CardFormValues, language: CardLanguage) {
    if (language === "es") {
        return {
            title: values.titleEs.trim() || "Sin título en español",
            subtitle: values.subtitleEs.trim() || "Sin subtítulo en español",
            content: values.contentEs.trim() || "Sin contenido en español",
        }
    }

    return {
        title: values.title.trim() || "Sin title default / English",
        subtitle: values.subtitle.trim() || "Sin subtitle default / English",
        content: values.content.trim() || "Sin content default / English",
    }
}

function getHeaderTitle(values: CardFormValues, language: CardLanguage) {
    const content = getVisibleCardContent(values, language)

    return content.title
}

interface CardContentSummaryProps {
    card: BuilderCard
    values: CardFormValues
    language: CardLanguage
    onEdit: () => void
    onDelete: () => void
}

function CardContentSummary({
    card,
    values,
    language,
    onEdit,
    onDelete,
}: CardContentSummaryProps) {
    const visibleContent = getVisibleCardContent(values, language)

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-alquimia-muted">
                        Card
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                        Contenido actual
                    </h2>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        Estás viendo el contenido en {getLanguageLabel(language)}.
                        Presiona editar para abrir el formulario con la data cargada.
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={onEdit}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                    >
                        <Pencil className="h-4 w-4" />
                        Editar contenido
                    </button>

                    <button
                        type="button"
                        onClick={onDelete}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-danger bg-alquimia-danger/10 px-5 text-sm font-bold text-alquimia-danger transition hover:bg-alquimia-danger hover:text-alquimia-white"
                    >
                        <Trash2 className="h-4 w-4" />
                        Eliminar card
                    </button>
                </div>
            </div>

            <div className="bg-alquimia-cream/20 p-5">
                <article className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-bold leading-7 text-alquimia-black">
                                {visibleContent.title}
                            </h3>

                            {visibleContent.subtitle ? (
                                <p className="mt-2 text-sm font-bold leading-6 text-alquimia-black">
                                    {visibleContent.subtitle}
                                </p>
                            ) : null}

                            {visibleContent.content ? (
                                <p className="mt-2 whitespace-pre-line text-sm font-semibold leading-6 text-alquimia-black">
                                    {visibleContent.content}
                                </p>
                            ) : null}
                        </div>

                        <span
                            className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                                values.isVisible
                                    ? "bg-alquimia-success/10 text-alquimia-success"
                                    : "bg-alquimia-danger/10 text-alquimia-danger"
                            }`}
                        >
                            {values.isVisible ? "Visible" : "Oculta"}
                        </span>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 py-3">
                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-alquimia-muted">
                                Orden
                            </p>
                            <p className="mt-1 text-sm font-bold text-alquimia-black">
                                {values.displayOrder}
                            </p>
                        </div>

                        <div className="rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 py-3">
                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-alquimia-muted">
                                Alineación
                            </p>
                            <p className="mt-1 text-sm font-bold text-alquimia-black">
                                {getReadableAlignment(values.alignment)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 py-3">
                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-alquimia-muted">
                                Color de texto
                            </p>

                            <div className="mt-2 flex items-center gap-2">
                                <span
                                    className="h-6 w-6 rounded-md border border-alquimia-border bg-alquimia-white"
                                    style={{
                                        backgroundColor: values.color || "#FFFFFF",
                                    }}
                                />
                                <p className="text-sm font-bold text-alquimia-black">
                                    {values.color || "Sin definir"}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 py-3">
                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-alquimia-muted">
                                Background
                            </p>

                            <div className="mt-2 flex items-center gap-2">
                                <span
                                    className="h-6 w-6 rounded-md border border-alquimia-border bg-alquimia-white"
                                    style={{
                                        backgroundColor:
                                            values.background || "#FFFFFF",
                                    }}
                                />
                                <p className="text-sm font-bold text-alquimia-black">
                                    {values.background || "Sin definir"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                        <div className="flex items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3">
                            <ImageIcon className="h-4 w-4 text-alquimia-muted" />
                            <p className="text-sm font-bold text-alquimia-black">
                                Media: {card.images.length}
                            </p>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3">
                            <Link2 className="h-4 w-4 text-alquimia-muted" />
                            <p className="text-sm font-bold text-alquimia-black">
                                Actions: {card.actions.length}
                            </p>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3">
                            <Eye className="h-4 w-4 text-alquimia-muted" />
                            <p className="text-sm font-bold text-alquimia-black">
                                Secciones: {card.sections.length}
                            </p>
                        </div>
                    </div>
                </article>
            </div>
        </section>
    )
}

export function EditCardPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [card, setCard] = useState<BuilderCard | null>(null)
    const [values, setValues] = useState<CardFormValues>(
        createEmptyCardFormValues(),
    )
    const [savedValues, setSavedValues] = useState<CardFormValues>(
        createEmptyCardFormValues(),
    )

    const [language, setLanguage] = useState<CardLanguage>("en")
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [isEditingContent, setIsEditingContent] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

    const [roleMediaTypes, setRoleMediaTypes] = useState<CommonTypeOption[]>([])
    const [actionTypes, setActionTypes] = useState<CommonTypeOption[]>([])
    const [linkTypes, setLinkTypes] = useState<CommonTypeOption[]>([])
    const [linkTargetTypes, setLinkTargetTypes] = useState<CommonTypeOption[]>([])

    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")

    useEffect(() => {
        loadInitialData()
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

    function closeFeedback() {
        setErrorMessage("")
        setSuccessMessage("")
    }

    async function loadInitialData() {
        await Promise.all([loadCard(), loadCommonTypes()])
    }

    async function loadCommonTypes() {
        try {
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
        }
    }

    async function loadCard() {
        if (!id) {
            setIsLoading(false)
            setErrorMessage("No se recibió un id válido de card.")
            return
        }

        try {
            setIsLoading(true)
            setErrorMessage("")
            setSuccessMessage("")

            const cardResponse = await getCardById(id)
            const formValues = mapCardToFormValues(cardResponse)

            try {
                const spanishTranslation = await getCardTranslationByLanguage(
                    id,
                    "es",
                )

                if (spanishTranslation) {
                    formValues.titleEs = spanishTranslation.title
                    formValues.subtitleEs = spanishTranslation.subtitle
                    formValues.contentEs = spanishTranslation.content
                }
            } catch {
                formValues.titleEs = cardResponse.texts?.es?.title ?? ""
                formValues.subtitleEs = cardResponse.texts?.es?.subtitle ?? ""
                formValues.contentEs = cardResponse.texts?.es?.content ?? ""
            }

            setCard(cardResponse)
            setValues(formValues)
            setSavedValues(formValues)
            setIsEditingContent(false)
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo cargar la card."))
        } finally {
            setIsLoading(false)
        }
    }

    async function handleRefreshCard() {
        if (!id) {
            return
        }

        try {
            const cardResponse = await getCardById(id)

            setCard(cardResponse)
        } catch {
            setErrorMessage("No se pudo refrescar la información de la card.")
        }
    }

    function handleCancelEdit() {
        setValues(savedValues)
        setIsEditingContent(false)
        setErrorMessage("")
        setSuccessMessage("")
    }

    async function handleSubmit() {
        if (!id) {
            setErrorMessage("No se recibió un id válido de card.")
            return
        }

        if (!values.title.trim()) {
            setErrorMessage("Completa el title default / English antes de guardar.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")
            setSuccessMessage("")

            await updateCard(id, values)

            const refreshedCard = await getCardById(id)

            setCard(refreshedCard)
            setSavedValues(values)
            setIsEditingContent(false)
            setSuccessMessage("Card actualizada correctamente.")
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo actualizar la card."))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleDeleteCard() {
        if (!id) {
            return
        }

        try {
            setIsDeleting(true)
            setErrorMessage("")
            setSuccessMessage("")

            await deleteCard(id)

            setIsDeleteModalOpen(false)
            setSuccessMessage("Card eliminada correctamente.")

            window.setTimeout(() => {
                navigate(APP_ROUTES.cards)
            }, 900)
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo eliminar la card."))
            setIsDeleteModalOpen(false)
        } finally {
            setIsDeleting(false)
        }
    }

    if (isLoading) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-sm font-bold text-alquimia-black shadow-sm">
                Cargando card...
            </div>
        )
    }

    if (!card) {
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
                    onClick={() => navigate(APP_ROUTES.cards)}
                    className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-alquimia-black transition hover:text-alquimia-gold"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Volver a cards
                </button>

                <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                    Card no encontrada
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-bold leading-6 text-alquimia-black">
                    La card que intentas editar no existe o fue eliminada.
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

            <section className="flex flex-col gap-5 border-b border-alquimia-border pb-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(APP_ROUTES.cards)}
                        className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Volver"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                            <span>Cards</span>
                            <span>/</span>
                            <span>Editar</span>
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                            {getHeaderTitle(savedValues, language)}
                        </h1>

                        <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                            Edita el contenido base de la card y administra sus
                            actions e imágenes/videos propios. Actions y media se
                            guardan con cardId.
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

            {isEditingContent ? (
                <CardForm
                    values={values}
                    language={language}
                    submitLabel="Guardar card"
                    isSubmitting={isSubmitting}
                    onChange={setValues}
                    onSubmit={handleSubmit}
                    onCancel={handleCancelEdit}
                />
            ) : (
                <CardContentSummary
                    card={card}
                    values={savedValues}
                    language={language}
                    onEdit={() => {
                        setValues(savedValues)
                        setIsEditingContent(true)
                        setErrorMessage("")
                        setSuccessMessage("")
                    }}
                    onDelete={() => setIsDeleteModalOpen(true)}
                />
            )}

            <CardActionsPanel
                actions={card.actions}
                owner={{ cardId: card.id }}
                language={language}
                actionTypes={actionTypes}
                linkTypes={linkTypes}
                linkTargetTypes={linkTargetTypes}
                onRefresh={handleRefreshCard}
            />

            <CardMediaPanel
                media={card.images}
                owner={{ cardId: card.id }}
                roleMediaTypes={roleMediaTypes}
                onRefresh={handleRefreshCard}
            />

            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                title="Eliminar card"
                description={`Esta acción eliminará la card "${
                    savedValues.title || savedValues.titleEs || card.title
                }".`}
                confirmLabel={isDeleting ? "Eliminando..." : "Eliminar card"}
                cancelLabel="Cancelar"
                onConfirm={handleDeleteCard}
                onCancel={() => setIsDeleteModalOpen(false)}
            />
        </div>
    )
}