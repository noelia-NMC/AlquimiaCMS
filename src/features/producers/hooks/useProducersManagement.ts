import { useEffect, useMemo, useState } from "react"
import {
    createProducer,
    deleteProducer,
    getProducerById,
    getProducers,
    mapProducerToPayload,
    publishProducer,
    removeProducerMedia,
    unpublishProducer,
    updateProducer,
} from "../services/producersService"
import type {
    ProducerLanguage,
    ProducerPayload,
    ProducerRecord,
    ProducerStatus,
} from "../types/producer.types"
import {
    createEmptyProducerPayload,
    createImageFromFile,
    createProducerSlug,
    normalizeProducerPayload,
    syncProducerLanguageFields,
} from "../utils/producerHelpers"
import { validateProducerPayload } from "../utils/producerValidation"

type ProducersViewMode = "list" | "detail"
type ProducerNoticeType = "success" | "error"

export interface ProducerNotice {
    type: ProducerNoticeType
    message: string
}

function getErrorMessage(error: unknown) {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = error.response as {
            data?: {
                message?: string
            }
            status?: number
        }

        if (response.data?.message) {
            return response.data.message
        }

        if (response.status === 401) {
            return "Tu sesión venció o no estás autenticada."
        }

        if (response.status === 403) {
            return "No tienes permisos para administrar productores."
        }

        if (response.status === 409) {
            return "No se puede eliminar este productor porque tiene productos asociados o información relacionada."
        }
    }

    if (error instanceof Error) {
        return error.message
    }

    return "Ocurrió un error inesperado."
}

