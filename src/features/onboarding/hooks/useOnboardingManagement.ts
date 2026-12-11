import { useCallback, useEffect, useState } from "react"
import {
    activateOnboardingSlide,
    createOnboardingSlide,
    deactivateOnboardingSlide,
    deleteOnboardingSlide,
    deleteOnboardingTranslation,
    getOnboardingSlideById,
    getOnboardingSlides,
    updateOnboardingSlide,
    updateOnboardingTranslation,
    uploadOnboardingImage,
} from "../services/onboardingService"
import type {
    OnboardingActiveFilter,
    OnboardingLanguage,
    OnboardingLocalizedContent,
    OnboardingNotice,
    OnboardingSlideDraft,
    OnboardingSlideListItem,
    OnboardingSortField,
} from "../types/onboarding.types"
import {
    clearOnboardingTranslation,
    createEmptyOnboardingDraft,
    hasOnboardingTranslation,
    mapOnboardingToDraft,
    normalizeOnboardingCode,
} from "../utils/onboardingHelpers"
import { validateOnboardingDraft } from "../utils/onboardingValidation"

type OnboardingViewMode = "list" | "detail"

function getErrorMessage(error: unknown) {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = error.response as {
            data?: { message?: string }
            status?: number
        }

        if (response.data?.message) {
            return response.data.message
        }

        if (response.status === 401) {
            return "Tu sesión venció o no estás autenticada."
        }

        if (response.status === 403) {
            return "No tienes permisos para administrar el onboarding de la APP."
        }

        if (response.status === 404) {
            return "El slide ya no existe o fue eliminado."
        }

        if (response.status === 409) {
            return "Ya existe un slide con ese código o el estado actual no permite esta acción."
        }
    }

    return error instanceof Error
        ? error.message
        : "No se pudo completar la operación. Intenta nuevamente."
}

