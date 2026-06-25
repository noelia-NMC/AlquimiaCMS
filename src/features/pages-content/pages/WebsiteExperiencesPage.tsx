import { useEffect, useMemo, useState } from "react"
import { ExperienceDetailView } from "../components/experiences/ExperienceDetailView"
import { ExperiencesListView } from "../components/experiences/ExperiencesListView"
import {
    createEmptyExperiencePayload,
    createExperienceSlug,
    createMockExperience,
    deleteMockExperience,
    getMockExperiences,
    mapExperienceToPayload,
    updateMockExperience,
} from "../services/experiencesMockService"
import type {
    ExperiencePayload,
    ExperienceRecord,
    ExperienceStatus,
} from "../types/experience.types"

type ExperiencesViewMode = "list" | "detail"

export function WebsiteExperiencesPage() {
    const [experiences, setExperiences] = useState<ExperienceRecord[]>([])
    const [query, setQuery] = useState("")
    const [viewMode, setViewMode] = useState<ExperiencesViewMode>("list")
    const [selectedExperienceId, setSelectedExperienceId] = useState<string | null>(null)
    const [draft, setDraft] = useState<ExperiencePayload>(() => createEmptyExperiencePayload())
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [formError, setFormError] = useState("")

    async function loadExperiences() {
        setIsLoading(true)

        try {
            const response = await getMockExperiences()
            setExperiences(response)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadExperiences()
    }, [])

    const filteredExperiences = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return experiences
        }

        return experiences.filter((experience) => {
            return (
                experience.name.toLowerCase().includes(cleanQuery) ||
                experience.description.toLowerCase().includes(cleanQuery) ||
                experience.status.toLowerCase().includes(cleanQuery)
            )
        })
    }, [experiences, query])

    function handleCreate() {
        setDraft(createEmptyExperiencePayload())
        setSelectedExperienceId(null)
        setIsCreating(true)
        setIsActionsOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleSelect(experience: ExperienceRecord) {
        setDraft(mapExperienceToPayload(experience))
        setSelectedExperienceId(experience.id)
        setIsCreating(false)
        setIsActionsOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleBack() {
        setViewMode("list")
        setSelectedExperienceId(null)
        setIsCreating(false)
        setIsActionsOpen(false)
        setFormError("")
        setDraft(createEmptyExperiencePayload())
    }

    function handleDraftChange(
        field: keyof ExperiencePayload,
        value: ExperiencePayload[keyof ExperiencePayload],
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
            slug: isCreating ? createExperienceSlug(value) : currentDraft.slug,
        }))
    }

    function handleSlugChange(value: string) {
        setDraft((currentDraft) => ({
            ...currentDraft,
            slug: createExperienceSlug(value),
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
            setFormError("El nombre de la experiencia es obligatorio.")
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setFormError("")

        try {
            const payload: ExperiencePayload = {
                ...draft,
                slug: draft.slug || createExperienceSlug(draft.name),
            }

            if (isCreating) {
                const createdExperience = await createMockExperience(payload)
                await loadExperiences()
                setSelectedExperienceId(createdExperience.id)
                setDraft(mapExperienceToPayload(createdExperience))
                setIsCreating(false)
                setViewMode("detail")
                return
            }

            if (selectedExperienceId) {
                const updatedExperience = await updateMockExperience(selectedExperienceId, payload)
                await loadExperiences()
                setDraft(mapExperienceToPayload(updatedExperience))
            }
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete() {
        if (!selectedExperienceId) {
            return
        }

        const shouldDelete = window.confirm("¿Seguro que deseas eliminar esta experiencia?")

        if (!shouldDelete) {
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)

        try {
            await deleteMockExperience(selectedExperienceId)
            await loadExperiences()
            handleBack()
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSetStatus(status: ExperienceStatus) {
        const nextDraft = {
            ...draft,
            status,
        }

        setDraft(nextDraft)
        setIsActionsOpen(false)

        if (isCreating) {
            return
        }

        if (!selectedExperienceId) {
            return
        }

        setIsSaving(true)

        try {
            const updatedExperience = await updateMockExperience(selectedExperienceId, nextDraft)
            await loadExperiences()
            setDraft(mapExperienceToPayload(updatedExperience))
        } finally {
            setIsSaving(false)
        }
    }

    if (viewMode === "detail") {
        return (
            <ExperienceDetailView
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
        <ExperiencesListView
            experiences={filteredExperiences}
            totalCount={experiences.length}
            query={query}
            isLoading={isLoading}
            onQueryChange={setQuery}
            onSelect={handleSelect}
            onCreate={handleCreate}
        />
    )
}