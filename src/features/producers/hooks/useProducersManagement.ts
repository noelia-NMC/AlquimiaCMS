import { useCallback, useEffect, useState } from "react"
import {
    createProducer,
    deleteProducer,
    getProducerById,
    getProducers,
    mapProducerToPayload,
    publishProducer,
    replaceProducerMedia,
    syncProducerGalleryMedia,
    unpublishProducer,
    updateProducer,
    updateProducerSpanishTranslation,
} from "../services/producersService"
import type {
    ProducerImage,
    ProducerLanguage,
    ProducerPayload,
    ProducerRecord,
    ProducerStatus,
} from "../types/producer.types"
import {
    createEmptyProducerPayload,
    createMediaFromFile,
    createProducerSlug,
    normalizeProducerPayload,
} from "../utils/producerHelpers"
import { validateProducerPayload } from "../utils/producerValidation"

type ProducersViewMode = "list" | "detail"
type ProducerNoticeType = "success" | "error"
type ProducerMediaField =
    | "mainImage"
    | "profileImage"
    | "bannerImage"
    | "farmImage"
    | "storyVideo"

export type ProducerFilter = "published" | "draft" | "all"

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
            return "La operación no se puede completar por el estado actual del productor."
        }
    }

    if (error instanceof Error) {
        return error.message
    }

    return "Ocurrió un error inesperado."
}

function revokeLocalImage(image: ProducerImage | null) {
    if (image?.file && image.url) {
        URL.revokeObjectURL(image.url)
    }
}

function hasSpanishContent(payload: ProducerPayload) {
    return Boolean(
        payload.name.es.trim() ||
            payload.slug.es.trim() ||
            payload.shortDescription.es.trim() ||
            payload.description.es.trim() ||
            payload.story.es.trim() ||
            payload.farmName.es.trim() ||
            payload.region.es.trim() ||
            payload.department.es.trim() ||
            payload.city.es.trim() ||
            payload.country.es.trim(),
    )
}

