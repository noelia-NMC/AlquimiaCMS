import {
    ChevronDown,
    ImageIcon,
    Link2,
    Plus,
    Search,
    Trash2,
    X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import type {
    BuilderCard,
    BuilderMedia,
    CommonTypeOption,
    SectionLanguage,
} from "../types/section.types"
import {
    assignCardToSection,
    getCards,
    removeCardFromSection,
} from "../services/cardsService"
import { getErrorMessage } from "../utils/apiHelpers"

interface SectionCardsPanelProps {
    cards: BuilderCard[]
    sectionId: string
    language: SectionLanguage
    roleMediaTypes?: CommonTypeOption[]
    actionTypes?: CommonTypeOption[]
    linkTypes?: CommonTypeOption[]
    linkTargetTypes?: CommonTypeOption[]
    onRefresh: () => Promise<void>
}

interface DeleteCardState {
    cardId: string
    title: string
}

function getCardTitle(card: BuilderCard, language: SectionLanguage) {
    if (language === "es") {
        return card.texts?.es?.title || card.title || "Card sin título"
    }

    return card.texts?.en?.title || card.title || "Card sin título"
}

function getCardSubtitle(card: BuilderCard, language: SectionLanguage) {
    if (language === "es") {
        return card.texts?.es?.subtitle || card.subtitle
    }

    return card.texts?.en?.subtitle || card.subtitle
}

function getCardContent(card: BuilderCard, language: SectionLanguage) {
    if (language === "es") {
        return card.texts?.es?.content || card.content
    }

    return card.texts?.en?.content || card.content
}

function isVideoMedia(media: BuilderMedia) {
    const mediaType = media.mediaType.trim().toUpperCase()
    const url = media.url.trim().toLowerCase()

    return (
        mediaType.includes("VIDEO") ||
        url.endsWith(".mp4") ||
        url.endsWith(".webm") ||
        url.endsWith(".mov") ||
        url.endsWith(".m4v")
    )
}

function MediaPreview({ media }: { media: BuilderMedia }) {
    const isVideo = isVideoMedia(media)

    if (!media.url) {
        return (
            <div className="flex h-24 w-32 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-cream/30 text-alquimia-muted">
                <ImageIcon className="h-5 w-5" />
            </div>
        )
    }

    if (isVideo) {
        return (
            <video
                src={media.url}
                controls
                className="h-24 w-36 rounded-xl border border-alquimia-border bg-alquimia-black object-cover"
            />
        )
    }

    return (
        <img
            src={media.url}
            alt={media.altText || media.caption || "Media de la card"}
            className="h-24 w-36 rounded-xl border border-alquimia-border bg-alquimia-cream/30 object-cover"
        />
    )
}

function EmptyState({ text }: { text: string }) {
    return (
        <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white px-5 py-8 text-center">
            <p className="text-sm font-bold text-alquimia-black">{text}</p>
        </div>
    )
}

export function SectionCardsPanel({
    cards,
    sectionId,
    language,
    onRefresh,
}: SectionCardsPanelProps) {
    const [isAssignOpen, setIsAssignOpen] = useState(false)
    const [search, setSearch] = useState("")
    const [availableCards, setAvailableCards] = useState<BuilderCard[]>([])
    const [isLoadingAvailableCards, setIsLoadingAvailableCards] = useState(false)
    const [isAssigningCardId, setIsAssigningCardId] = useState("")
    const [deleteCardState, setDeleteCardState] = useState<DeleteCardState | null>(
        null,
    )
    const [isDeletingCard, setIsDeletingCard] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        if (isAssignOpen) {
            loadAvailableCards()
        }
    }, [isAssignOpen])

    async function loadAvailableCards() {
        try {
            setIsLoadingAvailableCards(true)
            setErrorMessage("")

            const cardsResponse = await getCards()

            setAvailableCards(cardsResponse)
        } catch (error) {
            setAvailableCards([])
            setErrorMessage(
                getErrorMessage(
                    error,
                    "No se pudieron cargar las cards disponibles.",
                ),
            )
        } finally {
            setIsLoadingAvailableCards(false)
        }
    }

    const assignedCardIds = useMemo(() => {
        return new Set(cards.map((card) => card.id))
    }, [cards])

    const filteredAvailableCards = useMemo(() => {
        const searchValue = search.trim().toLowerCase()

        return availableCards.filter((card) => {
            if (assignedCardIds.has(card.id)) {
                return false
            }

            if (!searchValue) {
                return true
            }

            return (
                card.title.toLowerCase().includes(searchValue) ||
                card.subtitle.toLowerCase().includes(searchValue) ||
                card.content.toLowerCase().includes(searchValue) ||
                card.texts?.es?.title?.toLowerCase().includes(searchValue) ||
                card.texts?.es?.subtitle?.toLowerCase().includes(searchValue) ||
                card.texts?.es?.content?.toLowerCase().includes(searchValue)
            )
        })
    }, [assignedCardIds, availableCards, search])

    async function handleAssignCard(cardId: string) {
        try {
            setIsAssigningCardId(cardId)
            setErrorMessage("")

            await assignCardToSection(cardId, sectionId)
            await onRefresh()

            setSearch("")
            setIsAssignOpen(false)
        } catch (error) {
            setErrorMessage(
                getErrorMessage(error, "No se pudo asignar la card a la sección."),
            )
        } finally {
            setIsAssigningCardId("")
        }
    }

    async function handleRemoveCard() {
        if (!deleteCardState) {
            return
        }

        try {
            setIsDeletingCard(true)
            setErrorMessage("")

            await removeCardFromSection(deleteCardState.cardId, sectionId)
            await onRefresh()

            setDeleteCardState(null)
        } catch (error) {
            setErrorMessage(
                getErrorMessage(error, "No se pudo quitar la card de la sección."),
            )
        } finally {
            setIsDeletingCard(false)
        }
    }

    return (
        <section className="overflow-visible rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="relative flex flex-col gap-5 border-b border-alquimia-border px-6 py-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                        Cards
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-alquimia-black">
                        Cards de la sección
                    </h2>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        Asigna cards existentes a esta sección. Las cards se crean y
                        editan desde el módulo Cards.
                    </p>

                    <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                        Idioma visible actual:{" "}
                        {language === "es" ? "Español" : "default / English"}.
                    </p>
                </div>

                <div className="relative w-full lg:w-107.5">
                    <button
                        type="button"
                        onClick={() => setIsAssignOpen((currentValue) => !currentValue)}
                        className="inline-flex h-12 w-full items-center justify-between rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        <span className="inline-flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            Asignar card existente
                        </span>

                        <ChevronDown
                            className={`h-4 w-4 transition ${
                                isAssignOpen ? "rotate-180" : ""
                            }`}
                        />
                    </button>

                    {isAssignOpen ? (
                        <div className="absolute right-0 top-14 z-40 w-full overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                            <div className="border-b border-alquimia-border px-4 py-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h3 className="text-sm font-bold text-alquimia-black">
                                            Seleccionar card
                                        </h3>

                                        <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                            Busca y asigna una card existente.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setIsAssignOpen(false)}
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-alquimia-black transition hover:bg-alquimia-cream/50"
                                        aria-label="Cerrar selector de cards"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>

                                <label className="relative mt-4 block">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-muted" />

                                    <input
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Buscar card..."
                                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                    />
                                </label>
                            </div>

                            <div className="max-h-95 overflow-y-auto bg-alquimia-cream/20 p-4">
                                {errorMessage ? (
                                    <div className="mb-4 rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 py-3 text-sm font-bold text-alquimia-danger">
                                        {errorMessage}
                                    </div>
                                ) : null}

                                {isLoadingAvailableCards ? (
                                    <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-8 text-center text-sm font-bold text-alquimia-black">
                                        Cargando cards...
                                    </div>
                                ) : null}

                                {!isLoadingAvailableCards &&
                                filteredAvailableCards.length === 0 ? (
                                    <EmptyState text="No hay cards disponibles." />
                                ) : null}

                                {!isLoadingAvailableCards &&
                                filteredAvailableCards.length > 0 ? (
                                    <div className="space-y-3">
                                        {filteredAvailableCards.map((card) => (
                                            <article
                                                key={card.id}
                                                className="rounded-2xl border border-alquimia-border bg-alquimia-white p-4 shadow-sm"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <h4 className="truncate text-sm font-bold text-alquimia-black">
                                                            {getCardTitle(
                                                                card,
                                                                language,
                                                            )}
                                                        </h4>

                                                        {getCardSubtitle(
                                                            card,
                                                            language,
                                                        ) ? (
                                                            <p className="mt-1 line-clamp-2 text-xs font-semibold text-alquimia-muted">
                                                                {getCardSubtitle(
                                                                    card,
                                                                    language,
                                                                )}
                                                            </p>
                                                        ) : null}

                                                        <div className="mt-3 flex flex-wrap gap-2">
                                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                                Media{" "}
                                                                {card.images.length}
                                                            </span>

                                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                                Actions{" "}
                                                                {card.actions.length}
                                                            </span>

                                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                                Orden{" "}
                                                                {card.displayOrder}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleAssignCard(card.id)
                                                        }
                                                        disabled={
                                                            isAssigningCardId ===
                                                            card.id
                                                        }
                                                        className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-black px-4 text-xs font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        {isAssigningCardId === card.id
                                                            ? "Asignando..."
                                                            : "Asignar"}
                                                    </button>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>

            <div className="space-y-4 bg-alquimia-cream/20 p-6">
                {errorMessage && !isAssignOpen ? (
                    <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                        {errorMessage}
                    </div>
                ) : null}

                {cards.length === 0 ? (
                    <EmptyState text="Todavía no hay cards asignadas." />
                ) : null}

                {cards.map((card) => {
                    const title = getCardTitle(card, language)
                    const subtitle = getCardSubtitle(card, language)
                    const content = getCardContent(card, language)

                    return (
                        <article
                            key={card.id}
                            className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                        >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h3 className="text-xl font-bold text-alquimia-black">
                                            {title}
                                        </h3>

                                        <span className="rounded-full bg-alquimia-success/10 px-3 py-1 text-xs font-bold text-alquimia-success">
                                            Asignada
                                        </span>
                                    </div>

                                    <p className="mt-1 text-sm font-semibold text-alquimia-muted">
                                        Orden {card.displayOrder} ·{" "}
                                        {card.isVisible ? "Visible" : "Oculta"}
                                    </p>

                                    {subtitle ? (
                                        <p className="mt-4 text-sm font-bold text-alquimia-black">
                                            {subtitle}
                                        </p>
                                    ) : null}

                                    {content ? (
                                        <p className="mt-2 max-w-4xl text-sm font-semibold leading-6 text-alquimia-black">
                                            {content}
                                        </p>
                                    ) : null}
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setDeleteCardState({
                                            cardId: card.id,
                                            title,
                                        })
                                    }
                                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-sm font-bold text-alquimia-danger transition hover:bg-alquimia-danger hover:text-alquimia-white"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Quitar
                                </button>
                            </div>

                            <div className="mt-5 grid gap-4 lg:grid-cols-2">
                                <div className="rounded-2xl border border-alquimia-border bg-alquimia-cream/20 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <ImageIcon className="h-4 w-4 text-alquimia-black" />

                                            <h4 className="text-sm font-bold text-alquimia-black">
                                                Media de la card
                                            </h4>
                                        </div>

                                        <span className="rounded-full bg-alquimia-white px-3 py-1 text-xs font-bold text-alquimia-black">
                                            {card.images.length}
                                        </span>
                                    </div>

                                    {card.images.length === 0 ? (
                                        <p className="mt-4 text-sm font-semibold text-alquimia-muted">
                                            La card no tiene media.
                                        </p>
                                    ) : (
                                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                            {card.images.map((media) => (
                                                <div
                                                    key={media.id}
                                                    className="rounded-2xl border border-alquimia-border bg-alquimia-white p-3"
                                                >
                                                    <MediaPreview media={media} />

                                                    <p className="mt-3 truncate text-sm font-bold text-alquimia-black">
                                                        {media.caption ||
                                                            media.altText ||
                                                            "Media sin descripción"}
                                                    </p>

                                                    <p className="mt-1 truncate text-xs font-semibold text-alquimia-muted">
                                                        {media.imageRole ||
                                                            media.mediaType}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="rounded-2xl border border-alquimia-border bg-alquimia-cream/20 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <Link2 className="h-4 w-4 text-alquimia-black" />

                                            <h4 className="text-sm font-bold text-alquimia-black">
                                                Actions de la card
                                            </h4>
                                        </div>

                                        <span className="rounded-full bg-alquimia-white px-3 py-1 text-xs font-bold text-alquimia-black">
                                            {card.actions.length}
                                        </span>
                                    </div>

                                    {card.actions.length === 0 ? (
                                        <p className="mt-4 text-sm font-semibold text-alquimia-muted">
                                            La card no tiene actions.
                                        </p>
                                    ) : (
                                        <div className="mt-4 space-y-3">
                                            {card.actions.map((action) => (
                                                <div
                                                    key={action.id}
                                                    className="rounded-2xl border border-alquimia-border bg-alquimia-white p-4"
                                                >
                                                    <p className="text-sm font-bold text-alquimia-black">
                                                        {action.label ||
                                                            "Action sin label"}
                                                    </p>

                                                    <p className="mt-1 break-all text-xs font-semibold text-alquimia-muted">
                                                        {action.url || "/"}
                                                    </p>

                                                    <div className="mt-3 flex flex-wrap gap-2">
                                                        {action.actionType ? (
                                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                                {action.actionType}
                                                            </span>
                                                        ) : null}

                                                        {action.linkType ? (
                                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                                {action.linkType}
                                                            </span>
                                                        ) : null}

                                                        {action.linkTarget ? (
                                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                                {action.linkTarget}
                                                            </span>
                                                        ) : null}

                                                        <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                            Orden{" "}
                                                            {action.displayOrder}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </article>
                    )
                })}
            </div>

            {deleteCardState ? (
                <div className="fixed inset-0 z-90 flex items-center justify-center bg-alquimia-black/45 px-4">
                    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                        <div className="border-b border-alquimia-border px-6 py-5">
                            <h3 className="text-lg font-bold text-alquimia-black">
                                Quitar card de la sección
                            </h3>

                            <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                                La card{" "}
                                <span className="font-bold">
                                    {deleteCardState.title}
                                </span>{" "}
                                solo se quitará de esta sección. No se eliminará del
                                módulo Cards.
                            </p>
                        </div>

                        <div className="flex flex-col-reverse gap-3 px-6 py-5 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setDeleteCardState(null)}
                                disabled={isDeletingCard}
                                className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={handleRemoveCard}
                                disabled={isDeletingCard}
                                className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-danger px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isDeletingCard ? "Quitando..." : "Quitar card"}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </section>
    )
}