export function useProducersManagement() {
    const [producers, setProducers] = useState<ProducerRecord[]>([])
    const [query, setQuery] = useState("")
    const [language, setLanguage] = useState<ProducerLanguage>("es")
    const [viewMode, setViewMode] = useState<ProducersViewMode>("list")
    const [selectedProducerId, setSelectedProducerId] = useState<string | null>(null)
    const [draft, setDraft] = useState<ProducerPayload>(() => createEmptyProducerPayload())
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [formError, setFormError] = useState("")
    const [notice, setNotice] = useState<ProducerNotice | null>(null)
    const [mediaIdsToRemove, setMediaIdsToRemove] = useState<string[]>([])

    function showNotice(type: ProducerNoticeType, message: string) {
        setNotice({ type, message })
        setFormError(type === "error" ? message : "")
    }

    async function loadProducers() {
        setIsLoading(true)

        try {
            const response = await getProducers()
            setProducers(response)
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadProducers()
    }, [])

    const filteredProducers = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return producers
        }

        return producers.filter((producer) => {
            return (
                producer.name.es.toLowerCase().includes(cleanQuery) ||
                producer.name.en.toLowerCase().includes(cleanQuery) ||
                producer.slug.es.toLowerCase().includes(cleanQuery) ||
                producer.slug.en.toLowerCase().includes(cleanQuery) ||
                producer.farmName.es.toLowerCase().includes(cleanQuery) ||
                producer.region.es.toLowerCase().includes(cleanQuery) ||
                producer.city.es.toLowerCase().includes(cleanQuery) ||
                producer.status.toLowerCase().includes(cleanQuery)
            )
        })
    }, [producers, query])

    function closeMenus() {
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
    }

    function resetWorkspace() {
        setSelectedProducerId(null)
        setIsCreating(false)
        setFormError("")
        setMediaIdsToRemove([])
        closeMenus()
        setDraft(createEmptyProducerPayload())
    }

    function handleCreate() {
        resetWorkspace()
        setNotice(null)
        setIsCreating(true)
        setViewMode("detail")
    }

    async function handleSelect(producer: ProducerRecord) {
        setIsLoading(true)
        setFormError("")
        closeMenus()

        try {
            const detail = await getProducerById(producer.id)
            setDraft(mapProducerToPayload(detail))
            setSelectedProducerId(detail.id)
            setMediaIdsToRemove([])
            setIsCreating(false)
            setViewMode("detail")
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsLoading(false)
        }
    }

    function handleBack() {
        setViewMode("list")
        resetWorkspace()
    }

    function handleDraftChange(
        field: keyof ProducerPayload,
        value: ProducerPayload[keyof ProducerPayload],
    ) {
        setFormError("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleLocalizedChange(
        field:
            | "name"
            | "slug"
            | "shortDescription"
            | "description"
            | "story"
            | "farmName"
            | "region"
            | "department"
            | "city"
            | "country",
        value: string,
    ) {
        setFormError("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: {
                ...currentDraft[field],
                [language]: field === "slug" ? createProducerSlug(value) : value,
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
                [language]: createProducerSlug(value),
            },
        }))
    }

    function handleLanguageSelect(selectedLanguage: ProducerLanguage) {
        setDraft((currentDraft) =>
            syncProducerLanguageFields(currentDraft, selectedLanguage),
        )
        setLanguage(selectedLanguage)
        closeMenus()
    }

    function handleMainImageChange(file: File | null) {
        setDraft((currentDraft) => {
            if (currentDraft.mainImage?.id) {
                setMediaIdsToRemove((currentValue) => [
                    ...new Set([...currentValue, currentDraft.mainImage?.id as string]),
                ])
            }

            return {
                ...currentDraft,
                mainImage: file ? createImageFromFile(file) : null,
            }
        })
    }

    function handleBannerImageChange(file: File | null) {
        setDraft((currentDraft) => {
            if (currentDraft.bannerImage?.id) {
                setMediaIdsToRemove((currentValue) => [
                    ...new Set([...currentValue, currentDraft.bannerImage?.id as string]),
                ])
            }

            return {
                ...currentDraft,
                bannerImage: file ? createImageFromFile(file) : null,
            }
        })
    }

    function handleStoryVideoChange(file: File | null) {
    setDraft((currentDraft) => {
        if (currentDraft.storyVideo?.id) {
            setMediaIdsToRemove((currentValue) => [
                ...new Set([...currentValue, currentDraft.storyVideo?.id as string]),
            ])
        }

        return {
            ...currentDraft,
            storyVideo: file ? createImageFromFile(file) : null,
        }
    })
}

    async function handleSave() {
        const validation = validateProducerPayload(draft)

        if (validation) {
            if (validation.language) {
                setLanguage(validation.language)
            }

            showNotice("error", validation.message)
            return
        }

        setIsSaving(true)
        setFormError("")
        closeMenus()

        try {
            const payload = normalizeProducerPayload(draft)

            if (isCreating) {
                await createProducer(payload)
                await loadProducers()
                resetWorkspace()
                setViewMode("list")
                showNotice("success", "Productor guardado correctamente.")
                return
            }

            if (selectedProducerId) {
                await Promise.all(
                    mediaIdsToRemove.map((mediaId) =>
                        removeProducerMedia(selectedProducerId, mediaId),
                    ),
                )

                await updateProducer(selectedProducerId, payload)
                await loadProducers()
                resetWorkspace()
                setViewMode("list")
                showNotice("success", "Productor modificado correctamente.")
            }
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete() {
        if (!selectedProducerId) {
            return
        }

        setIsSaving(true)
        setFormError("")
        closeMenus()

        try {
            await deleteProducer(selectedProducerId)
            await loadProducers()
            resetWorkspace()
            setViewMode("list")
            showNotice("success", "Productor eliminado correctamente.")
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteFromList(producer: ProducerRecord) {
        setIsSaving(true)
        setFormError("")
        closeMenus()

        try {
            await deleteProducer(producer.id)
            await loadProducers()
            resetWorkspace()
            setViewMode("list")
            showNotice("success", "Productor eliminado correctamente.")
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSetStatus(status: ProducerStatus) {
        closeMenus()

        if (isCreating || !selectedProducerId) {
            setDraft((currentDraft) => ({
                ...currentDraft,
                status,
            }))

            showNotice(
                "success",
                status === "published"
                    ? "Productor marcado para publicar."
                    : "Productor marcado como borrador.",
            )

            return
        }

        setIsSaving(true)
        setFormError("")

        try {
            const updatedProducer =
                status === "published"
                    ? await publishProducer(selectedProducerId)
                    : await unpublishProducer(selectedProducerId)

            await loadProducers()
            setDraft(mapProducerToPayload(updatedProducer))
            showNotice(
                "success",
                status === "published"
                    ? "Productor publicado correctamente."
                    : "Productor despublicado correctamente.",
            )
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    return {
        producers: filteredProducers,
        totalCount: producers.length,
        query,
        language,
        viewMode,
        draft,
        isCreating,
        isLoading,
        isSaving,
        isActionsOpen,
        isLanguageOpen,
        formError,
        notice,
        setQuery,
        setIsActionsOpen,
        setIsLanguageOpen,
        setNotice,
        handleCreate,
        handleSelect,
        handleBack,
        handleDraftChange,
        handleLocalizedChange,
        handleNameChange,
        handleLanguageSelect,
        handleMainImageChange,
        handleBannerImageChange,
        handleStoryVideoChange,
        handleSave,
        handleDelete,
        handleDeleteFromList,
        handleSetStatus,
    }
}