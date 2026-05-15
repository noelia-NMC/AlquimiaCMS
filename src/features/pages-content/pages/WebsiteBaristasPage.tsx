import { useEffect, useMemo, useState } from "react"
import { BaristaDetailView } from "../components/baristas/BaristaDetailView"
import { BaristasListView } from "../components/baristas/BaristasListView"
import {
    createBaristaSlug,
    createEmptyBaristaPayload,
    createMockBarista,
    deleteMockBarista,
    getMockBaristas,
    mapBaristaToPayload,
    updateMockBarista,
} from "../services/baristasMockService"
import type { BaristaPayload, BaristaRecord, BaristaStatus } from "../types/barista.types"

type BaristasViewMode = "list" | "detail"

export function WebsiteBaristasPage() {
    const [baristas, setBaristas] = useState<BaristaRecord[]>([])
    const [query, setQuery] = useState("")
    const [viewMode, setViewMode] = useState<BaristasViewMode>("list")
    const [selectedBaristaId, setSelectedBaristaId] = useState<string | null>(null)
    const [draft, setDraft] = useState<BaristaPayload>(() => createEmptyBaristaPayload())
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [formError, setFormError] = useState("")

    async function loadBaristas() {
        setIsLoading(true)

        try {
            const response = await getMockBaristas()
            setBaristas(response)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadBaristas()
    }, [])

    const filteredBaristas = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return baristas
        }

        return baristas.filter((barista) => {
            return (
                barista.name.toLowerCase().includes(cleanQuery) ||
                barista.recognition.toLowerCase().includes(cleanQuery) ||
                barista.status.toLowerCase().includes(cleanQuery)
            )
        })
    }, [baristas, query])

    function handleCreate() {
        setDraft(createEmptyBaristaPayload())
        setSelectedBaristaId(null)
        setIsCreating(true)
        setIsActionsOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleSelect(barista: BaristaRecord) {
        setDraft(mapBaristaToPayload(barista))
        setSelectedBaristaId(barista.id)
        setIsCreating(false)
        setIsActionsOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleBack() {
        setViewMode("list")
        setSelectedBaristaId(null)
        setIsCreating(false)
        setIsActionsOpen(false)
        setFormError("")
        setDraft(createEmptyBaristaPayload())
    }

    function handleDraftChange(
        field: keyof BaristaPayload,
        value: BaristaPayload[keyof BaristaPayload],
    ) {
        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleNameChange(value: string) {
        setFormError("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            name: value,
            slug: isCreating ? createBaristaSlug(value) : currentDraft.slug,
        }))
    }

    function handleSlugChange(value: string) {
        setDraft((currentDraft) => ({
            ...currentDraft,
            slug: createBaristaSlug(value),
        }))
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
        if (!draft.name.trim()) {
            setFormError("El nombre del barista es obligatorio.")
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setFormError("")

        try {
            const payload: BaristaPayload = {
                ...draft,
                slug: draft.slug || createBaristaSlug(draft.name),
            }

            if (isCreating) {
                const createdBarista = await createMockBarista(payload)
                await loadBaristas()
                setSelectedBaristaId(createdBarista.id)
                setDraft(mapBaristaToPayload(createdBarista))
                setIsCreating(false)
                setViewMode("detail")
                return
            }

            if (selectedBaristaId) {
                const updatedBarista = await updateMockBarista(selectedBaristaId, payload)
                await loadBaristas()
                setDraft(mapBaristaToPayload(updatedBarista))
            }
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete() {
        if (!selectedBaristaId) {
            return
        }

        const shouldDelete = window.confirm("¿Seguro que deseas eliminar este barista?")

        if (!shouldDelete) {
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)

        try {
            await deleteMockBarista(selectedBaristaId)
            await loadBaristas()
            handleBack()
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSetStatus(status: BaristaStatus) {
        const nextDraft = {
            ...draft,
            status,
        }

        setDraft(nextDraft)
        setIsActionsOpen(false)

        if (isCreating) {
            return
        }

        if (!selectedBaristaId) {
            return
        }

        setIsSaving(true)

        try {
            const updatedBarista = await updateMockBarista(selectedBaristaId, nextDraft)
            await loadBaristas()
            setDraft(mapBaristaToPayload(updatedBarista))
        } finally {
            setIsSaving(false)
        }
    }

    if (viewMode === "detail") {
        return (
            <BaristaDetailView
                draft={draft}
                isCreating={isCreating}
                isSaving={isSaving}
                isActionsOpen={isActionsOpen}
                error={formError}
                onBack={handleBack}
                onDraftChange={handleDraftChange}
                onNameChange={handleNameChange}
                onSlugChange={handleSlugChange}
                onSave={() => void handleSave()}
                onDelete={() => void handleDelete()}
                onSetStatus={(status) => void handleSetStatus(status)}
                onToggleActions={() => setIsActionsOpen((currentValue) => !currentValue)}
                onImageChange={handleImageChange}
            />
        )
    }

    return (
        <BaristasListView
            baristas={filteredBaristas}
            totalCount={baristas.length}
            query={query}
            isLoading={isLoading}
            onQueryChange={setQuery}
            onSelect={handleSelect}
            onCreate={handleCreate}
        />
    )
}