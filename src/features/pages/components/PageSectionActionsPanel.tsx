import {
    Edit3,
    Link as LinkIcon,
    Plus,
    Trash2,
    X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import {
    createPageAction,
    deletePageAction,
    getPageActionTranslationByLanguage,
    updatePageActionContent,
    upsertPageActionTranslation,
} from "../services/pageSectionContentService"
import type {
    BuilderAction,
    CommonTypeOption,
    SectionLanguage,
} from "../types/page.types"
import type { ActionContentFormValues } from "../types/pageContent.types"
import { DeleteConfirmationModal } from "./DeleteConfirmationModal"
import { PageContentActionForm } from "./PageContentActionForm"

interface PageSectionActionsPanelProps {
    sectionId: string
    actions: BuilderAction[]
    language: SectionLanguage
    actionTypes: CommonTypeOption[]
    linkTypes: CommonTypeOption[]
    linkTargetTypes: CommonTypeOption[]
    onRefresh: () => Promise<void>
    onSuccess: (message: string) => void
    onError: (message: string) => void
}

function createEmptyActionFormValues(): ActionContentFormValues {
    return {
        label: "",
        labelEs: "",
        url: "",
        actionTypeId: "",
        linkTypeId: "",
        linkTargetId: "",
        displayOrder: 1,
    }
}

function createActionFormValues(action: BuilderAction): ActionContentFormValues {
    return {
        label: action.label,
        labelEs: "",
        url: action.url,
        actionTypeId: action.actionTypeId,
        linkTypeId: action.linkTypeId,
        linkTargetId: action.linkTargetId,
        displayOrder: action.displayOrder || 1,
    }
}

function sortActions(actions: BuilderAction[]) {
    return [...actions].sort((firstAction, secondAction) => {
        if (firstAction.displayOrder !== secondAction.displayOrder) {
            return firstAction.displayOrder - secondAction.displayOrder
        }

        return firstAction.label.localeCompare(secondAction.label)
    })
}

function getActionLabelByLanguage(
    language: SectionLanguage,
    values: ActionContentFormValues,
) {
    if (language === "es") {
        return values.labelEs || "Sin label en español"
    }

    return values.label || "Sin label"
}

export function PageSectionActionsPanel({
    sectionId,
    actions,
    language,
    actionTypes,
    linkTypes,
    linkTargetTypes,
    onRefresh,
    onSuccess,
    onError,
}: PageSectionActionsPanelProps) {
    const [actionForms, setActionForms] = useState<
        Record<string, ActionContentFormValues>
    >({})
    const [newActionValues, setNewActionValues] =
        useState<ActionContentFormValues>(createEmptyActionFormValues())

    const [editingActionId, setEditingActionId] = useState<string | null>(null)
    const [actionToDelete, setActionToDelete] = useState<BuilderAction | null>(
        null,
    )
    const [isAddingAction, setIsAddingAction] = useState(false)
    const [savingId, setSavingId] = useState("")

    const sortedActions = useMemo(() => sortActions(actions), [actions])

    useEffect(() => {
        let isMounted = true

        async function hydrateForms() {
            const nextForms: Record<string, ActionContentFormValues> = {}

            actions.forEach((action) => {
                nextForms[action.id] = createActionFormValues(action)
            })

            await Promise.all(
                actions.map(async (action) => {
                    try {
                        const translation =
                            await getPageActionTranslationByLanguage(
                                action.id,
                                "es",
                            )

                        if (translation) {
                            nextForms[action.id] = {
                                ...nextForms[action.id],
                                labelEs: String(translation.label ?? ""),
                            }
                        }
                    } catch {
                        nextForms[action.id] = nextForms[action.id]
                    }
                }),
            )

            if (!isMounted) {
                return
            }

            setActionForms(nextForms)
        }

        hydrateForms()

        return () => {
            isMounted = false
        }
    }, [actions])

    function updateActionForm(
        actionId: string,
        field: keyof ActionContentFormValues,
        value: string | number,
    ) {
        setActionForms((currentForms) => ({
            ...currentForms,
            [actionId]: {
                ...currentForms[actionId],
                [field]: value,
            },
        }))
    }

    function updateNewActionForm(
        field: keyof ActionContentFormValues,
        value: string | number,
    ) {
        setNewActionValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))
    }

    async function handleCreateAction() {
        if (language === "en" && !newActionValues.label.trim()) {
            onError("Completa el label del action.")
            return
        }

        if (language === "es" && !newActionValues.labelEs.trim()) {
            onError("Completa el label en español del action.")
            return
        }

        try {
            setSavingId("new-action")

            await createPageAction({
                sectionId,
                label: newActionValues.label,
                labelEs: newActionValues.labelEs,
                url: newActionValues.url,
                actionTypeId: newActionValues.actionTypeId || undefined,
                linkTypeId: newActionValues.linkTypeId || undefined,
                linkTargetId: newActionValues.linkTargetId || undefined,
                displayOrder: newActionValues.displayOrder,
            })

            setIsAddingAction(false)
            setNewActionValues(createEmptyActionFormValues())
            onSuccess("Action agregada correctamente.")
            await onRefresh()
        } catch {
            onError("No se pudo crear la action.")
        } finally {
            setSavingId("")
        }
    }

    async function handleSaveAction(actionId: string) {
        const values = actionForms[actionId]

        if (!values) {
            return
        }

        try {
            setSavingId(actionId)

            if (language === "es") {
                await upsertPageActionTranslation(actionId, "es", {
                    label: values.labelEs,
                })
            } else {
                await updatePageActionContent(actionId, {
                    label: values.label,
                    url: values.url,
                    actionTypeId: values.actionTypeId || undefined,
                    linkTypeId: values.linkTypeId || undefined,
                    linkTargetId: values.linkTargetId || undefined,
                    displayOrder: values.displayOrder,
                })
            }

            setEditingActionId(null)
            onSuccess("Action actualizada correctamente.")
            await onRefresh()
        } catch {
            onError("No se pudo guardar la action.")
        } finally {
            setSavingId("")
        }
    }

    async function handleConfirmDeleteAction() {
        if (!actionToDelete) {
            return
        }

        try {
            setSavingId(actionToDelete.id)

            await deletePageAction(actionToDelete.id)

            setActionToDelete(null)
            setEditingActionId(null)
            onSuccess("Action eliminada correctamente.")
            await onRefresh()
        } catch {
            onError("No se pudo eliminar la action.")
        } finally {
            setSavingId("")
        }
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-alquimia-border px-6 py-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                        Actions propias de section
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                        Botones o enlaces de la sección
                    </h2>

                    <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                        Estas actions pertenecen directamente a la section y se guardan
                        usando sectionId.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setIsAddingAction((currentValue) => !currentValue)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    {isAddingAction ? (
                        <>
                            <X className="h-4 w-4" />
                            Cerrar
                        </>
                    ) : (
                        <>
                            <Plus className="h-4 w-4" />
                            Agregar action
                        </>
                    )}
                </button>
            </div>

            <div className="space-y-4 bg-alquimia-cream/20 p-4 sm:p-6">
                {isAddingAction ? (
                    <article className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                        <h3 className="text-base font-bold text-alquimia-black">
                            Nueva action de sección
                        </h3>

                        <PageContentActionForm
                            values={newActionValues}
                            language={language}
                            actionTypes={actionTypes}
                            linkTypes={linkTypes}
                            linkTargetTypes={linkTargetTypes}
                            submitLabel="Crear action"
                            isSaving={savingId === "new-action"}
                            onChange={updateNewActionForm}
                            onSubmit={handleCreateAction}
                        />
                    </article>
                ) : null}

                {sortedActions.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white px-5 py-8 text-center">
                        <p className="text-sm font-bold text-alquimia-black">
                            Esta sección no tiene actions propias.
                        </p>
                    </div>
                ) : null}

                {sortedActions.map((action) => {
                    const values = actionForms[action.id]
                    const isEditing = editingActionId === action.id

                    if (!values) {
                        return null
                    }

                    return (
                        <article
                            key={action.id}
                            className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                        >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div className="min-w-0">
                                    <h3 className="truncate text-base font-bold text-alquimia-black">
                                        {getActionLabelByLanguage(language, values)}
                                    </h3>

                                    <p className="mt-1 flex min-w-0 items-center gap-2 text-sm font-semibold text-alquimia-muted">
                                        <LinkIcon className="h-4 w-4 shrink-0" />
                                        <span className="break-all">
                                            {values.url || "Sin URL"}
                                        </span>
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setEditingActionId(
                                                isEditing ? null : action.id,
                                            )
                                        }
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                    >
                                        {isEditing ? (
                                            <>
                                                <X className="h-4 w-4" />
                                                Cerrar
                                            </>
                                        ) : (
                                            <>
                                                <Edit3 className="h-4 w-4" />
                                                Editar
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActionToDelete(action)}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-sm font-bold text-alquimia-danger transition hover:brightness-95"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        Eliminar
                                    </button>
                                </div>
                            </div>

                            {isEditing ? (
                                <PageContentActionForm
                                    values={values}
                                    language={language}
                                    actionTypes={actionTypes}
                                    linkTypes={linkTypes}
                                    linkTargetTypes={linkTargetTypes}
                                    submitLabel="Guardar action"
                                    isSaving={savingId === action.id}
                                    onChange={(field, value) =>
                                        updateActionForm(action.id, field, value)
                                    }
                                    onSubmit={() => handleSaveAction(action.id)}
                                />
                            ) : null}
                        </article>
                    )
                })}
            </div>

            <DeleteConfirmationModal
                isOpen={Boolean(actionToDelete)}
                title="Eliminar action"
                description={`Esta acción eliminará la action "${actionToDelete?.label ?? ""}" de la sección.`}
                confirmLabel="Eliminar action"
                cancelLabel="Cancelar"
                onConfirm={handleConfirmDeleteAction}
                onCancel={() => setActionToDelete(null)}
            />
        </section>
    )
}