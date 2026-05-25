import {
    ArrowLeft,
    ChevronDown,
    ImageIcon,
    LinkIcon,
    Plus,
    Trash2,
    Upload,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { DeleteConfirmationModal } from "../components/DeleteConfirmationModal"
import { SectionLanguageSelector } from "../components/SectionLanguageSelector"
import {
    createCardForSection,
    createLink,
    deleteImage,
    deleteLink,
    getCardTranslations,
    getLinkTargetTypes,
    getLinkTypes,
    getPageById,
    getRoleMediaTypes,
    removeCardFromSection,
    updateCard,
    updateImage,
    updateLink,
    uploadMedia,
    upsertCardTranslation,
} from "../services/pagesService"
import type {
    BuilderImage,
    BuilderLink,
    CardFormValues,
    CardLinkFormValues,
    CardMediaFormValues,
    CardTranslation,
    CmsPage,
    CommonTypeOption,
    PageSection,
    SectionCard,
    SectionLanguage,
} from "../types/page.types"

function getEditPagePath(pageId: string) {
    return APP_ROUTES.pagesEdit.replace(":id", pageId)
}

function createEmptyCardValues(): CardFormValues {
    return {
        title: "",
        subtitle: "",
        content: "",
    }
}

function createEmptyMediaValues(): CardMediaFormValues {
    return {
        file: null,
        previewUrl: "",
        altText: "",
        caption: "",
        imageRoleId: "",
    }
}

function createEmptyLinkValues(): CardLinkFormValues {
    return {
        label: "",
        url: "",
        linkTypeId: "",
        linkTargetId: "",
    }
}

function getBaseCardValues(card: SectionCard): CardFormValues {
    return {
        title: card.title,
        subtitle: card.subtitle,
        content: card.content,
    }
}

function getLanguageLabel(language: SectionLanguage) {
    return language === "es" ? "Español" : "English"
}

function getFirstImage(card: SectionCard) {
    return [...card.images].sort(
        (firstImage, secondImage) => firstImage.displayOrder - secondImage.displayOrder,
    )[0]
}

function getFirstLink(card: SectionCard) {
    return [...card.links].sort(
        (firstLink, secondLink) => firstLink.displayOrder - secondLink.displayOrder,
    )[0]
}

function isVideoMedia(image?: BuilderImage, previewUrl?: string) {
    const mediaType = image?.mediaType?.toUpperCase() ?? ""
    const url = image?.url || previewUrl || ""

    return (
        mediaType.includes("VIDEO") ||
        url.toLowerCase().endsWith(".mp4") ||
        url.toLowerCase().endsWith(".webm") ||
        url.toLowerCase().endsWith(".mov")
    )
}

function findTypeIdByValue(types: CommonTypeOption[], value?: string) {
    if (!value) {
        return ""
    }

    const normalizedValue = value.trim().toUpperCase()

    return (
        types.find((type) => {
            return (
                type.id.trim().toUpperCase() === normalizedValue ||
                type.code.trim().toUpperCase() === normalizedValue ||
                type.description?.trim().toUpperCase() === normalizedValue
            )
        })?.id ?? ""
    )
}

function buildMediaDrafts(
    cards: SectionCard[],
    roleMediaTypes: CommonTypeOption[],
): Record<string, CardMediaFormValues> {
    return cards.reduce<Record<string, CardMediaFormValues>>((drafts, card) => {
        const image = getFirstImage(card)

        drafts[card.id] = {
            file: null,
            previewUrl: image?.url ?? "",
            altText: image?.altText ?? "",
            caption: image?.caption ?? "",
            imageRoleId:
                findTypeIdByValue(roleMediaTypes, image?.imageRole) ??
                roleMediaTypes[0]?.id ??
                "",
        }

        return drafts
    }, {})
}

function buildLinkDrafts(
    cards: SectionCard[],
    linkTypes: CommonTypeOption[],
    linkTargetTypes: CommonTypeOption[],
): Record<string, CardLinkFormValues> {
    return cards.reduce<Record<string, CardLinkFormValues>>((drafts, card) => {
        const link = getFirstLink(card)

        drafts[card.id] = {
            label: link?.label ?? "",
            url: link?.url ?? "",
            linkTypeId: findTypeIdByValue(linkTypes, link?.linkType),
            linkTargetId: findTypeIdByValue(linkTargetTypes, link?.linkTarget),
        }

        return drafts
    }, {})
}

export function SectionContentPage() {
    const { pageId, sectionId } = useParams()
    const navigate = useNavigate()

    const [page, setPage] = useState<CmsPage | null>(null)
    const [section, setSection] = useState<PageSection | null>(null)
    const [cards, setCards] = useState<SectionCard[]>([])
    const [language, setLanguage] = useState<SectionLanguage>("es")
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [roleMediaTypes, setRoleMediaTypes] = useState<CommonTypeOption[]>([])
    const [linkTypes, setLinkTypes] = useState<CommonTypeOption[]>([])
    const [linkTargetTypes, setLinkTargetTypes] = useState<CommonTypeOption[]>([])
    const [translationsByCardId, setTranslationsByCardId] = useState<
        Record<string, CardFormValues>
    >({})
    const [mediaDraftsByCardId, setMediaDraftsByCardId] = useState<
        Record<string, CardMediaFormValues>
    >({})
    const [linkDraftsByCardId, setLinkDraftsByCardId] = useState<
        Record<string, CardLinkFormValues>
    >({})
    const [cardToDelete, setCardToDelete] = useState<SectionCard | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadSectionData()
    }, [pageId, sectionId])

    useEffect(() => {
        if (language !== "en" || cards.length === 0) {
            return
        }

        loadEnglishTranslations()
    }, [language, cards.map((card) => card.id).join("|")])

    async function loadSectionData() {
        if (!pageId || !sectionId) {
            return
        }

        try {
            setIsLoading(true)
            setErrorMessage("")

            const [
                pageResponse,
                roleMediaTypesResponse,
                linkTypesResponse,
                linkTargetTypesResponse,
            ] = await Promise.all([
                getPageById(pageId),
                getRoleMediaTypes(),
                getLinkTypes(),
                getLinkTargetTypes(),
            ])

            const foundSection = pageResponse.sections.find(
                (currentSection) => currentSection.id === sectionId,
            )

            if (!foundSection) {
                setPage(pageResponse.page)
                setSection(null)
                setCards([])
                return
            }

            setPage(pageResponse.page)
            setSection(foundSection)
            setCards(foundSection.cards)
            setRoleMediaTypes(roleMediaTypesResponse)
            setLinkTypes(linkTypesResponse)
            setLinkTargetTypes(linkTargetTypesResponse)
            setMediaDraftsByCardId(
                buildMediaDrafts(foundSection.cards, roleMediaTypesResponse),
            )
            setLinkDraftsByCardId(
                buildLinkDrafts(
                    foundSection.cards,
                    linkTypesResponse,
                    linkTargetTypesResponse,
                ),
            )
        } catch {
            setErrorMessage("No se pudo cargar el contenido de la sección.")
        } finally {
            setIsLoading(false)
        }
    }

    async function loadEnglishTranslations() {
        try {
            const translationsResponse = await Promise.all(
                cards.map(async (card) => {
                    try {
                        const translations = await getCardTranslations(card.id)
                        const englishTranslation = translations.find(
                            (translation) =>
                                String(translation.languageCode).toLowerCase() === "en",
                        )

                        return {
                            cardId: card.id,
                            translation: englishTranslation,
                        }
                    } catch {
                        return {
                            cardId: card.id,
                            translation: undefined,
                        }
                    }
                }),
            )

            const nextTranslations = translationsResponse.reduce<
                Record<string, CardFormValues>
            >((translations, item) => {
                translations[item.cardId] = item.translation
                    ? {
                        title: item.translation.title,
                        subtitle: item.translation.subtitle,
                        content: item.translation.content,
                    }
                    : createEmptyCardValues()

                return translations
            }, {})

            setTranslationsByCardId((currentTranslations) => ({
                ...currentTranslations,
                ...nextTranslations,
            }))
        } catch {
            setErrorMessage("No se pudieron cargar las traducciones en inglés.")
        }
    }

    const sortedCards = useMemo(() => {
        return [...cards].sort((firstCard, secondCard) => firstCard.order - secondCard.order)
    }, [cards])

    function getCurrentCardValues(card: SectionCard) {
        if (language === "es") {
            return getBaseCardValues(card)
        }

        return translationsByCardId[card.id] ?? createEmptyCardValues()
    }

    function updateCardField(
        cardId: string,
        field: keyof CardFormValues,
        value: string,
    ) {
        if (language === "es") {
            setCards((currentCards) =>
                currentCards.map((card) => {
                    if (card.id !== cardId) {
                        return card
                    }

                    return {
                        ...card,
                        [field]: value,
                    }
                }),
            )

            return
        }

        setTranslationsByCardId((currentTranslations) => {
            const currentValues =
                currentTranslations[cardId] ?? createEmptyCardValues()

            return {
                ...currentTranslations,
                [cardId]: {
                    ...currentValues,
                    [field]: value,
                },
            }
        })
    }

    function updateCardVisibility(cardId: string, isVisible: boolean) {
        setCards((currentCards) =>
            currentCards.map((card) => {
                if (card.id !== cardId) {
                    return card
                }

                return {
                    ...card,
                    isVisible,
                    status: isVisible ? "active" : "inactive",
                }
            }),
        )
    }

    function updateMediaDraft(
        cardId: string,
        field: keyof CardMediaFormValues,
        value: string | File | null,
    ) {
        setMediaDraftsByCardId((currentDrafts) => {
            const currentDraft = currentDrafts[cardId] ?? createEmptyMediaValues()

            return {
                ...currentDrafts,
                [cardId]: {
                    ...currentDraft,
                    [field]: value,
                },
            }
        })
    }

    function updateLinkDraft(
        cardId: string,
        field: keyof CardLinkFormValues,
        value: string,
    ) {
        setLinkDraftsByCardId((currentDrafts) => {
            const currentDraft = currentDrafts[cardId] ?? createEmptyLinkValues()

            return {
                ...currentDrafts,
                [cardId]: {
                    ...currentDraft,
                    [field]: value,
                },
            }
        })
    }

    function replaceCardImage(cardId: string, image: BuilderImage) {
        setCards((currentCards) =>
            currentCards.map((card) => {
                if (card.id !== cardId) {
                    return card
                }

                const existingImage = getFirstImage(card)
                const remainingImages = existingImage
                    ? card.images.filter((currentImage) => currentImage.id !== existingImage.id)
                    : card.images

                return {
                    ...card,
                    images: [image, ...remainingImages],
                }
            }),
        )
    }

    function replaceCardLink(cardId: string, link: BuilderLink) {
        setCards((currentCards) =>
            currentCards.map((card) => {
                if (card.id !== cardId) {
                    return card
                }

                const existingLink = getFirstLink(card)
                const remainingLinks = existingLink
                    ? card.links.filter((currentLink) => currentLink.id !== existingLink.id)
                    : card.links

                return {
                    ...card,
                    links: [link, ...remainingLinks],
                }
            }),
        )
    }

    async function handleCreateCard() {
        if (!section) {
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            const newCard = await createCardForSection(section.id, {
                title: "Nueva card",
                subtitle: "",
                content: "",
                displayOrder: cards.length + 1,
                isVisible: true,
            })

            setCards((currentCards) =>
                [...currentCards, newCard].sort(
                    (firstCard, secondCard) => firstCard.order - secondCard.order,
                ),
            )
            setMediaDraftsByCardId((currentDrafts) => ({
                ...currentDrafts,
                [newCard.id]: {
                    ...createEmptyMediaValues(),
                    imageRoleId: roleMediaTypes[0]?.id ?? "",
                },
            }))
            setLinkDraftsByCardId((currentDrafts) => ({
                ...currentDrafts,
                [newCard.id]: createEmptyLinkValues(),
            }))
        } catch {
            setErrorMessage("No se pudo crear la card.")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleSaveCard(card: SectionCard) {
        try {
            setIsSubmitting(true)
            setErrorMessage("")

            if (language === "es") {
                const updatedCard = await updateCard(card.id, {
                    title: card.title.trim(),
                    subtitle: card.subtitle.trim(),
                    content: card.content.trim(),
                    displayOrder: card.order,
                    isVisible: card.isVisible,
                })

                setCards((currentCards) =>
                    currentCards.map((currentCard) =>
                        currentCard.id === updatedCard.id ? updatedCard : currentCard,
                    ),
                )

                return
            }

            const currentTranslation =
                translationsByCardId[card.id] ?? createEmptyCardValues()

            const savedTranslation: CardTranslation = await upsertCardTranslation(
                card.id,
                "en",
                {
                    title: currentTranslation.title.trim(),
                    subtitle: currentTranslation.subtitle.trim(),
                    content: currentTranslation.content.trim(),
                },
            )

            setTranslationsByCardId((currentTranslations) => ({
                ...currentTranslations,
                [card.id]: {
                    title: savedTranslation.title,
                    subtitle: savedTranslation.subtitle,
                    content: savedTranslation.content,
                },
            }))
        } catch {
            setErrorMessage("No se pudo guardar el contenido de la card.")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleSaveMedia(card: SectionCard) {
        const currentDraft = mediaDraftsByCardId[card.id] ?? createEmptyMediaValues()
        const currentImage = getFirstImage(card)

        if (!currentDraft.file && !currentImage) {
            setErrorMessage("Selecciona una imagen o video antes de guardar media.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            let savedImage: BuilderImage

            if (currentDraft.file) {
                savedImage = await uploadMedia({
                    file: currentDraft.file,
                    altText: currentDraft.altText.trim(),
                    caption: currentDraft.caption.trim(),
                    imageRoleId: currentDraft.imageRoleId || undefined,
                    displayOrder: currentImage?.displayOrder ?? 1,
                    cardId: card.id,
                })
            } else {
                if (!currentImage) {
                    setErrorMessage("No se encontró una imagen o video para actualizar.")
                    return
                }

                savedImage = await updateImage(currentImage.id, {
                    url: currentImage.url,
                    altText: currentDraft.altText.trim(),
                    caption: currentDraft.caption.trim(),
                    imageRoleId: currentDraft.imageRoleId || undefined,
                    displayOrder: currentImage.displayOrder,
                })
            }

            replaceCardImage(card.id, savedImage)

            setMediaDraftsByCardId((currentDrafts) => ({
                ...currentDrafts,
                [card.id]: {
                    file: null,
                    previewUrl: savedImage.url,
                    altText: savedImage.altText,
                    caption: savedImage.caption,
                    imageRoleId:
                        findTypeIdByValue(roleMediaTypes, savedImage.imageRole) ||
                        currentDraft.imageRoleId,
                },
            }))
        } catch {
            setErrorMessage("No se pudo guardar la imagen o video.")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleDeleteMedia(card: SectionCard) {
        const currentImage = getFirstImage(card)

        if (!currentImage) {
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            await deleteImage(currentImage.id)

            setCards((currentCards) =>
                currentCards.map((currentCard) => {
                    if (currentCard.id !== card.id) {
                        return currentCard
                    }

                    return {
                        ...currentCard,
                        images: currentCard.images.filter(
                            (image) => image.id !== currentImage.id,
                        ),
                    }
                }),
            )
            setMediaDraftsByCardId((currentDrafts) => ({
                ...currentDrafts,
                [card.id]: {
                    ...createEmptyMediaValues(),
                    imageRoleId: roleMediaTypes[0]?.id ?? "",
                },
            }))
        } catch {
            setErrorMessage("No se pudo eliminar la imagen o video.")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleSaveLink(card: SectionCard) {
        const currentDraft = linkDraftsByCardId[card.id] ?? createEmptyLinkValues()
        const currentLink = getFirstLink(card)

        if (!currentDraft.url.trim()) {
            setErrorMessage("Agrega una URL antes de guardar.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            const payload = {
                label: currentDraft.label.trim() || "Ver más",
                url: currentDraft.url.trim(),
                linkTypeId: currentDraft.linkTypeId || undefined,
                linkTargetId: currentDraft.linkTargetId || undefined,
                displayOrder: currentLink?.displayOrder ?? 1,
            }

            const savedLink = currentLink
                ? await updateLink(currentLink.id, payload)
                : await createLink(payload, {
                    cardId: card.id,
                })

            replaceCardLink(card.id, savedLink)
            setLinkDraftsByCardId((currentDrafts) => ({
                ...currentDrafts,
                [card.id]: {
                    label: savedLink.label,
                    url: savedLink.url,
                    linkTypeId:
                        findTypeIdByValue(linkTypes, savedLink.linkType) ||
                        currentDraft.linkTypeId,
                    linkTargetId:
                        findTypeIdByValue(linkTargetTypes, savedLink.linkTarget) ||
                        currentDraft.linkTargetId,
                },
            }))
        } catch {
            setErrorMessage("No se pudo guardar la URL.")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleDeleteLink(card: SectionCard) {
        const currentLink = getFirstLink(card)

        if (!currentLink) {
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            await deleteLink(currentLink.id)

            setCards((currentCards) =>
                currentCards.map((currentCard) => {
                    if (currentCard.id !== card.id) {
                        return currentCard
                    }

                    return {
                        ...currentCard,
                        links: currentCard.links.filter(
                            (link) => link.id !== currentLink.id,
                        ),
                    }
                }),
            )
            setLinkDraftsByCardId((currentDrafts) => ({
                ...currentDrafts,
                [card.id]: createEmptyLinkValues(),
            }))
        } catch {
            setErrorMessage("No se pudo eliminar la URL.")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleConfirmDeleteCard() {
        if (!cardToDelete || !section) {
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            await removeCardFromSection(cardToDelete.id, section.id)

            setCards((currentCards) =>
                currentCards
                    .filter((card) => card.id !== cardToDelete.id)
                    .map((card, index) => ({
                        ...card,
                        order: index + 1,
                    })),
            )
            setCardToDelete(null)
        } catch {
            setErrorMessage("No se pudo quitar la card de esta sección.")
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isLoading) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-sm font-bold text-alquimia-black shadow-sm">
                Cargando contenido de sección...
            </div>
        )
    }

    if (!page || !section || !pageId) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 shadow-sm">
                <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                    <Link
                        to={APP_ROUTES.pages}
                        className="font-bold text-alquimia-black transition hover:text-alquimia-gold"
                    >
                        Páginas
                    </Link>
                    <span>/</span>
                    <span>Contenido</span>
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                    Sección no encontrada
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-bold leading-6 text-alquimia-black">
                    No se encontró la sección que intentas editar.
                </p>

                <Link
                    to={APP_ROUTES.pages}
                    className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    Volver a páginas
                </Link>
            </div>
        )
    }

    return (
        <section className="space-y-6 font-alquimia-sans">
            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(getEditPagePath(pageId))}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Volver a editar página"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                            {page.name} / Sections
                        </p>

                        <h1 className="truncate text-[28px] font-bold leading-tight tracking-[-0.04em] text-alquimia-black">
                            {section.name}
                        </h1>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 md:justify-end">
                    <SectionLanguageSelector
                        language={language}
                        isOpen={isLanguageOpen}
                        onToggle={() => setIsLanguageOpen((currentValue) => !currentValue)}
                        onSelect={(selectedLanguage) => {
                            setLanguage(selectedLanguage)
                            setIsLanguageOpen(false)
                        }}
                    />

                    <button
                        type="button"
                        onClick={handleCreateCard}
                        disabled={isSubmitting}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Plus size={15} />
                        Agregar card
                    </button>
                </div>
            </div>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white">
                <div className="border-b border-alquimia-border px-5 py-5">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                        Contenido
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-alquimia-black">
                        Cards de la sección
                    </h2>

                    <p className="mt-1 text-sm font-semibold text-alquimia-black">
                        Estás editando el contenido en {getLanguageLabel(language)}.
                    </p>
                </div>

                <div className="space-y-5 bg-alquimia-cream/25 p-5">
                    {sortedCards.length === 0 ? (
                        <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-10 text-center">
                            <p className="text-sm font-bold text-alquimia-black">
                                No hay cards registradas
                            </p>

                            <p className="mt-1 text-sm font-semibold text-alquimia-black">
                                Agrega una card para comenzar a llenar el contenido.
                            </p>
                        </div>
                    ) : null}

                    {sortedCards.map((card, index) => {
                        const currentValues = getCurrentCardValues(card)
                        const currentImage = getFirstImage(card)
                        const currentLink = getFirstLink(card)
                        const mediaDraft =
                            mediaDraftsByCardId[card.id] ?? createEmptyMediaValues()
                        const linkDraft =
                            linkDraftsByCardId[card.id] ?? createEmptyLinkValues()
                        const mediaPreviewUrl = mediaDraft.previewUrl || currentImage?.url

                        return (
                            <article
                                key={card.id}
                                className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
                            >
                                <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                    <div>
                                        <h3 className="text-base font-bold text-alquimia-black">
                                            {index + 1}. Card
                                        </h3>

                                        <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                            Orden actual: {card.order}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        {language === "es" ? (
                                            <label className="relative">
                                                <select
                                                    value={
                                                        card.isVisible
                                                            ? "visible"
                                                            : "hidden"
                                                    }
                                                    onChange={(event) =>
                                                        updateCardVisibility(
                                                            card.id,
                                                            event.target.value ===
                                                            "visible",
                                                        )
                                                    }
                                                    className="h-9 appearance-none rounded-md border border-alquimia-border bg-alquimia-white px-3 pr-8 text-[13px] font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                                                >
                                                    <option value="visible">
                                                        Visible
                                                    </option>
                                                    <option value="hidden">
                                                        Oculto
                                                    </option>
                                                </select>

                                                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                                            </label>
                                        ) : null}

                                        <button
                                            type="button"
                                            onClick={() => handleSaveCard(card)}
                                            disabled={isSubmitting}
                                            className="inline-flex h-9 items-center justify-center rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            Guardar texto
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setCardToDelete(card)}
                                            disabled={isSubmitting}
                                            className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-[13px] font-bold text-alquimia-danger transition hover:bg-alquimia-danger/15 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Trash2 size={14} />
                                            Quitar
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5">
                                        <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-alquimia-muted">
                                            1. Texto
                                        </p>

                                        <div className="grid gap-4 lg:grid-cols-2">
                                            <label className="block">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Título
                                                </span>

                                                <input
                                                    value={currentValues.title}
                                                    onChange={(event) =>
                                                        updateCardField(
                                                            card.id,
                                                            "title",
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                                                    placeholder={
                                                        language === "es"
                                                            ? "Título en español"
                                                            : "Title in English"
                                                    }
                                                />
                                            </label>

                                            <label className="block">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Subtítulo
                                                </span>

                                                <input
                                                    value={currentValues.subtitle}
                                                    onChange={(event) =>
                                                        updateCardField(
                                                            card.id,
                                                            "subtitle",
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                                                    placeholder={
                                                        language === "es"
                                                            ? "Subtítulo en español"
                                                            : "Subtitle in English"
                                                    }
                                                />
                                            </label>

                                            <label className="block lg:col-span-2">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Contenido
                                                </span>

                                                <textarea
                                                    value={currentValues.content}
                                                    onChange={(event) =>
                                                        updateCardField(
                                                            card.id,
                                                            "content",
                                                            event.target.value,
                                                        )
                                                    }
                                                    rows={4}
                                                    className="w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                                                    placeholder={
                                                        language === "es"
                                                            ? "Contenido en español"
                                                            : "Content in English"
                                                    }
                                                />
                                            </label>
                                        </div>
                                    </section>

                                    {language === "es" ? (
                                        <>
                                            <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5">
                                                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                                    <div>
                                                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-alquimia-muted">
                                                            2. Imagen / video
                                                        </p>

                                                        <p className="mt-1 text-sm font-semibold text-alquimia-black">
                                                            Sube o actualiza el media principal de esta card.
                                                        </p>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleSaveMedia(card)
                                                            }
                                                            disabled={isSubmitting}
                                                            className="inline-flex h-9 items-center justify-center rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                                                        >
                                                            Guardar media
                                                        </button>

                                                        {currentImage ? (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDeleteMedia(card)
                                                                }
                                                                disabled={isSubmitting}
                                                                className="inline-flex h-9 items-center justify-center rounded-md border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-[13px] font-bold text-alquimia-danger transition hover:bg-alquimia-danger/15 disabled:cursor-not-allowed disabled:opacity-60"
                                                            >
                                                                Eliminar media
                                                            </button>
                                                        ) : null}
                                                    </div>
                                                </div>

                                                <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
                                                    <label className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-alquimia-border bg-alquimia-cream/25 px-5 py-6 text-center transition hover:bg-alquimia-cream/50">
                                                        <input
                                                            type="file"
                                                            accept="image/*,video/*"
                                                            className="hidden"
                                                            onChange={(event) => {
                                                                const file =
                                                                    event.target.files?.[0] ??
                                                                    null

                                                                updateMediaDraft(
                                                                    card.id,
                                                                    "file",
                                                                    file,
                                                                )

                                                                if (file) {
                                                                    updateMediaDraft(
                                                                        card.id,
                                                                        "previewUrl",
                                                                        URL.createObjectURL(
                                                                            file,
                                                                        ),
                                                                    )
                                                                }
                                                            }}
                                                        />

                                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-alquimia-black text-alquimia-white">
                                                            <Upload className="h-5 w-5" />
                                                        </div>

                                                        <p className="mt-3 text-sm font-bold text-alquimia-black">
                                                            Arrastra o selecciona una imagen/video
                                                        </p>

                                                        <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                                            Se asignará directamente a esta card.
                                                        </p>
                                                    </label>

                                                    <div className="space-y-4">
                                                        <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-cream/25">
                                                            {mediaPreviewUrl ? (
                                                                isVideoMedia(
                                                                    currentImage,
                                                                    mediaPreviewUrl,
                                                                ) ? (
                                                                    <video
                                                                        src={mediaPreviewUrl}
                                                                        controls
                                                                        className="h-56 w-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <img
                                                                        src={mediaPreviewUrl}
                                                                        alt={
                                                                            mediaDraft.altText ||
                                                                            "Preview"
                                                                        }
                                                                        className="h-56 w-full object-cover"
                                                                    />
                                                                )
                                                            ) : (
                                                                <div className="flex h-56 flex-col items-center justify-center text-alquimia-black">
                                                                    <ImageIcon className="h-8 w-8" />
                                                                    <p className="mt-2 text-sm font-bold">
                                                                        Sin media asignado
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="grid gap-4 md:grid-cols-2">
                                                            <label className="block">
                                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                                    Alt text
                                                                </span>

                                                                <input
                                                                    value={
                                                                        mediaDraft.altText
                                                                    }
                                                                    onChange={(event) =>
                                                                        updateMediaDraft(
                                                                            card.id,
                                                                            "altText",
                                                                            event.target.value,
                                                                        )
                                                                    }
                                                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                                                    placeholder="Texto alternativo"
                                                                />
                                                            </label>

                                                            <label className="block">
                                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                                    Caption
                                                                </span>

                                                                <input
                                                                    value={
                                                                        mediaDraft.caption
                                                                    }
                                                                    onChange={(event) =>
                                                                        updateMediaDraft(
                                                                            card.id,
                                                                            "caption",
                                                                            event.target.value,
                                                                        )
                                                                    }
                                                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                                                    placeholder="Descripción corta"
                                                                />
                                                            </label>

                                                            <label className="block md:col-span-2">
                                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                                    Rol de media
                                                                </span>

                                                                <span className="relative block">
                                                                    <select
                                                                        value={
                                                                            mediaDraft.imageRoleId
                                                                        }
                                                                        onChange={(event) =>
                                                                            updateMediaDraft(
                                                                                card.id,
                                                                                "imageRoleId",
                                                                                event.target.value,
                                                                            )
                                                                        }
                                                                        className="h-11 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                                                    >
                                                                        {roleMediaTypes.length ===
                                                                            0 ? (
                                                                            <option value="">
                                                                                Sin roles configurados
                                                                            </option>
                                                                        ) : null}

                                                                        {roleMediaTypes.map(
                                                                            (role) => (
                                                                                <option
                                                                                    key={
                                                                                        role.id
                                                                                    }
                                                                                    value={
                                                                                        role.id
                                                                                    }
                                                                                >
                                                                                    {role.code}
                                                                                </option>
                                                                            ),
                                                                        )}
                                                                    </select>

                                                                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                                                                </span>
                                                            </label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </section>

                                            <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5">
                                                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                                    <div>
                                                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-alquimia-muted">
                                                            3. URL / video / CTA
                                                        </p>

                                                        <p className="mt-1 text-sm font-semibold text-alquimia-black">
                                                            Usa este bloque para enlaces, videos externos o botones.
                                                        </p>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleSaveLink(card)
                                                            }
                                                            disabled={isSubmitting}
                                                            className="inline-flex h-9 items-center justify-center rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                                                        >
                                                            Guardar URL
                                                        </button>

                                                        {currentLink ? (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDeleteLink(card)
                                                                }
                                                                disabled={isSubmitting}
                                                                className="inline-flex h-9 items-center justify-center rounded-md border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-[13px] font-bold text-alquimia-danger transition hover:bg-alquimia-danger/15 disabled:cursor-not-allowed disabled:opacity-60"
                                                            >
                                                                Eliminar URL
                                                            </button>
                                                        ) : null}
                                                    </div>
                                                </div>

                                                <div className="grid gap-4 lg:grid-cols-2">
                                                    <label className="block">
                                                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                            Label
                                                        </span>

                                                        <input
                                                            value={linkDraft.label}
                                                            onChange={(event) =>
                                                                updateLinkDraft(
                                                                    card.id,
                                                                    "label",
                                                                    event.target.value,
                                                                )
                                                            }
                                                            className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                                            placeholder="Ver más"
                                                        />
                                                    </label>

                                                    <label className="block">
                                                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                            URL / Video URL
                                                        </span>

                                                        <div className="relative">
                                                            <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                                                            <input
                                                                value={linkDraft.url}
                                                                onChange={(event) =>
                                                                    updateLinkDraft(
                                                                        card.id,
                                                                        "url",
                                                                        event.target.value,
                                                                    )
                                                                }
                                                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                                                placeholder="https://..."
                                                            />
                                                        </div>
                                                    </label>

                                                    <label className="block">
                                                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                            Tipo de link
                                                        </span>

                                                        <span className="relative block">
                                                            <select
                                                                value={
                                                                    linkDraft.linkTypeId
                                                                }
                                                                onChange={(event) =>
                                                                    updateLinkDraft(
                                                                        card.id,
                                                                        "linkTypeId",
                                                                        event.target.value,
                                                                    )
                                                                }
                                                                className="h-11 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                                            >
                                                                <option value="">
                                                                    Sin tipo
                                                                </option>

                                                                {linkTypes.map(
                                                                    (type) => (
                                                                        <option
                                                                            key={type.id}
                                                                            value={type.id}
                                                                        >
                                                                            {type.code}
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>

                                                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                                                        </span>
                                                    </label>

                                                    <label className="block">
                                                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                            Target
                                                        </span>

                                                        <span className="relative block">
                                                            <select
                                                                value={
                                                                    linkDraft.linkTargetId
                                                                }
                                                                onChange={(event) =>
                                                                    updateLinkDraft(
                                                                        card.id,
                                                                        "linkTargetId",
                                                                        event.target.value,
                                                                    )
                                                                }
                                                                className="h-11 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                                            >
                                                                <option value="">
                                                                    Sin target
                                                                </option>

                                                                {linkTargetTypes.map(
                                                                    (target) => (
                                                                        <option
                                                                            key={
                                                                                target.id
                                                                            }
                                                                            value={
                                                                                target.id
                                                                            }
                                                                        >
                                                                            {target.code}
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>

                                                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                                                        </span>
                                                    </label>
                                                </div>
                                            </section>
                                        </>
                                    ) : null}
                                </div>
                            </article>
                        )
                    })}
                </div>
            </div>

            <DeleteConfirmationModal
                isOpen={Boolean(cardToDelete)}
                title="Quitar card"
                description={`Esta acción quitará la card "${cardToDelete?.title || "sin título"}" de esta sección.`}
                confirmLabel="Quitar card"
                cancelLabel="Cancelar"
                onConfirm={handleConfirmDeleteCard}
                onCancel={() => setCardToDelete(null)}
            />
        </section>
    )
}