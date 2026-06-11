import {
    ExternalLink,
    Link2,
    Pencil,
    Plus,
    Save,
    Trash2,
    X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import type {
    ActionFormValues,
    BuilderAction,
    CardLanguage,
    CommonTypeOption,
    OwnerPayload,
} from "../types/card.types"
import { getErrorMessage } from "../utils/cardApiHelpers"
import {
    createAction,
    createEmptyActionFormValues,
    deleteAction,
    getActionTranslationByLanguage,
    mapActionToFormValues,
    updateAction,
} from "../services/cardActionsService"

interface CardActionsPanelProps {
    actions: BuilderAction[]
    owner: OwnerPayload
    language: CardLanguage
    actionTypes: CommonTypeOption[]
    linkTypes: CommonTypeOption[]
    linkTargetTypes: CommonTypeOption[]
    onRefresh: () => Promise<void>
}

function sortActions(actions: BuilderAction[]) {
    return [...actions].sort((firstAction, secondAction) => {
        if (firstAction.displayOrder !== secondAction.displayOrder) {
            return firstAction.displayOrder - secondAction.displayOrder
        }

        return firstAction.label.localeCompare(secondAction.label)
    })
}

function mergeActions(
    incomingActions: BuilderAction[],
    currentActions: BuilderAction[],
) {
    const actionsMap = new Map<string, BuilderAction>()

    incomingActions.forEach((action) => {
        if (action.id) {
            actionsMap.set(action.id, action)
        }
    })

    currentActions.forEach((action) => {
        if (action.id) {
            actionsMap.set(action.id, action)
        }
    })

    return sortActions(Array.from(actionsMap.values()))
}

function getLanguageLabel(language: CardLanguage) {
    return language === "es" ? "Label español" : "Label default / English"
}

function getActionLabel(
    action: BuilderAction,
    language: CardLanguage,
    spanishLabels: Record<string, string>,
) {
    if (language === "es" && spanishLabels[action.id]) {
        return spanishLabels[action.id]
    }

    return action.label || "Action sin label"
}

function getTypeLabel(types: CommonTypeOption[], idOrCode: string) {
    if (!idOrCode) {
        return "Sin definir"
    }

    const foundType = types.find((type) => {
        return (
            type.id === idOrCode ||
            type.code === idOrCode ||
            type.description === idOrCode
        )
    })

    return foundType?.code ?? idOrCode
}

export function CardActionsPanel({
    actions,
    owner,
    language,
    actionTypes,
    linkTypes,
    linkTargetTypes,
    onRefresh,
}: CardActionsPanelProps) {
    const [localActions, setLocalActions] = useState<BuilderAction[]>(actions)
    const [deletedActionIds, setDeletedActionIds] = useState<Set<string>>(
        () => new Set(),
    )
    const [spanishLabels, setSpanishLabels] = useState<Record<string, string>>({})

    const [values, setValues] = useState<ActionFormValues>(
        createEmptyActionFormValues(),
    )
    const [editingActionId, setEditingActionId] = useState<string | null>(null)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    const isEditing = Boolean(editingActionId)

    const actionIds = useMemo(() => {
        return localActions.map((action) => action.id).join("|")
    }, [localActions])

    useEffect(() => {
        setLocalActions((currentActions) => {
            const filteredIncomingActions = actions.filter(
                (action) => !deletedActionIds.has(action.id),
            )

            const filteredCurrentActions = currentActions.filter(
                (action) => !deletedActionIds.has(action.id),
            )

            return mergeActions(filteredIncomingActions, filteredCurrentActions)
        })
    }, [actions, deletedActionIds])

    useEffect(() => {
        if (language !== "es" || localActions.length === 0) {
            return
        }

        let isMounted = true

        async function loadSpanishLabels() {
            const translations = await Promise.all(
                localActions.map(async (action) => {
                    try {
                        const translation = await getActionTranslationByLanguage(
                            action.id,
                            "es",
                        )

                        return {
                            actionId: action.id,
                            label: translation?.label ?? "",
                        }
                    } catch {
                        return {
                            actionId: action.id,
                            label: "",
                        }
                    }
                }),
            )

            if (!isMounted) {
                return
            }

            setSpanishLabels((currentLabels) => {
                const nextLabels = { ...currentLabels }

                translations.forEach((translation) => {
                    if (translation.label) {
                        nextLabels[translation.actionId] = translation.label
                    }
                })

                return nextLabels
            })
        }

        loadSpanishLabels()

        return () => {
            isMounted = false
        }
    }, [actionIds, language, localActions])

    function updateValue<K extends keyof ActionFormValues>(
        field: K,
        value: ActionFormValues[K],
    ) {
        setValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))
    }

    function handleOpenCreateForm() {
        setValues({
            ...createEmptyActionFormValues(),
            displayOrder: localActions.length + 1,
            actionTypeId: actionTypes[0]?.id ?? "",
            linkTypeId: linkTypes[0]?.id ?? "",
            linkTargetId: linkTargetTypes[0]?.id ?? "",
        })
        setEditingActionId(null)
        setErrorMessage("")
        setIsFormOpen(true)
    }

    async function handleOpenEditForm(action: BuilderAction) {
        const formValues = mapActionToFormValues(action)

        try {
            const spanishTranslation = await getActionTranslationByLanguage(
                action.id,
                "es",
            )

            if (spanishTranslation) {
                formValues.labelEs = spanishTranslation.label
            }
        } catch {
            formValues.labelEs = spanishLabels[action.id] ?? ""
        }

        setValues({
            ...formValues,
            actionTypeId: formValues.actionTypeId || actionTypes[0]?.id || "",
            linkTypeId: formValues.linkTypeId || linkTypes[0]?.id || "",
            linkTargetId:
                formValues.linkTargetId || linkTargetTypes[0]?.id || "",
        })
        setEditingActionId(action.id)
        setErrorMessage("")
        setIsFormOpen(true)
    }

    function handleCloseForm() {
        setValues(createEmptyActionFormValues())
        setEditingActionId(null)
        setErrorMessage("")
        setIsFormOpen(false)
    }

    async function syncParentSilently() {
        try {
            await onRefresh()
        } catch {
            return
        }
    }

    async function handleSubmit() {
        const currentLabel =
            language === "es" ? values.labelEs.trim() : values.label.trim()

        if (!currentLabel && !values.label.trim() && !values.labelEs.trim()) {
            setErrorMessage("Completa el label de la action.")
            return
        }

        if (!values.url.trim()) {
            setErrorMessage("Completa la URL de la action.")
            return
        }

        if (!owner.cardId) {
            setErrorMessage("No se recibió el cardId para guardar la action.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            if (editingActionId) {
                const updatedAction = await updateAction(editingActionId, values)

                setLocalActions((currentActions) =>
                    sortActions(
                        currentActions.map((action) =>
                            action.id === editingActionId ? updatedAction : action,
                        ),
                    ),
                )

                if (values.labelEs.trim()) {
                    setSpanishLabels((currentLabels) => ({
                        ...currentLabels,
                        [editingActionId]: values.labelEs.trim(),
                    }))
                }
            } else {
                const createdAction = await createAction(values, {
                    cardId: owner.cardId,
                })

                setDeletedActionIds((currentIds) => {
                    const nextIds = new Set(currentIds)
                    nextIds.delete(createdAction.id)
                    return nextIds
                })

                setLocalActions((currentActions) =>
                    mergeActions([createdAction], currentActions),
                )

                if (values.labelEs.trim()) {
                    setSpanishLabels((currentLabels) => ({
                        ...currentLabels,
                        [createdAction.id]: values.labelEs.trim(),
                    }))
                }
            }

            handleCloseForm()
            void syncParentSilently()
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo guardar la action."))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleDelete(actionId: string) {
        const actionToRestore = localActions.find((action) => action.id === actionId)

        try {
            setErrorMessage("")
            setDeletedActionIds((currentIds) => {
                const nextIds = new Set(currentIds)
                nextIds.add(actionId)
                return nextIds
            })

            setLocalActions((currentActions) =>
                currentActions.filter((action) => action.id !== actionId),
            )

            await deleteAction(actionId)
            void syncParentSilently()
        } catch (error) {
            if (actionToRestore) {
                setDeletedActionIds((currentIds) => {
                    const nextIds = new Set(currentIds)
                    nextIds.delete(actionId)
                    return nextIds
                })

                setLocalActions((currentActions) =>
                    mergeActions([actionToRestore], currentActions),
                )
            }

            setErrorMessage(getErrorMessage(error, "No se pudo eliminar la action."))
        }
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-alquimia-muted">
                        Actions
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                        Actions de la card
                    </h2>

                    <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                        Botones o enlaces propios de esta card.
                    </p>
                </div>

                {!isFormOpen ? (
                    <button
                        type="button"
                        onClick={handleOpenCreateForm}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Agregar action
                    </button>
                ) : null}
            </div>

            <div className="space-y-5 bg-alquimia-cream/20 px-5 py-5">
                {errorMessage ? (
                    <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                        {errorMessage}
                    </div>
                ) : null}

                {isFormOpen ? (
                    <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                        <div className="mb-5 flex items-center justify-between gap-4">
                            <h3 className="text-base font-bold text-alquimia-black">
                                {isEditing ? "Editar action" : "Crear action"}
                            </h3>

                            <button
                                type="button"
                                onClick={handleCloseForm}
                                disabled={isSubmitting}
                                className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <X className="h-4 w-4" />
                                Cancelar
                            </button>
                        </div>

                        <div className="grid gap-5 lg:grid-cols-2">
                            <label className="block">
                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                    {getLanguageLabel(language)}
                                    <span className="text-alquimia-danger">*</span>
                                </span>

                                <input
                                    value={
                                        language === "es"
                                            ? values.labelEs
                                            : values.label
                                    }
                                    onChange={(event) =>
                                        updateValue(
                                            language === "es"
                                                ? "labelEs"
                                                : "label",
                                            event.target.value,
                                        )
                                    }
                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                    placeholder={
                                        language === "es" ? "Ver más" : "View more"
                                    }
                                />
                            </label>

                            <label className="block">
                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                    URL<span className="text-alquimia-danger">*</span>
                                </span>

                                <input
                                    value={values.url}
                                    onChange={(event) =>
                                        updateValue("url", event.target.value)
                                    }
                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                    placeholder="https://..."
                                />
                            </label>

                            <label className="block">
                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                    Tipo de action
                                </span>

                                <select
                                    value={values.actionTypeId}
                                    onChange={(event) =>
                                        updateValue("actionTypeId", event.target.value)
                                    }
                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                >
                                    <option value="">Sin tipo</option>
                                    {actionTypes.map((type) => (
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
                                        updateValue(
                                            "displayOrder",
                                            Number(event.target.value),
                                        )
                                    }
                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                />
                            </label>
                        </div>

                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save className="mr-2 h-4 w-4" />
                            {isSubmitting ? "Guardando..." : "Guardar action"}
                        </button>
                    </div>
                ) : null}

                {localActions.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white px-5 py-8 text-center">
                        <Link2 className="mx-auto h-8 w-8 text-alquimia-muted" />
                        <p className="mt-3 text-sm font-bold text-alquimia-black">
                            Todavía no hay actions para esta card.
                        </p>
                    </div>
                ) : null}

                <div className="grid gap-4 lg:grid-cols-2">
                    {localActions.map((action) => (
                        <article
                            key={action.id}
                            className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                        >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                    <h3 className="text-sm font-bold text-alquimia-black">
                                        {getActionLabel(
                                            action,
                                            language,
                                            spanishLabels,
                                        )}
                                    </h3>

                                    <a
                                        href={action.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-2 inline-flex max-w-full items-center gap-2 truncate text-xs font-bold text-alquimia-muted transition hover:text-alquimia-gold"
                                    >
                                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                        <span className="truncate">{action.url}</span>
                                    </a>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                            Orden {action.displayOrder}
                                        </span>

                                        <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                            {getTypeLabel(
                                                actionTypes,
                                                action.actionTypeId ||
                                                    action.actionType,
                                            )}
                                        </span>

                                        <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                            {getTypeLabel(
                                                linkTargetTypes,
                                                action.linkTargetId ||
                                                    action.linkTarget,
                                            )}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex shrink-0 flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => handleOpenEditForm(action)}
                                        className="inline-flex h-9 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                    >
                                        <Pencil className="mr-2 h-3.5 w-3.5" />
                                        Editar
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDelete(action.id)}
                                        className="inline-flex h-9 items-center justify-center rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-3 text-xs font-bold text-alquimia-danger transition hover:brightness-95"
                                    >
                                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    )
}