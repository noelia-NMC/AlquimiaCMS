import {
    AlertTriangle,
    CheckCircle2,
    Edit3,
    ExternalLink,
    LinkIcon,
    Plus,
    Save,
    Trash2,
    X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import {
    createAction,
    createEmptyActionFormValues,
    deleteAction,
    getActionTranslationByLanguage,
    updateAction,
    upsertActionTranslation,
} from "../services/actionsService"
import type {
    ActionFormValues,
    BuilderAction,
    CommonTypeOption,
    OwnerPayload,
    SectionLanguage,
} from "../types/section.types"
import { getErrorMessage } from "../utils/apiHelpers"
import { findTypeIdByValue } from "../utils/sectionMappers"

interface SectionActionsPanelProps {
    title: string
    description: string
    owner: OwnerPayload
    actions: BuilderAction[]
    language: SectionLanguage
    actionTypes: CommonTypeOption[]
    linkTypes: CommonTypeOption[]
    linkTargetTypes: CommonTypeOption[]
    onRefresh: () => Promise<void> | void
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

const languageLabels: Record<SectionLanguage, string> = {
    en: "default / English",
    es: "Español",
}

function getNextActionOrder(actions: BuilderAction[]) {
    if (actions.length === 0) {
        return 1
    }

    return Math.max(...actions.map((action) => action.displayOrder)) + 1
}

function sortActions(actions: BuilderAction[]) {
    return [...actions].sort((firstAction, secondAction) => {
        if (firstAction.displayOrder !== secondAction.displayOrder) {
            return firstAction.displayOrder - secondAction.displayOrder
        }

        return firstAction.label.localeCompare(secondAction.label)
    })
}

function createInitialActionForm(
    actions: BuilderAction[],
    actionTypes: CommonTypeOption[],
    linkTypes: CommonTypeOption[],
    linkTargetTypes: CommonTypeOption[],
): ActionFormValues {
    return {
        ...createEmptyActionFormValues(),
        actionTypeId: actionTypes[0]?.id ?? "",
        linkTypeId: linkTypes[0]?.id ?? "",
        linkTargetId: linkTargetTypes[0]?.id ?? "",
        displayOrder: getNextActionOrder(actions),
    }
}

function createBasePayloadForSpanish(values: ActionFormValues): ActionFormValues {
    return {
        ...values,
        label: values.label.trim() || values.labelEs.trim(),
    }
}

function getActionDisplayLabel(
    action: BuilderAction,
    language: SectionLanguage,
    spanishLabels: Record<string, string>,
) {
    if (language === "es") {
        return spanishLabels[action.id] || "Sin label en español"
    }

    return action.label || "Sin label"
}

function createEditValuesFromAction(
    action: BuilderAction,
    actionTypes: CommonTypeOption[],
    linkTypes: CommonTypeOption[],
    linkTargetTypes: CommonTypeOption[],
): ActionFormValues {
    return {
        label: action.label,
        labelEs: "",
        url: action.url,
        actionTypeId:
            action.actionTypeId || findTypeIdByValue(actionTypes, action.actionType),
        linkTypeId: action.linkTypeId || findTypeIdByValue(linkTypes, action.linkType),
        linkTargetId:
            action.linkTargetId ||
            findTypeIdByValue(linkTargetTypes, action.linkTarget),
        displayOrder: action.displayOrder || 1,
    }
}

export function SectionActionsPanel({
    title,
    description,
    owner,
    actions,
    language,
    actionTypes,
    linkTypes,
    linkTargetTypes,
    onRefresh,
}: SectionActionsPanelProps) {
    const [localActions, setLocalActions] = useState<BuilderAction[]>(actions)
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [createValues, setCreateValues] = useState<ActionFormValues>(() =>
        createInitialActionForm(actions, actionTypes, linkTypes, linkTargetTypes),
    )

    const [editingActionId, setEditingActionId] = useState<string | null>(null)
    const [editValues, setEditValues] = useState<ActionFormValues | null>(null)
    const [spanishLabels, setSpanishLabels] = useState<Record<string, string>>({})

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")

    const sortedActions = useMemo(() => {
        return sortActions(localActions)
    }, [localActions])

    useEffect(() => {
        setLocalActions(actions)
    }, [actions])

    useEffect(() => {
        setCreateValues((currentValues) => ({
            ...currentValues,
            actionTypeId: currentValues.actionTypeId || actionTypes[0]?.id || "",
            linkTypeId: currentValues.linkTypeId || linkTypes[0]?.id || "",
            linkTargetId: currentValues.linkTargetId || linkTargetTypes[0]?.id || "",
            displayOrder: getNextActionOrder(localActions),
        }))
    }, [localActions, actionTypes, linkTypes, linkTargetTypes])

    useEffect(() => {
        loadSpanishLabels()
    }, [localActions, language])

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

    async function loadSpanishLabels() {
        if (language !== "es" || localActions.length === 0) {
            setSpanishLabels({})
            return
        }

        const labelEntries = await Promise.all(
            localActions.map(async (action) => {
                try {
                    const translation = await getActionTranslationByLanguage(
                        action.id,
                        "es",
                    )

                    return [action.id, translation?.label ?? ""] as const
                } catch {
                    return [action.id, ""] as const
                }
            }),
        )

        const nextLabels: Record<string, string> = {}

        labelEntries.forEach(([actionId, label]) => {
            if (label) {
                nextLabels[actionId] = label
            }
        })

        setSpanishLabels(nextLabels)
    }

    function resetCreateForm() {
        setCreateValues(
            createInitialActionForm(
                localActions,
                actionTypes,
                linkTypes,
                linkTargetTypes,
            ),
        )
        setIsCreateOpen(false)
        setErrorMessage("")
    }

    function updateCreateValue<K extends keyof ActionFormValues>(
        field: K,
        value: ActionFormValues[K],
    ) {
        setCreateValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))
    }

    function updateEditValue<K extends keyof ActionFormValues>(
        field: K,
        value: ActionFormValues[K],
    ) {
        setEditValues((currentValues) => {
            if (!currentValues) {
                return currentValues
            }

            return {
                ...currentValues,
                [field]: value,
            }
        })
    }

    function validateActionValues(values: ActionFormValues) {
        const labelValue = language === "es" ? values.labelEs : values.label

        return Boolean(labelValue.trim() && values.url.trim())
    }

    async function syncParentSilently() {
        try {
            await onRefresh()
        } catch {
            return
        }
    }

    async function handleCreateAction() {
        if (!validateActionValues(createValues)) {
            setErrorMessage(
                language === "es"
                    ? "Completa el label en español y la URL antes de crear la action."
                    : "Completa el label en inglés/default y la URL antes de crear la action.",
            )
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")
            setSuccessMessage("")

            const payload =
                language === "es"
                    ? createBasePayloadForSpanish(createValues)
                    : createValues

            const createdAction = await createAction(payload, owner)

            if (language === "es") {
                await upsertActionTranslation(
                    createdAction.id,
                    "es",
                    createValues.labelEs.trim(),
                )

                setSpanishLabels((currentLabels) => ({
                    ...currentLabels,
                    [createdAction.id]: createValues.labelEs.trim(),
                }))
            }

            setLocalActions((currentActions) =>
                sortActions([...currentActions, createdAction]),
            )

            resetCreateForm()
            setSuccessMessage("Action creada correctamente.")
            void syncParentSilently()
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo crear la action."))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleStartEdit(action: BuilderAction) {
        setErrorMessage("")
        setSuccessMessage("")
        setIsCreateOpen(false)
        setEditingActionId(action.id)

        const baseValues = createEditValuesFromAction(
            action,
            actionTypes,
            linkTypes,
            linkTargetTypes,
        )

        if (language === "es") {
            try {
                const translation = await getActionTranslationByLanguage(
                    action.id,
                    "es",
                )

                setEditValues({
                    ...baseValues,
                    labelEs: translation?.label ?? "",
                })
            } catch {
                setEditValues({
                    ...baseValues,
                    labelEs: spanishLabels[action.id] ?? "",
                })
            }

            return
        }

        setEditValues(baseValues)
    }

    function handleCancelEdit() {
        setEditingActionId(null)
        setEditValues(null)
        setErrorMessage("")
    }

    async function handleUpdateAction(action: BuilderAction) {
        if (!editValues) {
            return
        }

        if (!validateActionValues(editValues)) {
            setErrorMessage(
                language === "es"
                    ? "Completa el label en español y la URL antes de guardar."
                    : "Completa el label en inglés/default y la URL antes de guardar.",
            )
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")
            setSuccessMessage("")

            const payload =
                language === "es" ? createBasePayloadForSpanish(editValues) : editValues

            const updatedAction = await updateAction(action.id, payload)

            if (language === "es") {
                await upsertActionTranslation(
                    action.id,
                    "es",
                    editValues.labelEs.trim(),
                )

                setSpanishLabels((currentLabels) => ({
                    ...currentLabels,
                    [action.id]: editValues.labelEs.trim(),
                }))
            }

            setLocalActions((currentActions) =>
                sortActions(
                    currentActions.map((currentAction) =>
                        currentAction.id === action.id ? updatedAction : currentAction,
                    ),
                ),
            )

            handleCancelEdit()
            setSuccessMessage("Action actualizada correctamente.")
            void syncParentSilently()
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo actualizar la action."))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleDeleteAction(action: BuilderAction) {
        const confirmed = window.confirm(
            `¿Seguro que deseas eliminar la action "${getActionDisplayLabel(
                action,
                language,
                spanishLabels,
            )}"?`,
        )

        if (!confirmed) {
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")
            setSuccessMessage("")

            await deleteAction(action.id)

            setLocalActions((currentActions) =>
                currentActions.filter((currentAction) => currentAction.id !== action.id),
            )

            setSuccessMessage("Action eliminada correctamente.")
            void syncParentSilently()
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo eliminar la action."))
        } finally {
            setIsSubmitting(false)
        }
    }

    function renderActionFields(
        values: ActionFormValues,
        onValueChange: <K extends keyof ActionFormValues>(
            field: K,
            value: ActionFormValues[K],
        ) => void,
    ) {
        return (
            <div className="grid gap-4 lg:grid-cols-2">
                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Label {languageLabels[language]}
                        <span className="text-alquimia-danger">*</span>
                    </span>

                    <input
                        value={language === "es" ? values.labelEs : values.label}
                        onChange={(event) =>
                            onValueChange(
                                language === "es" ? "labelEs" : "label",
                                event.target.value,
                            )
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder={language === "es" ? "Ver más" : "View more"}
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        URL<span className="text-alquimia-danger">*</span>
                    </span>

                    <input
                        value={values.url}
                        onChange={(event) => onValueChange("url", event.target.value)}
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="https://..."
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Action type
                    </span>

                    <select
                        value={values.actionTypeId}
                        onChange={(event) =>
                            onValueChange("actionTypeId", event.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                    >
                        <option value="">Sin action type</option>

                        {actionTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                                {type.code}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Link type
                    </span>

                    <select
                        value={values.linkTypeId}
                        onChange={(event) =>
                            onValueChange("linkTypeId", event.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                    >
                        <option value="">Sin link type</option>

                        {linkTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                                {type.code}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Link target
                    </span>

                    <select
                        value={values.linkTargetId}
                        onChange={(event) =>
                            onValueChange("linkTargetId", event.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                    >
                        <option value="">Sin target</option>

                        {linkTargetTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                                {type.code}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Orden
                    </span>

                    <input
                        type="number"
                        min={0}
                        value={values.displayOrder}
                        onChange={(event) =>
                            onValueChange("displayOrder", Number(event.target.value))
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                    />
                </label>
            </div>
        )
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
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

            <div className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-alquimia-muted">
                        Actions
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                        {title}
                    </h2>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        {description}
                    </p>

                    
                </div>

                {!isCreateOpen ? (
                    <button
                        type="button"
                        onClick={() => {
                            setIsCreateOpen(true)
                            setEditingActionId(null)
                            setEditValues(null)
                        }}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Agregar action
                    </button>
                ) : null}
            </div>

            <div className="space-y-5 bg-alquimia-cream/20 px-5 py-5">
                {isCreateOpen ? (
                    <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                        <div className="mb-5 flex items-center justify-between gap-4">
                            <h3 className="text-base font-bold text-alquimia-black">
                                Crear action
                            </h3>

                            <button
                                type="button"
                                onClick={resetCreateForm}
                                disabled={isSubmitting}
                                className="inline-flex h-9 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:opacity-60"
                            >
                                <X className="mr-2 h-4 w-4" />
                                Cancelar
                            </button>
                        </div>

                        {renderActionFields(createValues, updateCreateValue)}

                        <button
                            type="button"
                            onClick={handleCreateAction}
                            disabled={isSubmitting}
                            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <LinkIcon className="mr-2 h-4 w-4" />
                            {isSubmitting ? "Guardando..." : "Crear action"}
                        </button>
                    </div>
                ) : null}

                <div className="space-y-4">
                    {sortedActions.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white px-5 py-8 text-center">
                            <p className="text-sm font-bold text-alquimia-black">
                                Todavía no hay actions propias de esta sección.
                            </p>

                            <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                                Presiona “Agregar action” para crear el primer botón
                                o enlace con sectionId.
                            </p>
                        </div>
                    ) : null}

                    {sortedActions.map((action) => {
                        const isEditing = editingActionId === action.id

                        return (
                            <article
                                key={action.id}
                                className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
                            >
                                {isEditing && editValues ? (
                                    <>
                                        <div className="mb-5 flex items-center justify-between gap-4">
                                            <h3 className="text-base font-bold text-alquimia-black">
                                                Editar action
                                            </h3>

                                            <button
                                                type="button"
                                                onClick={handleCancelEdit}
                                                disabled={isSubmitting}
                                                className="inline-flex h-9 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:opacity-60"
                                            >
                                                <X className="mr-2 h-4 w-4" />
                                                Cancelar edición
                                            </button>
                                        </div>

                                        {renderActionFields(editValues, updateEditValue)}

                                        <button
                                            type="button"
                                            onClick={() => handleUpdateAction(action)}
                                            disabled={isSubmitting}
                                            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Save className="mr-2 h-4 w-4" />
                                            {isSubmitting
                                                ? "Guardando..."
                                                : "Guardar action"}
                                        </button>
                                    </>
                                ) : (
                                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                                        <div className="min-w-0">
                                            <h3 className="text-base font-bold text-alquimia-black">
                                                {getActionDisplayLabel(
                                                    action,
                                                    language,
                                                    spanishLabels,
                                                )}
                                            </h3>

                                            <a
                                                href={action.url || "#"}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-2 inline-flex max-w-full items-center gap-1 truncate text-sm font-semibold text-alquimia-muted transition hover:text-alquimia-black"
                                            >
                                                {action.url || "Sin URL"}
                                                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                            </a>

                                            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-alquimia-black">
                                                    {action.actionType ||
                                                        "Sin action type"}
                                                </span>

                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-alquimia-black">
                                                    {action.linkType || "Sin link type"}
                                                </span>

                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-alquimia-black">
                                                    {action.linkTarget || "Sin target"}
                                                </span>

                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-alquimia-black">
                                                    Orden {action.displayOrder}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap gap-3">
                                            <button
                                                type="button"
                                                onClick={() => handleStartEdit(action)}
                                                className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                            >
                                                <Edit3 className="mr-2 h-4 w-4" />
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDeleteAction(action)}
                                                disabled={isSubmitting}
                                                className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-sm font-bold text-alquimia-danger transition hover:brightness-95 disabled:opacity-60"
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </article>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}