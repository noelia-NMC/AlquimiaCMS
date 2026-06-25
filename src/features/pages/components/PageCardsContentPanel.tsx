import { Edit3, Link as LinkIcon, Save, X } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import {
    deletePageMedia,
    getPageActionTranslationByLanguage,
    getPageCardTranslationByLanguage,
    updatePageActionContent,
    updatePageCardContent,
    updatePageMediaContent,
    uploadPageReplacementMedia,
    upsertPageActionTranslation,
    upsertPageCardTranslation,
} from "../services/pageSectionContentService"
import type {
    BuilderAction,
    BuilderImage,
    CommonTypeOption,
    SectionCard,
    SectionLanguage,
} from "../types/page.types"
import type {
    ActionContentFormValues,
    CardContentFormValues,
    MediaContentFormValues,
} from "../types/pageContent.types"
import { PageContentActionForm } from "./PageContentActionForm"
import { PageContentMediaForm } from "./PageContentMediaForm"
import { PageMediaPreview } from "./PageMediaPreview"

interface PageCardsContentPanelProps {
    cards: SectionCard[]
    language: SectionLanguage
    actionTypes: CommonTypeOption[]
    linkTypes: CommonTypeOption[]
    linkTargetTypes: CommonTypeOption[]
    roleMediaTypes: CommonTypeOption[]
    onRefresh: () => Promise<void>
    onSuccess: (message: string) => void
    onError: (message: string) => void
}

interface VisibleCardText {
    title: string
    subtitle: string
    content: string
}

function sortCards(cards: SectionCard[]) {
    return [...cards].sort((firstCard, secondCard) => {
        if (firstCard.order !== secondCard.order) {
            return firstCard.order - secondCard.order
        }

        return firstCard.title.localeCompare(secondCard.title)
    })
}

function getCleanText(value: unknown) {
    return typeof value === "string" ? value.trim() : ""
}

function getFirstText(...values: unknown[]) {
    for (const value of values) {
        const text = getCleanText(value)

        if (text) {
            return text
        }
    }

    return ""
}

