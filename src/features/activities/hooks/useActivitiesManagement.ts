import { useCallback, useEffect, useState } from "react"
import {
    changeActivityStatus,
    createActivity,
    deleteActivity,
    deleteActivityTranslation,
    getActivities,
    getActivityById,
    updateActivity,
    updateActivityTranslation,
    uploadActivityImage,
} from "../services/activitiesService"
import type {
    ActivityDraft,
    ActivityLanguage,
    ActivityListItem,
    ActivityLocalizedContent,
    ActivityNotice,
    ActivityStatus,
    ActivityType,
} from "../types/activity.types"
import {
    clearActivityTranslation,
    createActivitySlug,
    createEmptyActivityDraft,
    hasActivityTranslation,
    mapActivityToDraft,
} from "../utils/activityHelpers"
import { validateActivityDraft } from "../utils/activityValidation"

type ActivityViewMode = "list" | "detail"
export type ActivityStatusFilter = ActivityStatus | "ALL"
export type ActivityFeaturedFilter = "ALL" | "FEATURED" | "REGULAR"

function getErrorMessage(error: unknown, type: ActivityType) {
    const moduleName = type === "ACADEMY" ? "Academy" : "Eventos"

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
            return `No tienes permisos para administrar ${moduleName}.`
        }

        if (response.status === 404) {
            return "La actividad ya no existe o fue eliminada."
        }

        if (response.status === 409) {
            return "Ya existe una actividad con esa dirección web."
        }
    }

    return error instanceof Error
        ? error.message
        : "No se pudo completar la operación. Intenta nuevamente."
}

function dateAtStart(value: string) {
    return value ? `${value}T00:00:00-04:00` : undefined
}

function dateAtEnd(value: string) {
    return value ? `${value}T23:59:59-04:00` : undefined
}