export function useProducersManagement() {
    const [producers, setProducers] = useState<ProducerRecord[]>([])
    const [query, setQuery] = useState("")
    const [filter, setFilter] = useState<ProducerFilter>("all")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const [totalCount, setTotalCount] = useState(0)
    const [totalPages, setTotalPages] = useState(1)
    const [language, setLanguage] = useState<ProducerLanguage>("en")
    const [viewMode, setViewMode] = useState<ProducersViewMode>("list")
    const [selectedProducerId, setSelectedProducerId] = useState<string | null>(null)
    const [draft, setDraft] = useState<ProducerPayload>(() =>
        createEmptyProducerPayload(),
    )
    const [originalMainImage, setOriginalMainImage] = useState<ProducerImage | null>(null)
    const [originalProfileImage, setOriginalProfileImage] =
        useState<ProducerImage | null>(null)
    const [originalBannerImage, setOriginalBannerImage] = useState<ProducerImage | null>(null)
    const [originalFarmImage, setOriginalFarmImage] =
        useState<ProducerImage | null>(null)
    const [originalStoryVideo, setOriginalStoryVideo] =
        useState<ProducerImage | null>(null)
    const [originalGalleryImages, setOriginalGalleryImages] = useState<
        ProducerImage[]
    >([])
    const [hadSpanishTranslation, setHadSpanishTranslation] = useState(false)
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [formError, setFormError] = useState("")
    const [notice, setNotice] = useState<ProducerNotice | null>(null)

    const showNotice = useCallback((type: ProducerNoticeType, message: string) => {
        setNotice({ type, message })
        setFormError(type === "error" ? message : "")
    }, [])

    const loadProducers = useCallback(async () => {
        setIsLoading(true)

        try {
            const response = await getProducers({
                search: query,
                isPublished:
                    filter === "published"
                        ? true
                        : filter === "draft"
                            ? false
                            : undefined,
                page: page - 1,
                size: pageSize,
                sortBy: "displayOrder",
                sortDir: "asc",
            })

            setProducers(response.items)
            setTotalCount(response.totalElements)
            setTotalPages(Math.max(1, response.totalPages))

            if (response.totalPages > 0 && page > response.totalPages) {
                setPage(response.totalPages)
            }
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsLoading(false)
        }
    }, [filter, page, pageSize, query, showNotice])

    useEffect(() => {
        const timeoutId = window.setTimeout(
            () => void loadProducers(),
            query.trim() ? 300 : 0,
        )

        return () => window.clearTimeout(timeoutId)
    }, [loadProducers, query])

    function closeMenus() {
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
    }

    function setProducerDetail(producer: ProducerRecord) {
        setDraft((currentDraft) => {
            revokeLocalImage(currentDraft.mainImage)
            revokeLocalImage(currentDraft.profileImage)
            revokeLocalImage(currentDraft.bannerImage)
            revokeLocalImage(currentDraft.farmImage)
            revokeLocalImage(currentDraft.storyVideo)
            currentDraft.galleryImages.forEach(revokeLocalImage)
            return mapProducerToPayload(producer)
        })
        setOriginalMainImage(producer.mainImage)
        setOriginalProfileImage(producer.profileImage)
        setOriginalBannerImage(producer.bannerImage)
        setOriginalFarmImage(producer.farmImage)
        setOriginalStoryVideo(producer.storyVideo)
        setOriginalGalleryImages(producer.galleryImages)
        setHadSpanishTranslation(
            Boolean(
                producer.name.es.trim() ||
                    producer.slug.es.trim() ||
                    producer.shortDescription.es.trim() ||
                    producer.description.es.trim() ||
                    producer.story.es.trim() ||
                    producer.farmName.es.trim() ||
                    producer.region.es.trim() ||
                    producer.department.es.trim() ||
                    producer.city.es.trim() ||
                    producer.country.es.trim(),
            ),
        )
    }

    function resetWorkspace() {
        setSelectedProducerId(null)
        setOriginalMainImage(null)
        setOriginalProfileImage(null)
        setOriginalBannerImage(null)
        setOriginalFarmImage(null)
        setOriginalStoryVideo(null)
        setOriginalGalleryImages([])
        setHadSpanishTranslation(false)
        setIsCreating(false)
        setFormError("")
        closeMenus()
        setDraft((currentDraft) => {
            revokeLocalImage(currentDraft.mainImage)
            revokeLocalImage(currentDraft.profileImage)
            revokeLocalImage(currentDraft.bannerImage)
            revokeLocalImage(currentDraft.farmImage)
            revokeLocalImage(currentDraft.storyVideo)
            currentDraft.galleryImages.forEach(revokeLocalImage)
            return createEmptyProducerPayload()
        })
    }

    async function refreshSelectedProducer(producerId: string) {
        const detail = await getProducerById(producerId)
        setProducerDetail(detail)
        return detail
    }

    function handleCreate() {
        resetWorkspace()
        setNotice(null)
        setLanguage("en")
        setIsCreating(true)
        setViewMode("detail")
    }

    async function handleSelect(producer: ProducerRecord) {
        setIsLoading(true)
        setFormError("")
        setLanguage("en")
        closeMenus()

        try {
            const detail = await getProducerById(producer.id)
            setProducerDetail(detail)
            setSelectedProducerId(detail.id)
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

        setDraft((currentDraft) => {
            const currentName = currentDraft.name[language]
            const currentSlug = currentDraft.slug[language]
            const generatedCurrentSlug = createProducerSlug(currentName)
            const shouldUpdateSlug =
                !currentSlug.trim() || currentSlug === generatedCurrentSlug

            return {
                ...currentDraft,
                name: {
                    ...currentDraft.name,
                    [language]: value,
                },
                slug: {
                    ...currentDraft.slug,
                    [language]: shouldUpdateSlug
                        ? createProducerSlug(value)
                        : currentSlug,
                },
            }
        })
    }

    function handleLanguageSelect(selectedLanguage: ProducerLanguage) {
        setLanguage(selectedLanguage)
        closeMenus()
    }

    function handleMediaChange(field: ProducerMediaField, file: File | null) {
        setFormError("")

        setDraft((currentDraft) => {
            revokeLocalImage(currentDraft[field])

            return {
                ...currentDraft,
                [field]: file ? createMediaFromFile(file) : null,
            }
        })
    }

    function handleGalleryImagesAdd(files: File[]) {
        setFormError("")

        setDraft((currentDraft) => {
            return {
                ...currentDraft,
                galleryImages: [
                    ...currentDraft.galleryImages,
                    ...files.map(createMediaFromFile),
                ],
            }
        })
    }

    function handleGalleryImageRemove(index: number) {
        setFormError("")

        setDraft((currentDraft) => {
            const image = currentDraft.galleryImages[index]

            revokeLocalImage(image || null)

            return {
                ...currentDraft,
                galleryImages: currentDraft.galleryImages.filter(
                    (_, imageIndex) => imageIndex !== index,
                ),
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

        if (!isCreating && !selectedProducerId) {
            return
        }

        setIsSaving(true)
        setFormError("")
        closeMenus()

        const payload = normalizeProducerPayload(draft)
        const wasCreating = isCreating
        let producerId = selectedProducerId

        try {
            if (wasCreating) {
                const createdProducer = await createProducer(payload)
                producerId = createdProducer.id
                setSelectedProducerId(createdProducer.id)
                setIsCreating(false)
            } else if (producerId) {
                await updateProducer(producerId, payload)
            }

            if (!producerId) {
                return
            }

            if (hadSpanishTranslation || hasSpanishContent(payload)) {
                await updateProducerSpanishTranslation(producerId, payload)
            }
            await replaceProducerMedia(
                producerId,
                originalMainImage,
                payload.mainImage,
                "MAIN_IMAGE",
                0,
            )
            await replaceProducerMedia(
                producerId,
                originalProfileImage,
                payload.profileImage,
                "PROFILE_IMAGE",
                0,
            )
            await replaceProducerMedia(
                producerId,
                originalBannerImage,
                payload.bannerImage,
                "BANNER_IMAGE",
                0,
            )
            await replaceProducerMedia(
                producerId,
                originalFarmImage,
                payload.farmImage,
                "FARM_IMAGE",
                0,
            )
            await replaceProducerMedia(
                producerId,
                originalStoryVideo,
                payload.storyVideo,
                "STORY_VIDEO",
                0,
            )
            await syncProducerGalleryMedia(
                producerId,
                originalGalleryImages,
                payload.galleryImages,
            )

            await loadProducers()

            const successNotice: ProducerNotice = {
                type: "success",
                message: wasCreating
                    ? "Productor guardado como borrador. Ya puedes publicarlo."
                    : "Productor modificado correctamente.",
            }

            setViewMode("list")
            resetWorkspace()
            setNotice(successNotice)
        } catch (error) {
            if (producerId) {
                try {
                    await refreshSelectedProducer(producerId)
                } catch {
                    setSelectedProducerId(producerId)
                }
            }

            const message = getErrorMessage(error)

            showNotice(
                "error",
                wasCreating && producerId
                    ? `El productor se creó como borrador, pero no se completó toda la información. ${message}`
                    : message,
            )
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
            setViewMode("list")
            resetWorkspace()
            await loadProducers()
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

            if (producers.length === 1 && page > 1) {
                setPage((currentPage) => currentPage - 1)
            } else {
                await loadProducers()
            }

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
            showNotice("error", "Guarda primero el productor para poder publicarlo.")
            return
        }

        setIsSaving(true)
        setFormError("")

        try {
            const updatedProducer =
                status === "published"
                    ? await publishProducer(selectedProducerId)
                    : await unpublishProducer(selectedProducerId)

            setDraft((currentDraft) => ({
                ...currentDraft,
                status: updatedProducer.status,
                isActive: updatedProducer.isActive,
            }))
            await loadProducers()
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

    function handleQueryChange(value: string) {
        setQuery(value)
        setPage(1)
    }

    function handleFilterChange(value: ProducerFilter) {
        setFilter(value)
        setPage(1)
    }

    function handlePageSizeChange(value: number) {
        setPageSize(value)
        setPage(1)
    }

    return {
        producers,
        totalCount,
        totalPages,
        query,
        filter,
        page,
        pageSize,
        language,
        viewMode,
        selectedProducerId,
        draft,
        isCreating,
        isLoading,
        isSaving,
        isActionsOpen,
        isLanguageOpen,
        formError,
        notice,
        setPage,
        setIsActionsOpen,
        setIsLanguageOpen,
        setNotice,
        handleQueryChange,
        handleFilterChange,
        handlePageSizeChange,
        handleCreate,
        handleSelect,
        handleBack,
        handleDraftChange,
        handleLocalizedChange,
        handleNameChange,
        handleLanguageSelect,
        handleMediaChange,
        handleGalleryImagesAdd,
        handleGalleryImageRemove,
        handleSave,
        handleDelete,
        handleDeleteFromList,
        handleSetStatus,
    }
}
