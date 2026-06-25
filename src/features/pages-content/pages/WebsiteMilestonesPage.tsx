import { useEffect, useMemo, useState } from "react"
import { MilestoneDetailView } from "../components/milestones/MilestoneDetailView"
import { MilestonesListView } from "../components/milestones/MilestonesListView"
import {
    createEmptyMilestonePayload,
    createMilestoneSlug,
    createMockMilestone,
    deleteMockMilestone,
    getMockMilestones,
    mapMilestoneToPayload,
    updateMockMilestone,
} from "../services/milestonesMockService"
import type {
    MilestonePayload,
    MilestoneRecord,
    MilestoneStatus,
} from "../types/milestone.types"

type MilestonesViewMode = "list" | "detail"

export function WebsiteMilestonesPage() {
    const [milestones, setMilestones] = useState<MilestoneRecord[]>([])
    const [query, setQuery] = useState("")
    const [viewMode, setViewMode] = useState<MilestonesViewMode>("list")
    const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(null)
    const [draft, setDraft] = useState<MilestonePayload>(() => createEmptyMilestonePayload())
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [formError, setFormError] = useState("")

    async function loadMilestones() {
        setIsLoading(true)

        try {
            const response = await getMockMilestones()
            setMilestones(response)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadMilestones()
    }, [])

    const filteredMilestones = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return milestones
        }

        return milestones.filter((milestone) => {
            return (
                milestone.name.toLowerCase().includes(cleanQuery) ||
                milestone.person.toLowerCase().includes(cleanQuery) ||
                milestone.year.toLowerCase().includes(cleanQuery) ||
                milestone.status.toLowerCase().includes(cleanQuery)
            )
        })
    }, [milestones, query])

    function handleCreate() {
        setDraft(createEmptyMilestonePayload())
        setSelectedMilestoneId(null)
        setIsCreating(true)
        setIsActionsOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleSelect(milestone: MilestoneRecord) {
        setDraft(mapMilestoneToPayload(milestone))
        setSelectedMilestoneId(milestone.id)
        setIsCreating(false)
        setIsActionsOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleBack() {
        setViewMode("list")
        setSelectedMilestoneId(null)
        setIsCreating(false)
        setIsActionsOpen(false)
        setFormError("")
        setDraft(createEmptyMilestonePayload())
    }

    function handleDraftChange(
        field: keyof MilestonePayload,
        value: MilestonePayload[keyof MilestonePayload],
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
            slug: isCreating ? createMilestoneSlug(value) : currentDraft.slug,
        }))
    }

    function handleSlugChange(value: string) {
        setDraft((currentDraft) => ({
            ...currentDraft,
            slug: createMilestoneSlug(value),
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
            setFormError("El nombre del hito es obligatorio.")
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setFormError("")

        try {
            const payload: MilestonePayload = {
                ...draft,
                slug: draft.slug || createMilestoneSlug(draft.name),
            }

            if (isCreating) {
                const createdMilestone = await createMockMilestone(payload)
                await loadMilestones()
                setSelectedMilestoneId(createdMilestone.id)
                setDraft(mapMilestoneToPayload(createdMilestone))
                setIsCreating(false)
                setViewMode("detail")
                return
            }

            if (selectedMilestoneId) {
                const updatedMilestone = await updateMockMilestone(selectedMilestoneId, payload)
                await loadMilestones()
                setDraft(mapMilestoneToPayload(updatedMilestone))
            }
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete() {
        if (!selectedMilestoneId) {
            return
        }

        const shouldDelete = window.confirm("¿Seguro que deseas eliminar este hito?")

        if (!shouldDelete) {
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)

        try {
            await deleteMockMilestone(selectedMilestoneId)
            await loadMilestones()
            handleBack()
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSetStatus(status: MilestoneStatus) {
        const nextDraft = {
            ...draft,
            status,
        }

        setDraft(nextDraft)
        setIsActionsOpen(false)

        if (isCreating) {
            return
        }

        if (!selectedMilestoneId) {
            return
        }

        setIsSaving(true)

        try {
            const updatedMilestone = await updateMockMilestone(selectedMilestoneId, nextDraft)
            await loadMilestones()
            setDraft(mapMilestoneToPayload(updatedMilestone))
        } finally {
            setIsSaving(false)
        }
    }

    if (viewMode === "detail") {
        return (
            <MilestoneDetailView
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
        <MilestonesListView
            milestones={filteredMilestones}
            totalCount={milestones.length}
            query={query}
            isLoading={isLoading}
            onQueryChange={setQuery}
            onSelect={handleSelect}
            onCreate={handleCreate}
        />
    )
}