export function useActivitiesManagement(type: ActivityType) {
    const [viewMode, setViewMode] = useState<ActivityViewMode>("list")
    const [activities, setActivities] = useState<ActivityListItem[]>([])
    const [draft, setDraft] = useState<ActivityDraft>(() =>
        createEmptyActivityDraft(type),
    )
    const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null)
    const [language, setLanguage] = useState<ActivityLanguage>("es")
    const [search, setSearch] = useState("")
    const [appliedSearch, setAppliedSearch] = useState("")
    const [status, setStatus] = useState<ActivityStatusFilter>("ALL")
    const [featured, setFeatured] = useState<ActivityFeaturedFilter>("ALL")
    const [fromDate, setFromDate] = useState("")
    const [toDate, setToDate] = useState("")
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
    const [notice, setNotice] = useState<ActivityNotice | null>(null)
    const [activityToDelete, setActivityToDelete] = useState<ActivityListItem | null>(null)
    const [isDeleteDetailRequested, setIsDeleteDetailRequested] = useState(false)
    const [isTranslationDeleteRequested, setIsTranslationDeleteRequested] = useState(false)

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setAppliedSearch(search.trim())
            setPage(0)
        }, 350)

        return () => window.clearTimeout(timer)
    }, [search])

    const loadActivities = useCallback(async () => {
        setIsLoading(true)

        try {
            const result = await getActivities({
                type,
                search: appliedSearch || undefined,
                status: status === "ALL" ? undefined : status,
                isFeatured:
                    featured === "ALL" ? undefined : featured === "FEATURED",
                from: dateAtStart(fromDate),
                to: dateAtEnd(toDate),
                page,
                size: pageSize,
                sortBy: "updatedAt",
                sortDir: "desc",
            })

            setActivities(result.items)
            setTotalElements(result.totalElements)
            setTotalPages(result.totalPages)

            if (result.totalPages > 0 && page >= result.totalPages) {
                setPage(result.totalPages - 1)
            }
        } catch (error) {
            setActivities([])
            setTotalElements(0)
            setTotalPages(0)
            setNotice({ type: "error", message: getErrorMessage(error, type) })
        } finally {
            setIsLoading(false)
        }
    }, [appliedSearch, featured, fromDate, page, pageSize, status, toDate, type])

    useEffect(() => {
        if (viewMode === "list") {
            void loadActivities()
        }
    }, [loadActivities, viewMode])

    function handleCreate() {
        setDraft(createEmptyActivityDraft(type))
        setSelectedActivityId(null)
        setLanguage("es")
        setIsCreating(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    async function handleOpen(activityId: string) {
        setIsOpening(true)
        setFormError("")

        try {
            const activity = await getActivityById(activityId)
            setDraft(mapActivityToDraft(activity))
            setSelectedActivityId(activity.id)
            setLanguage("es")
            setIsCreating(false)
            setIsActionsOpen(false)
            setIsLanguageOpen(false)
            setViewMode("detail")
        } catch (error) {
            setNotice({ type: "error", message: getErrorMessage(error, type) })
        } finally {
            setIsOpening(false)
        }
    }

    function handleBack() {
        setViewMode("list")
        setDraft(createEmptyActivityDraft(type))
        setSelectedActivityId(null)
        setLanguage("es")
        setIsCreating(false)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
    }

    function handleDraftChange<K extends keyof ActivityDraft>(
        field: K,
        value: ActivityDraft[K],
    ) {
        setFormError("")
        setDraft((current) => ({ ...current, [field]: value }))
    }

    function handleLocalizedChange(
        field: keyof ActivityLocalizedContent,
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

    function handleTitleChange(value: string) {
        setFormError("")
        setDraft((current) => ({
            ...current,
            slug:
                isCreating && language === "es"
                    ? createActivitySlug(value)
                    : current.slug,
            contentByLanguage: {
                ...current.contentByLanguage,
                [language]: {
                    ...current.contentByLanguage[language],
                    title: value,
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

    async function persistDraft(currentDraft: ActivityDraft) {
        const mediaAssetId = await uploadActivityImage(currentDraft)
        const savedActivity = isCreating
            ? await createActivity(currentDraft, mediaAssetId)
            : await updateActivity(
                  selectedActivityId as string,
                  currentDraft,
                  mediaAssetId,
              )

        if (hasActivityTranslation(currentDraft)) {
            await updateActivityTranslation(savedActivity.id, currentDraft)
        }

        return getActivityById(savedActivity.id)
    }

    async function handleSave() {
        const validationError = validateActivityDraft(draft)

        if (validationError) {
            setFormError(validationError)
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setFormError("")

        try {
            const savedActivity = await persistDraft(draft)
            setDraft(mapActivityToDraft(savedActivity))
            setSelectedActivityId(savedActivity.id)
            setIsCreating(false)
            setNotice({
                type: "success",
                message: isCreating
                    ? "La actividad se creó correctamente."
                    : "Los cambios se guardaron correctamente.",
            })
        } catch (error) {
            setFormError(getErrorMessage(error, type))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleStatusChange(nextStatus: ActivityStatus) {
        if (!selectedActivityId || isCreating) {
            setFormError("Primero guarda la actividad antes de cambiar su estado.")
            return
        }

        const validationError = validateActivityDraft(draft, nextStatus)

        if (validationError) {
            setFormError(validationError)
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setFormError("")

        try {
            const mediaAssetId = await uploadActivityImage(draft)
            await updateActivity(selectedActivityId, draft, mediaAssetId)

            if (hasActivityTranslation(draft)) {
                await updateActivityTranslation(selectedActivityId, draft)
            }

            await changeActivityStatus(selectedActivityId, nextStatus)
            const refreshedActivity = await getActivityById(selectedActivityId)
            setDraft(mapActivityToDraft(refreshedActivity))
            setNotice({
                type: "success",
                message:
                    nextStatus === "PUBLISHED"
                        ? "La actividad se publicó correctamente."
                        : nextStatus === "ARCHIVED"
                          ? "La actividad se archivó correctamente."
                          : "La actividad volvió a borrador.",
            })
        } catch (error) {
            setFormError(getErrorMessage(error, type))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteFromList() {
        if (!activityToDelete) {
            return
        }

        setIsSaving(true)

        try {
            await deleteActivity(activityToDelete.id)
            setActivityToDelete(null)
            setNotice({
                type: "success",
                message: "La actividad se eliminó correctamente.",
            })
            await loadActivities()
        } catch (error) {
            setNotice({ type: "error", message: getErrorMessage(error, type) })
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteFromDetail() {
        if (!selectedActivityId) {
            return
        }

        setIsSaving(true)

        try {
            await deleteActivity(selectedActivityId)
            setIsDeleteDetailRequested(false)
            handleBack()
            setNotice({
                type: "success",
                message: "La actividad se eliminó correctamente.",
            })
        } catch (error) {
            setIsDeleteDetailRequested(false)
            setFormError(getErrorMessage(error, type))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteTranslation() {
        if (!selectedActivityId) {
            return
        }

        setIsSaving(true)

        try {
            await deleteActivityTranslation(selectedActivityId)
            setDraft((current) => clearActivityTranslation(current))
            setIsTranslationDeleteRequested(false)
            setLanguage("es")
            setNotice({
                type: "success",
                message: "La traducción en inglés se eliminó correctamente.",
            })
        } catch (error) {
            setIsTranslationDeleteRequested(false)
            setFormError(getErrorMessage(error, type))
        } finally {
            setIsSaving(false)
        }
    }

    function clearFilters() {
        setSearch("")
        setAppliedSearch("")
        setStatus("ALL")
        setFeatured("ALL")
        setFromDate("")
        setToDate("")
        setPage(0)
    }

    return {
        type,
        viewMode,
        activities,
        draft,
        language,
        search,
        status,
        featured,
        fromDate,
        toDate,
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
        activityToDelete,
        isDeleteDetailRequested,
        isTranslationDeleteRequested,
        hasActiveFilters: Boolean(
            search ||
                status !== "ALL" ||
                featured !== "ALL" ||
                fromDate ||
                toDate,
        ),
        setSearch,
        setStatus: (value: ActivityStatusFilter) => {
            setStatus(value)
            setPage(0)
        },
        setFeatured: (value: ActivityFeaturedFilter) => {
            setFeatured(value)
            setPage(0)
        },
        setFromDate: (value: string) => {
            setFromDate(value)
            setPage(0)
        },
        setToDate: (value: string) => {
            setToDate(value)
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
        setActivityToDelete,
        setIsDeleteDetailRequested,
        setIsTranslationDeleteRequested,
        setNotice,
        clearFilters,
        handleCreate,
        handleOpen,
        handleBack,
        handleDraftChange,
        handleLocalizedChange,
        handleTitleChange,
        handleImageChange,
        handleSave,
        handleStatusChange,
        handleDeleteFromList,
        handleDeleteFromDetail,
        handleDeleteTranslation,
    }
}

export type ActivitiesController = ReturnType<typeof useActivitiesManagement>
