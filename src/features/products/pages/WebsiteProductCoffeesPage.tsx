import { useEffect, useMemo, useState } from "react"
import { CoffeeDetailView } from "../components/coffees/CoffeeDetailView"
import { CoffeesListView } from "../components/coffees/CoffeesListView"
import {
    createCoffeeSlug,
    createEmptyCoffeePayload,
    createMockCoffee,
    deleteMockCoffee,
    getMockCoffees,
    mapCoffeeToPayload,
    updateMockCoffee,
} from "../services/coffeesMockService"
import type {
    CoffeeImage,
    CoffeeLanguage,
    CoffeePayload,
    CoffeeRecord,
    CoffeeStatus,
} from "../types/coffee.types"

type CoffeesViewMode = "list" | "detail"

function createImageFromFile(file: File): CoffeeImage {
    return {
        name: file.name,
        dimensions: "Pendiente de procesar",
        size: `${Math.max(1, Math.round(file.size / 1024))} kB`,
    }
}

export function WebsiteProductCoffeesPage() {
    const [coffees, setCoffees] = useState<CoffeeRecord[]>([])
    const [query, setQuery] = useState("")
    const [language, setLanguage] = useState<CoffeeLanguage>("es")
    const [viewMode, setViewMode] = useState<CoffeesViewMode>("list")
    const [selectedCoffeeId, setSelectedCoffeeId] = useState<string | null>(null)
    const [draft, setDraft] = useState<CoffeePayload>(() => createEmptyCoffeePayload())
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [formError, setFormError] = useState("")

    async function loadCoffees() {
        setIsLoading(true)

        try {
            const response = await getMockCoffees()
            setCoffees(response)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadCoffees()
    }, [])

    const filteredCoffees = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return coffees
        }

        return coffees.filter((coffee) => {
            return (
                coffee.name.es.toLowerCase().includes(cleanQuery) ||
                coffee.name.en.toLowerCase().includes(cleanQuery) ||
                coffee.producer.toLowerCase().includes(cleanQuery) ||
                coffee.status.toLowerCase().includes(cleanQuery)
            )
        })
    }, [coffees, query])

    function handleCreate() {
        setDraft(createEmptyCoffeePayload())
        setSelectedCoffeeId(null)
        setIsCreating(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleSelect(coffee: CoffeeRecord) {
        setDraft(mapCoffeeToPayload(coffee))
        setSelectedCoffeeId(coffee.id)
        setIsCreating(false)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleBack() {
        setViewMode("list")
        setSelectedCoffeeId(null)
        setIsCreating(false)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setDraft(createEmptyCoffeePayload())
    }

    function handleDraftChange(
        field: keyof CoffeePayload,
        value: CoffeePayload[keyof CoffeePayload],
    ) {
        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleLocalizedChange(field: "name" | "slug" | "notes", value: string) {
        setFormError("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: {
                ...currentDraft[field],
                [language]: field === "slug" ? createCoffeeSlug(value) : value,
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
                    ? createCoffeeSlug(value)
                    : currentDraft.slug[language],
            },
        }))
    }

    function handleLanguageSelect(selectedLanguage: CoffeeLanguage) {
        setLanguage(selectedLanguage)
        setIsLanguageOpen(false)
    }

    function handleImageChange(file: File | null) {
        if (!file) {
            return
        }

        setDraft((currentDraft) => ({
            ...currentDraft,
            image: createImageFromFile(file),
        }))
    }

    function handleSensoryImageChange(file: File | null) {
        if (!file) {
            return
        }

        setDraft((currentDraft) => ({
            ...currentDraft,
            sensoryProfileImage: createImageFromFile(file),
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

        if (!draft.price.trim()) {
            setFormError("El precio es obligatorio.")
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")

        try {
            const payload: CoffeePayload = {
                ...draft,
                slug: {
                    es: draft.slug.es || createCoffeeSlug(draft.name.es),
                    en: draft.slug.en || createCoffeeSlug(draft.name.en),
                },
            }

            if (isCreating) {
                const createdCoffee = await createMockCoffee(payload)
                await loadCoffees()
                setSelectedCoffeeId(createdCoffee.id)
                setDraft(mapCoffeeToPayload(createdCoffee))
                setIsCreating(false)
                setViewMode("detail")
                return
            }

            if (selectedCoffeeId) {
                const updatedCoffee = await updateMockCoffee(selectedCoffeeId, payload)
                await loadCoffees()
                setDraft(mapCoffeeToPayload(updatedCoffee))
            }
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete() {
        if (!selectedCoffeeId) {
            return
        }

        const shouldDelete = window.confirm("¿Seguro que deseas eliminar este café?")

        if (!shouldDelete) {
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)

        try {
            await deleteMockCoffee(selectedCoffeeId)
            await loadCoffees()
            handleBack()
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSetStatus(status: CoffeeStatus) {
        const nextDraft = {
            ...draft,
            status,
        }

        setDraft(nextDraft)
        setIsActionsOpen(false)

        if (isCreating || !selectedCoffeeId) {
            return
        }

        setIsSaving(true)

        try {
            const updatedCoffee = await updateMockCoffee(selectedCoffeeId, nextDraft)
            await loadCoffees()
            setDraft(mapCoffeeToPayload(updatedCoffee))
        } finally {
            setIsSaving(false)
        }
    }

    if (viewMode === "detail") {
        return (
            <CoffeeDetailView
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
                onSensoryImageChange={handleSensoryImageChange}
            />
        )
    }

    return (
        <CoffeesListView
            coffees={filteredCoffees}
            totalCount={coffees.length}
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