function createCardFormValues(card: SectionCard): CardContentFormValues {
    return {
        title: card.title,
        subtitle: card.subtitle,
        content: card.content,
        titleEs: card.texts?.es?.title ?? "",
        subtitleEs: card.texts?.es?.subtitle ?? "",
        contentEs: card.texts?.es?.content ?? "",
        displayOrder: card.order,
        isVisible: card.isVisible,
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

function createMediaFormValues(media: BuilderImage): MediaContentFormValues {
    return {
        url: media.url,
        altText: media.altText,
        caption: media.caption,
        imageRoleId: media.imageRoleId,
        displayOrder: media.displayOrder || 1,
        file: null,
        previewUrl: "",
    }
}

function getVisibleCardText(
    language: SectionLanguage,
    values: CardContentFormValues,
): VisibleCardText {
    if (language === "es") {
        return {
            title: getFirstText(values.titleEs, values.title, "Card sin título"),
            subtitle: getFirstText(values.subtitleEs, values.subtitle),
            content: getFirstText(values.contentEs, values.content),
        }
    }

    return {
        title: getFirstText(values.title, values.titleEs, "Card sin título"),
        subtitle: getFirstText(values.subtitle, values.subtitleEs),
        content: getFirstText(values.content, values.contentEs),
    }
}

function getActionLabelByLanguage(
    language: SectionLanguage,
    values: ActionContentFormValues,
) {
    if (language === "es") {
        return getFirstText(values.labelEs, values.label, "Action sin label")
    }

    return getFirstText(values.label, values.labelEs, "Action sin label")
}

export function PageCardsContentPanel({
    cards,
    language,
    actionTypes,
    linkTypes,
    linkTargetTypes,
    roleMediaTypes,
    onRefresh,
    onSuccess,
    onError,
}: PageCardsContentPanelProps) {
    const [cardForms, setCardForms] = useState<
        Record<string, CardContentFormValues>
    >({})
    const [actionForms, setActionForms] = useState<
        Record<string, ActionContentFormValues>
    >({})
    const [mediaForms, setMediaForms] = useState<
        Record<string, MediaContentFormValues>
    >({})

    const [editingCardId, setEditingCardId] = useState<string | null>(null)
    const [editingActionId, setEditingActionId] = useState<string | null>(null)
    const [editingMediaId, setEditingMediaId] = useState<string | null>(null)
    const [savingId, setSavingId] = useState("")

    const sortedCards = useMemo(() => sortCards(cards), [cards])

    useEffect(() => {
        let isMounted = true

        async function hydrateForms() {
            const nextCardForms: Record<string, CardContentFormValues> = {}
            const nextActionForms: Record<string, ActionContentFormValues> = {}
            const nextMediaForms: Record<string, MediaContentFormValues> = {}

            cards.forEach((card) => {
                nextCardForms[card.id] = createCardFormValues(card)

                card.actions.forEach((action) => {
                    nextActionForms[action.id] = createActionFormValues(action)
                })

                card.images.forEach((media) => {
                    nextMediaForms[media.id] = createMediaFormValues(media)
                })
            })

            await Promise.all(
                cards.map(async (card) => {
                    try {
                        const translation = await getPageCardTranslationByLanguage(
                            card.id,
                            "es",
                        )

                        if (translation && nextCardForms[card.id]) {
                            nextCardForms[card.id] = {
                                ...nextCardForms[card.id],
                                titleEs: String(
                                    translation.title ??
                                        nextCardForms[card.id].titleEs ??
                                        "",
                                ),
                                subtitleEs: String(
                                    translation.subtitle ??
                                        nextCardForms[card.id].subtitleEs ??
                                        "",
                                ),
                                contentEs: String(
                                    translation.content ??
                                        nextCardForms[card.id].contentEs ??
                                        "",
                                ),
                            }
                        }
                    } catch {
                        nextCardForms[card.id] = nextCardForms[card.id]
                    }
                }),
            )

            await Promise.all(
                cards.flatMap((card) =>
                    card.actions.map(async (action) => {
                        try {
                            const translation =
                                await getPageActionTranslationByLanguage(
                                    action.id,
                                    "es",
                                )

                            if (translation && nextActionForms[action.id]) {
                                nextActionForms[action.id] = {
                                    ...nextActionForms[action.id],
                                    labelEs: String(translation.label ?? ""),
                                }
                            }
                        } catch {
                            nextActionForms[action.id] = nextActionForms[action.id]
                        }
                    }),
                ),
            )

            if (!isMounted) {
                return
            }

            setCardForms(nextCardForms)
            setActionForms(nextActionForms)
            setMediaForms(nextMediaForms)
        }

        hydrateForms()

        return () => {
            isMounted = false
        }
    }, [cards])

    useEffect(() => {
        return () => {
            Object.values(mediaForms).forEach((mediaForm) => {
                if (mediaForm.previewUrl) {
                    URL.revokeObjectURL(mediaForm.previewUrl)
                }
            })
        }
    }, [mediaForms])

    function updateCardForm(
        cardId: string,
        field: keyof CardContentFormValues,
        value: string | number | boolean,
    ) {
        setCardForms((currentForms) => ({
            ...currentForms,
            [cardId]: {
                ...currentForms[cardId],
                [field]: value,
            },
        }))
    }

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

    function updateMediaForm(
        mediaId: string,
        field: keyof MediaContentFormValues,
        value: string | number | File | null,
    ) {
        setMediaForms((currentForms) => ({
            ...currentForms,
            [mediaId]: {
                ...currentForms[mediaId],
                [field]: value,
            },
        }))
    }

    function handleMediaFileChange(mediaId: string, file: File | null) {
        setMediaForms((currentForms) => {
            const currentForm = currentForms[mediaId]

            if (!currentForm) {
                return currentForms
            }

            if (currentForm.previewUrl) {
                URL.revokeObjectURL(currentForm.previewUrl)
            }

            return {
                ...currentForms,
                [mediaId]: {
                    ...currentForm,
                    file,
                    previewUrl: file ? URL.createObjectURL(file) : "",
                },
            }
        })
    }

    function findCardByMediaId(mediaId: string) {
        return cards.find((card) =>
            card.images.some((media) => media.id === mediaId),
        )
    }

    async function handleSaveCard(cardId: string) {
        const values = cardForms[cardId]

        if (!values) {
            return
        }

        try {
            setSavingId(cardId)

            if (language === "es") {
                await upsertPageCardTranslation(cardId, "es", {
                    title: values.titleEs,
                    subtitle: values.subtitleEs,
                    content: values.contentEs,
                })
            } else {
                await updatePageCardContent(cardId, {
                    title: values.title,
                    subtitle: values.subtitle,
                    content: values.content,
                    displayOrder: values.displayOrder,
                    isVisible: values.isVisible,
                })
            }

            setEditingCardId(null)
            onSuccess("Contenido de card actualizado correctamente.")
            await onRefresh()
        } catch {
            onError("No se pudo guardar el contenido de la card.")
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
            onSuccess("Action de card actualizada correctamente.")
            await onRefresh()
        } catch {
            onError("No se pudo guardar la action de la card.")
        } finally {
            setSavingId("")
        }
    }

    async function handleSaveMedia(mediaId: string) {
        const values = mediaForms[mediaId]
        const ownerCard = findCardByMediaId(mediaId)

        if (!values || !ownerCard) {
            return
        }

        try {
            setSavingId(mediaId)

            if (values.file) {
                await uploadPageReplacementMedia({
                    cardId: ownerCard.id,
                    file: values.file,
                    altText: values.altText,
                    caption: values.caption,
                    imageRoleId: values.imageRoleId || undefined,
                    displayOrder: values.displayOrder,
                })

                await deletePageMedia(mediaId)

                onSuccess("Media de card reemplazada correctamente.")
            } else {
                await updatePageMediaContent(mediaId, {
                    url: values.url,
                    altText: values.altText,
                    caption: values.caption,
                    imageRoleId: values.imageRoleId || undefined,
                    displayOrder: values.displayOrder,
                })

                onSuccess("Media de card actualizada correctamente.")
            }

            setEditingMediaId(null)
            await onRefresh()
        } catch {
            onError("No se pudo guardar la media de la card.")
        } finally {
            setSavingId("")
        }
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="border-b border-alquimia-border px-6 py-5">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                    Cards asignadas
                </p>

                <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                    Contenido, actions y media de cards
                </h2>

                <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                    En esta vista puedes editar textos, actions y media de las cards.
                    No se eliminan actions ni media desde aquí; solo se cambian o se
                    reemplazan.
                </p>
            </div>

            <div className="space-y-4 bg-alquimia-cream/20 p-4 sm:p-6">
                {sortedCards.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white px-5 py-8 text-center">
                        <p className="text-sm font-bold text-alquimia-black">
                            Esta sección no tiene cards asignadas.
                        </p>
                    </div>
                ) : null}

                {sortedCards.map((card) => {
                    const cardValues = cardForms[card.id]
                    const isEditingCard = editingCardId === card.id

                    if (!cardValues) {
                        return null
                    }

                    const visibleCardText = getVisibleCardText(language, cardValues)

                    return (
                        <article
                            key={card.id}
                            className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                        >
                            <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-base font-bold text-alquimia-black">
                                            {visibleCardText.title}
                                        </h3>

                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                                cardValues.isVisible
                                                    ? "bg-alquimia-success/10 text-alquimia-success"
                                                    : "bg-alquimia-danger/10 text-alquimia-danger"
                                            }`}
                                        >
                                            {cardValues.isVisible
                                                ? "Visible"
                                                : "Oculta"}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-sm font-semibold text-alquimia-muted">
                                        Orden {cardValues.displayOrder}
                                    </p>

                                    {visibleCardText.subtitle ? (
                                        <p className="mt-3 text-sm font-bold text-alquimia-black">
                                            {visibleCardText.subtitle}
                                        </p>
                                    ) : null}

                                    {visibleCardText.content ? (
                                        <p className="mt-2 line-clamp-3 text-sm font-semibold leading-6 text-alquimia-black">
                                            {visibleCardText.content}
                                        </p>
                                    ) : (
                                        <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-muted">
                                            Sin contenido.
                                        </p>
                                    )}

                                    <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-alquimia-muted">
                                        <span className="rounded-full bg-alquimia-cream/50 px-3 py-1">
                                            Actions: {card.actions.length}
                                        </span>

                                        <span className="rounded-full bg-alquimia-cream/50 px-3 py-1">
                                            Media: {card.images.length}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setEditingCardId(
                                            isEditingCard ? null : card.id,
                                        )
                                    }
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                >
                                    {isEditingCard ? (
                                        <>
                                            <X className="h-4 w-4" />
                                            Cerrar
                                        </>
                                    ) : (
                                        <>
                                            <Edit3 className="h-4 w-4" />
                                            Editar textos
                                        </>
                                    )}
                                </button>
                            </div>

                            {isEditingCard ? (
                                <div className="mt-5 grid gap-5">
                                    {language === "es" ? (
                                        <>
                                            <label className="block">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Título en español
                                                </span>

                                                <input
                                                    value={cardValues.titleEs}
                                                    onChange={(event) =>
                                                        updateCardForm(
                                                            card.id,
                                                            "titleEs",
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                                    placeholder="Título español"
                                                />
                                            </label>

                                            <label className="block">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Subtítulo en español
                                                </span>

                                                <input
                                                    value={cardValues.subtitleEs}
                                                    onChange={(event) =>
                                                        updateCardForm(
                                                            card.id,
                                                            "subtitleEs",
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                                    placeholder="Subtítulo español"
                                                />
                                            </label>

                                            <label className="block">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Contenido en español
                                                </span>

                                                <textarea
                                                    value={cardValues.contentEs}
                                                    onChange={(event) =>
                                                        updateCardForm(
                                                            card.id,
                                                            "contentEs",
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="min-h-32 w-full resize-y rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                                    placeholder="Contenido español"
                                                />
                                            </label>
                                        </>
                                    ) : (
                                        <>
                                            <label className="block">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Title default / English
                                                </span>

                                                <input
                                                    value={cardValues.title}
                                                    onChange={(event) =>
                                                        updateCardForm(
                                                            card.id,
                                                            "title",
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                                    placeholder="Title default / English"
                                                />
                                            </label>

                                            <label className="block">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Subtitle default / English
                                                </span>

                                                <input
                                                    value={cardValues.subtitle}
                                                    onChange={(event) =>
                                                        updateCardForm(
                                                            card.id,
                                                            "subtitle",
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                                    placeholder="Subtitle default / English"
                                                />
                                            </label>

                                            <label className="block">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Content default / English
                                                </span>

                                                <textarea
                                                    value={cardValues.content}
                                                    onChange={(event) =>
                                                        updateCardForm(
                                                            card.id,
                                                            "content",
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="min-h-32 w-full resize-y rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                                    placeholder="Content default / English"
                                                />
                                            </label>
                                        </>
                                    )}

                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            disabled={savingId === card.id}
                                            onClick={() => handleSaveCard(card.id)}
                                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Save className="h-4 w-4" />
                                            {savingId === card.id
                                                ? "Guardando..."
                                                : "Guardar textos"}
                                        </button>
                                    </div>
                                </div>
                            ) : null}

                            <div className="mt-5 grid gap-4 lg:grid-cols-2">
                                <div className="rounded-2xl border border-alquimia-border bg-alquimia-cream/20 p-4">
                                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-alquimia-muted">
                                        Actions de card
                                    </p>

                                    <div className="mt-4 space-y-3">
                                        {card.actions.length === 0 ? (
                                            <p className="text-sm font-semibold text-alquimia-muted">
                                                Sin actions.
                                            </p>
                                        ) : null}

                                        {card.actions.map((action) => {
                                            const actionValues = actionForms[action.id]
                                            const isEditing =
                                                editingActionId === action.id

                                            if (!actionValues) {
                                                return null
                                            }

                                            return (
                                                <div
                                                    key={action.id}
                                                    className="rounded-xl border border-alquimia-border bg-alquimia-white p-4"
                                                >
                                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                        <span className="inline-flex items-center gap-2 text-sm font-bold text-alquimia-black">
                                                            <LinkIcon className="h-4 w-4" />
                                                            {getActionLabelByLanguage(
                                                                language,
                                                                actionValues,
                                                            )}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setEditingActionId(
                                                                    isEditing
                                                                        ? null
                                                                        : action.id,
                                                                )
                                                            }
                                                            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                                        >
                                                            {isEditing
                                                                ? "Cerrar"
                                                                : "Editar"}
                                                        </button>
                                                    </div>

                                                    {isEditing ? (
                                                        <PageContentActionForm
                                                            values={actionValues}
                                                            language={language}
                                                            actionTypes={actionTypes}
                                                            linkTypes={linkTypes}
                                                            linkTargetTypes={
                                                                linkTargetTypes
                                                            }
                                                            submitLabel="Guardar action"
                                                            isSaving={
                                                                savingId === action.id
                                                            }
                                                            onChange={(field, value) =>
                                                                updateActionForm(
                                                                    action.id,
                                                                    field,
                                                                    value,
                                                                )
                                                            }
                                                            onSubmit={() =>
                                                                handleSaveAction(
                                                                    action.id,
                                                                )
                                                            }
                                                        />
                                                    ) : null}
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-alquimia-border bg-alquimia-cream/20 p-4">
                                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-alquimia-muted">
                                        Media de card
                                    </p>

                                    <div className="mt-4 space-y-3">
                                        {card.images.length === 0 ? (
                                            <p className="text-sm font-semibold text-alquimia-muted">
                                                Sin media.
                                            </p>
                                        ) : null}

                                        {card.images.map((media) => {
                                            const mediaValues = mediaForms[media.id]
                                            const isEditing =
                                                editingMediaId === media.id

                                            if (!mediaValues) {
                                                return null
                                            }

                                            return (
                                                <div
                                                    key={media.id}
                                                    className="rounded-xl border border-alquimia-border bg-alquimia-white p-4"
                                                >
                                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                                        <PageMediaPreview
                                                            media={media}
                                                            previewUrl={
                                                                mediaValues.previewUrl
                                                            }
                                                            previewMimeType={
                                                                mediaValues.file?.type
                                                            }
                                                        />

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setEditingMediaId(
                                                                    isEditing
                                                                        ? null
                                                                        : media.id,
                                                                )
                                                            }
                                                            className="inline-flex h-9 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                                        >
                                                            {isEditing
                                                                ? "Cerrar"
                                                                : "Editar / reemplazar"}
                                                        </button>
                                                    </div>

                                                    {isEditing ? (
                                                        <PageContentMediaForm
                                                            values={mediaValues}
                                                            roleMediaTypes={
                                                                roleMediaTypes
                                                            }
                                                            submitLabel={
                                                                mediaValues.file
                                                                    ? "Reemplazar media"
                                                                    : "Guardar media"
                                                            }
                                                            isSaving={
                                                                savingId === media.id
                                                            }
                                                            onChange={(field, value) =>
                                                                updateMediaForm(
                                                                    media.id,
                                                                    field,
                                                                    value,
                                                                )
                                                            }
                                                            onFileChange={(file) =>
                                                                handleMediaFileChange(
                                                                    media.id,
                                                                    file,
                                                                )
                                                            }
                                                            onSubmit={() =>
                                                                handleSaveMedia(media.id)
                                                            }
                                                        />
                                                    ) : null}
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>
                        </article>
                    )
                })}
            </div>
        </section>
    )
}