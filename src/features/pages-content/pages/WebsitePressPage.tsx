import { useEffect, useMemo, useState } from "react"
import { PressDetailView } from "../components/press/PressDetailView"
import { PressListView } from "../components/press/PressListView"
import {
    createEmptyPressPayload,
    createMockPressArticle,
    createPressSlug,
    deleteMockPressArticle,
    getMockPressArticles,
    mapPressToPayload,
    updateMockPressArticle,
} from "../services/pressMockService"
import type {
    PressLanguage,
    PressPayload,
    PressRecord,
    PressStatus,
} from "../types/press.types"

type PressViewMode = "list" | "detail"

export function WebsitePressPage() {
    const [articles, setArticles] = useState<PressRecord[]>([])
    const [query, setQuery] = useState("")
    const [language, setLanguage] = useState<PressLanguage>("es")
    const [viewMode, setViewMode] = useState<PressViewMode>("list")
    const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null)
    const [draft, setDraft] = useState<PressPayload>(() => createEmptyPressPayload())
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [formError, setFormError] = useState("")

    async function loadArticles() {
        setIsLoading(true)

        try {
            const response = await getMockPressArticles()
            setArticles(response)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadArticles()
    }, [])

    const filteredArticles = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return articles
        }

        return articles.filter((article) => {
            return (
                article.name.es.toLowerCase().includes(cleanQuery) ||
                article.name.en.toLowerCase().includes(cleanQuery) ||
                article.slug.es.toLowerCase().includes(cleanQuery) ||
                article.slug.en.toLowerCase().includes(cleanQuery) ||
                article.newsLink.toLowerCase().includes(cleanQuery) ||
                article.status.toLowerCase().includes(cleanQuery)
            )
        })
    }, [articles, query])

    function handleCreate() {
        setDraft(createEmptyPressPayload())
        setSelectedArticleId(null)
        setIsCreating(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleSelect(article: PressRecord) {
        setDraft(mapPressToPayload(article))
        setSelectedArticleId(article.id)
        setIsCreating(false)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleBack() {
        setViewMode("list")
        setSelectedArticleId(null)
        setIsCreating(false)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setDraft(createEmptyPressPayload())
    }

    function handleDraftChange(
        field: keyof PressPayload,
        value: PressPayload[keyof PressPayload],
    ) {
        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleLocalizedChange(field: "name" | "slug", value: string) {
        setFormError("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: {
                ...currentDraft[field],
                [language]: field === "slug" ? createPressSlug(value) : value,
            },
        }))
    }

    function handleNameChange(value: string) {
        setFormError("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            name: {
                ...currentDraft.name,
                [language]: value,
            },
            slug: {
                ...currentDraft.slug,
                [language]: isCreating
                    ? createPressSlug(value)
                    : currentDraft.slug[language],
            },
        }))
    }

    function handleLanguageSelect(selectedLanguage: PressLanguage) {
        setLanguage(selectedLanguage)
        setIsLanguageOpen(false)
    }

    function handleImageChange(file: File | null) {
        if (!file) {
            return
        }

        setDraft((currentDraft) => ({
            ...currentDraft,
            image: {
                name: file.name,
                dimensions: "Pendiente de procesar",
                size: `${Math.max(1, Math.round(file.size / 1024))} kB`,
            },
        }))
    }

    async function handleSave() {
        if (!draft.name.es.trim()) {
            setFormError("El nombre en español es obligatorio.")
            setLanguage("es")
            return
        }

        if (!draft.slug.es.trim()) {
            setFormError("El slug en español es obligatorio.")
            setLanguage("es")
            return
        }

        if (!draft.newsLink.trim()) {
            setFormError("El link de noticia es obligatorio.")
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")

        try {
            const payload: PressPayload = {
                ...draft,
                slug: {
                    es: draft.slug.es || createPressSlug(draft.name.es),
                    en: draft.slug.en || createPressSlug(draft.name.en),
                },
            }

            if (isCreating) {
                const createdArticle = await createMockPressArticle(payload)
                await loadArticles()
                setSelectedArticleId(createdArticle.id)
                setDraft(mapPressToPayload(createdArticle))
                setIsCreating(false)
                setViewMode("detail")
                return
            }

            if (selectedArticleId) {
                const updatedArticle = await updateMockPressArticle(selectedArticleId, payload)
                await loadArticles()
                setDraft(mapPressToPayload(updatedArticle))
            }
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete() {
        if (!selectedArticleId) {
            return
        }

        const shouldDelete = window.confirm("¿Seguro que deseas eliminar esta nota de prensa?")

        if (!shouldDelete) {
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)

        try {
            await deleteMockPressArticle(selectedArticleId)
            await loadArticles()
            handleBack()
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSetStatus(status: PressStatus) {
        const nextDraft = {
            ...draft,
            status,
        }

        setDraft(nextDraft)
        setIsActionsOpen(false)

        if (isCreating) {
            return
        }

        if (!selectedArticleId) {
            return
        }

        setIsSaving(true)

        try {
            const updatedArticle = await updateMockPressArticle(selectedArticleId, nextDraft)
            await loadArticles()
            setDraft(mapPressToPayload(updatedArticle))
        } finally {
            setIsSaving(false)
        }
    }

    if (viewMode === "detail") {
        return (
            <PressDetailView
                draft={draft}
                language={language}
                isCreating={isCreating}
                isSaving={isSaving}
                isActionsOpen={isActionsOpen}
                isLanguageOpen={isLanguageOpen}
                error={formError}
                onBack={handleBack}
                onDraftChange={handleDraftChange}
                onLocalizedChange={handleLocalizedChange}
                onNameChange={handleNameChange}
                onSave={() => void handleSave()}
                onDelete={() => void handleDelete()}
                onSetStatus={(status) => void handleSetStatus(status)}
                onToggleActions={() => {
                    setIsActionsOpen((currentValue) => !currentValue)
                    setIsLanguageOpen(false)
                }}
                onLanguageToggle={() => {
                    setIsLanguageOpen((currentValue) => !currentValue)
                    setIsActionsOpen(false)
                }}
                onLanguageSelect={handleLanguageSelect}
                onImageChange={handleImageChange}
            />
        )
    }

    return (
        <PressListView
            articles={filteredArticles}
            totalCount={articles.length}
            query={query}
            language={language}
            isLoading={isLoading}
            isLanguageOpen={isLanguageOpen}
            onQueryChange={setQuery}
            onLanguageToggle={() => setIsLanguageOpen((currentValue) => !currentValue)}
            onLanguageSelect={handleLanguageSelect}
            onSelect={handleSelect}
            onCreate={handleCreate}
        />
    )
}