export function useOnboardingManagement() {
    const [viewMode, setViewMode] = useState<OnboardingViewMode>("list")
    const [slides, setSlides] = useState<OnboardingSlideListItem[]>([])
    const [draft, setDraft] = useState<OnboardingSlideDraft>(() =>
        createEmptyOnboardingDraft(),
    )
    const [selectedSlideId, setSelectedSlideId] = useState<string | null>(null)
    const [language, setLanguage] = useState<OnboardingLanguage>("es")
    const [search, setSearch] = useState("")
    const [appliedSearch, setAppliedSearch] = useState("")
    const [activeFilter, setActiveFilter] =
        useState<OnboardingActiveFilter>("ALL")
    const [sortBy, setSortBy] =
        useState<OnboardingSortField>("displayOrder")
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
    const [page, setPage] = useState(0)
    const [pageSize, setPageSize] = useState(10)
    const [totalElements, setTotalElements] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [isLoading, setIsLoading] = useState(true)
    const [isOpening, setIsOpening] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [isCreating, setIsCreating] = useState(false)
    const [formError, setFormError] = useState("")
    const [notice, setNotice] = useState<OnboardingNotice | null>(null)
    const [slideToDelete, setSlideToDelete] =
        useState<OnboardingSlideListItem | null>(null)
    const [isDeleteDetailRequested, setIsDeleteDetailRequested] = useState(false)
    const [isTranslationDeleteRequested, setIsTranslationDeleteRequested] =
        useState(false)

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setAppliedSearch(search.trim())
            setPage(0)
        }, 350)

        return () => window.clearTimeout(timer)
    }, [search])

    const loadSlides = useCallback(async () => {
        setIsLoading(true)

        try {
            const result = await getOnboardingSlides({
                search: appliedSearch || undefined,
                isActive:
                    activeFilter === "ALL"
                        ? undefined
                        : activeFilter === "ACTIVE",
                page,
                size: pageSize,
                sortBy,
                sortDir,
            })

            setSlides(result.items)
            setTotalElements(result.totalElements)
            setTotalPages(result.totalPages)

            if (result.totalPages > 0 && page >= result.totalPages) {
                setPage(result.totalPages - 1)
            }
        } catch (error) {
            setSlides([])
            setTotalElements(0)
            setTotalPages(0)
            setNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsLoading(false)
        }
    }, [activeFilter, appliedSearch, page, pageSize, sortBy, sortDir])

    useEffect(() => {
        if (viewMode === "list") {
            void loadSlides()
        }
    }, [loadSlides, viewMode])

    function handleCreate() {
        setDraft(createEmptyOnboardingDraft())
        setSelectedSlideId(null)
        setLanguage("es")
        setIsCreating(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    async function handleOpen(slideId: string) {
        setIsOpening(true)
        setFormError("")

        try {
            const slide = await getOnboardingSlideById(slideId)
            setDraft(mapOnboardingToDraft(slide))
            setSelectedSlideId(slide.id)
            setLanguage("es")
            setIsCreating(false)
            setIsActionsOpen(false)
            setIsLanguageOpen(false)
            setViewMode("detail")
        } catch (error) {
            setNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsOpening(false)
        }
    }

    function handleBack() {
        setViewMode("list")
        setSelectedSlideId(null)
        setDraft(createEmptyOnboardingDraft())
        setLanguage("es")
        setIsCreating(false)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
    }

    function handleDraftChange<K extends keyof OnboardingSlideDraft>(
        field: K,
        value: OnboardingSlideDraft[K],
    ) {
        setFormError("")
        setDraft((current) => ({ ...current, [field]: value }))
    }

    function handleCodeChange(value: string) {
        handleDraftChange("code", normalizeOnboardingCode(value))
    }

    function handleLocalizedChange(
        field: keyof OnboardingLocalizedContent,
        value: string,
    ) {
        setFormError("")
        setDraft((current) => ({
            ...current,
            contentByLanguage: {
                ...current.contentByLanguage,
                [language]: {
                    ...current.contentByLanguage[language],
                    [field]: value,
                },
            },
        }))
    }

    function handleImageChange(file: File | null) {
        setFormError("")
        setDraft((current) => ({
            ...current,
            imageFile: file,
            mainImage: file ? current.mainImage : null,
        }))
    }

    async function persistDraft(currentDraft: OnboardingSlideDraft) {
        const mediaAssetId = await uploadOnboardingImage(currentDraft)
        let slideId = selectedSlideId

        if (isCreating) {
            slideId = await createOnboardingSlide(currentDraft, mediaAssetId)
        } else if (slideId) {
            await updateOnboardingSlide(slideId, currentDraft, mediaAssetId)
        }

        if (!slideId) {
            throw new Error("No se pudo identificar el slide guardado.")
        }

        if (hasOnboardingTranslation(currentDraft)) {
            await updateOnboardingTranslation(slideId, currentDraft)
        }

        return getOnboardingSlideById(slideId)
    }

    async function handleSave() {
        const validationError = validateOnboardingDraft(draft)

        if (validationError) {
            setFormError(validationError)
            return
        }

        const wasCreating = isCreating
        setIsSaving(true)
        setIsActionsOpen(false)
        setFormError("")

        try {
            const savedSlide = await persistDraft(draft)
            setDraft(mapOnboardingToDraft(savedSlide))
            setSelectedSlideId(savedSlide.id)
            setIsCreating(false)
            setNotice({
                type: "success",
                message: wasCreating
                    ? "El slide se creó correctamente."
                    : "Los cambios se guardaron correctamente.",
            })
        } catch (error) {
            setFormError(getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleActivate() {
        if (!selectedSlideId || isCreating) {
            setFormError("Primero guarda el slide antes de activarlo.")
            return
        }

        const validationError = validateOnboardingDraft(draft, true)

        if (validationError) {
            setFormError(validationError)
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setFormError("")

        try {
            const savedSlide = await persistDraft(draft)
            await activateOnboardingSlide(savedSlide.id)
            const refreshedSlide = await getOnboardingSlideById(savedSlide.id)
            setDraft(mapOnboardingToDraft(refreshedSlide))
            setNotice({
                type: "success",
                message: "El slide se activó y ya está disponible para la APP.",
            })
        } catch (error) {
            setFormError(getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeactivate() {
        if (!selectedSlideId) {
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setFormError("")

        try {
            await deactivateOnboardingSlide(selectedSlideId)
            const refreshedSlide = await getOnboardingSlideById(selectedSlideId)
            setDraft(mapOnboardingToDraft(refreshedSlide))
            setNotice({
                type: "success",
                message: "El slide se desactivó y dejó de mostrarse en la APP.",
            })
        } catch (error) {
            setFormError(getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleToggleFromList(slide: OnboardingSlideListItem) {
        setIsSaving(true)

        try {
            if (slide.isActive) {
                await deactivateOnboardingSlide(slide.id)
            } else {
                await activateOnboardingSlide(slide.id)
            }

            setNotice({
                type: "success",
                message: slide.isActive
                    ? "El slide se desactivó correctamente."
                    : "El slide se activó correctamente.",
            })
            await loadSlides()
        } catch (error) {
            setNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteFromList() {
        if (!slideToDelete) {
            return
        }

        setIsSaving(true)

        try {
            await deleteOnboardingSlide(slideToDelete.id)
            setSlideToDelete(null)
            setNotice({
                type: "success",
                message: "El slide se eliminó correctamente.",
            })
            await loadSlides()
        } catch (error) {
            setNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteFromDetail() {
        if (!selectedSlideId) {
            return
        }

        setIsSaving(true)

        try {
            await deleteOnboardingSlide(selectedSlideId)
            setIsDeleteDetailRequested(false)
            handleBack()
            setNotice({
                type: "success",
                message: "El slide se eliminó correctamente.",
            })
        } catch (error) {
            setIsDeleteDetailRequested(false)
            setFormError(getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteTranslation() {
        if (!selectedSlideId) {
            return
        }

        setIsSaving(true)

        try {
            await deleteOnboardingTranslation(selectedSlideId)
            setDraft((current) => clearOnboardingTranslation(current))
            setIsTranslationDeleteRequested(false)
            setLanguage("es")
            setNotice({
                type: "success",
                message: "La traducción en inglés se eliminó correctamente.",
            })
        } catch (error) {
            setIsTranslationDeleteRequested(false)
            setFormError(getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    function clearFilters() {
        setSearch("")
        setAppliedSearch("")
        setActiveFilter("ALL")
        setSortBy("displayOrder")
        setSortDir("asc")
        setPage(0)
    }

    return {
        viewMode,
        slides,
        draft,
        language,
        search,
        activeFilter,
        sortBy,
        sortDir,
        page,
        pageSize,
        totalElements,
        totalPages,
        isLoading,
        isOpening,
        isSaving,
        isActionsOpen,
        isLanguageOpen,
        isCreating,
        formError,
        notice,
        slideToDelete,
        isDeleteDetailRequested,
        isTranslationDeleteRequested,
        hasActiveFilters: Boolean(
            search ||
                activeFilter !== "ALL" ||
                sortBy !== "displayOrder" ||
                sortDir !== "asc",
        ),
        setSearch,
        setActiveFilter: (value: OnboardingActiveFilter) => {
            setActiveFilter(value)
            setPage(0)
        },
        setSortBy: (value: OnboardingSortField) => {
            setSortBy(value)
            setPage(0)
        },
        setSortDir: (value: "asc" | "desc") => {
            setSortDir(value)
            setPage(0)
        },
        setPage,
        setPageSize: (value: number) => {
            setPageSize(value)
            setPage(0)
        },
        setLanguage,
        setIsActionsOpen,
        setIsLanguageOpen,
        setSlideToDelete,
        setIsDeleteDetailRequested,
        setIsTranslationDeleteRequested,
        setNotice,
        clearFilters,
        handleCreate,
        handleOpen,
        handleBack,
        handleDraftChange,
        handleCodeChange,
        handleLocalizedChange,
        handleImageChange,
        handleSave,
        handleActivate,
        handleDeactivate,
        handleToggleFromList,
        handleDeleteFromList,
        handleDeleteFromDetail,
        handleDeleteTranslation,
    }
}

export type OnboardingController = ReturnType<typeof useOnboardingManagement>
