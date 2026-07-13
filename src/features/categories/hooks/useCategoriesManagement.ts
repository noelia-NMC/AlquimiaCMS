import { useEffect, useMemo, useState } from "react"
import {
    createCategory,
    deleteCategory,
    getCategories,
    getCategoryById,
    mapCategoryToPayload,
    removeCategoryMedia,
    updateCategory,
} from "../services/categoriesService"
import type {
    CategoryLanguage,
    CategoryPayload,
    CategoryRecord,
} from "../types/category.types"
import {
    createCategorySlug,
    createEmptyCategoryPayload,
    createImageFromFile,
    normalizeCategoryPayload,
    syncCategoryLanguageFields,
} from "../utils/categoryHelpers"
import { validateCategoryPayload } from "../utils/categoryValidation"

type CategoriesViewMode = "list" | "detail"
type CategoryNoticeType = "success" | "error"

export interface CategoryNotice {
    type: CategoryNoticeType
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
            return "No tienes permisos para administrar categorías."
        }

        if (response.status === 409) {
            return "No se puede eliminar esta categoría porque tiene subcategorías activas o productos asociados."
        }
    }

    if (error instanceof Error) {
        return error.message
    }

    return "Ocurrió un error inesperado."
}

export function useCategoriesManagement() {
    const [categories, setCategories] = useState<CategoryRecord[]>([])
    const [query, setQuery] = useState("")
    const [language, setLanguage] = useState<CategoryLanguage>("es")
    const [viewMode, setViewMode] = useState<CategoriesViewMode>("list")
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
    const [draft, setDraft] = useState<CategoryPayload>(() => createEmptyCategoryPayload())
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [formError, setFormError] = useState("")
    const [formSuccess, setFormSuccess] = useState("")
    const [notice, setNotice] = useState<CategoryNotice | null>(null)
    const [mediaIdsToRemove, setMediaIdsToRemove] = useState<string[]>([])

    function showNotice(type: CategoryNoticeType, message: string) {
        setNotice({ type, message })

        if (type === "success") {
            setFormError("")
            setFormSuccess(message)
            return
        }

        setFormSuccess("")
        setFormError(message)
    }

    async function loadCategories() {
        setIsLoading(true)

        try {
            const response = await getCategories()
            setCategories(response)
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadCategories()
    }, [])

    const filteredCategories = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return categories
        }

        return categories.filter((category) => {
            return (
                category.name.es.toLowerCase().includes(cleanQuery) ||
                category.name.en.toLowerCase().includes(cleanQuery) ||
                category.slug.es.toLowerCase().includes(cleanQuery) ||
                category.slug.en.toLowerCase().includes(cleanQuery) ||
                category.description.es.toLowerCase().includes(cleanQuery) ||
                category.description.en.toLowerCase().includes(cleanQuery) ||
                category.parentName.toLowerCase().includes(cleanQuery)
            )
        })
    }, [categories, query])

    const parentCategoryOptions = useMemo(() => {
        return categories.filter((category) => category.id !== selectedCategoryId)
    }, [categories, selectedCategoryId])

    function closeMenus() {
        setIsLanguageOpen(false)
    }

    function resetWorkspace() {
        setSelectedCategoryId(null)
        setIsCreating(false)
        setFormError("")
        setFormSuccess("")
        setMediaIdsToRemove([])
        closeMenus()
        setDraft(createEmptyCategoryPayload())
    }

    function handleCreate() {
        resetWorkspace()
        setIsCreating(true)
        setNotice(null)
        setViewMode("detail")
    }

    async function handleSelect(category: CategoryRecord) {
        setIsLoading(true)
        setFormError("")
        setFormSuccess("")
        closeMenus()

        try {
            const detail = await getCategoryById(category.id)
            setDraft(mapCategoryToPayload(detail))
            setSelectedCategoryId(detail.id)
            setIsCreating(false)
            setMediaIdsToRemove([])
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
        field: keyof CategoryPayload,
        value: CategoryPayload[keyof CategoryPayload],
    ) {
        setFormError("")
        setFormSuccess("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleLocalizedChange(
        field: "name" | "slug" | "description",
        value: string,
    ) {
        setFormError("")
        setFormSuccess("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: {
                ...currentDraft[field],
                [language]: field === "slug" ? createCategorySlug(value) : value,
            },
        }))
    }

    function handleNameChange(value: string) {
        setFormError("")
        setFormSuccess("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            name: {
                ...currentDraft.name,
                [language]: value,
            },
            slug: {
                ...currentDraft.slug,
                [language]: createCategorySlug(value),
            },
        }))
    }

    function handleLanguageSelect(selectedLanguage: CategoryLanguage) {
        setDraft((currentDraft) =>
            syncCategoryLanguageFields(currentDraft, selectedLanguage),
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

    async function handleSave() {
        const validation = validateCategoryPayload(draft)

        if (validation) {
            if (validation.language) {
                setLanguage(validation.language)
            }

            showNotice("error", validation.message)
            return
        }

        setIsSaving(true)
        setFormError("")
        setFormSuccess("")
        closeMenus()

        try {
            const payload = normalizeCategoryPayload(draft)

            if (isCreating) {
                await createCategory(payload)
                await loadCategories()
                resetWorkspace()
                setViewMode("list")
                showNotice("success", "Categoría guardada correctamente.")
                return
            }

            if (selectedCategoryId) {
                await Promise.all(
                    mediaIdsToRemove.map((mediaId) =>
                        removeCategoryMedia(selectedCategoryId, mediaId),
                    ),
                )

                await updateCategory(selectedCategoryId, payload)
                await loadCategories()
                resetWorkspace()
                setViewMode("list")
                showNotice("success", "Categoría modificada correctamente.")
            }
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete() {
        if (!selectedCategoryId) {
            return
        }

        setIsSaving(true)
        setFormError("")
        setFormSuccess("")
        closeMenus()

        try {
            await deleteCategory(selectedCategoryId)
            await loadCategories()
            resetWorkspace()
            setViewMode("list")
            showNotice("success", "Categoría eliminada correctamente.")
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteFromList(category: CategoryRecord) {
        setIsSaving(true)
        setFormError("")
        setFormSuccess("")
        closeMenus()

        try {
            await deleteCategory(category.id)
            await loadCategories()
            resetWorkspace()
            setViewMode("list")
            showNotice("success", "Categoría eliminada correctamente.")
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    return {
        categories: filteredCategories,
        totalCount: categories.length,
        parentCategoryOptions,
        query,
        language,
        viewMode,
        draft,
        isCreating,
        isLoading,
        isSaving,
        isLanguageOpen,
        formError,
        formSuccess,
        notice,
        setQuery,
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
        handleSave,
        handleDelete,
        handleDeleteFromList,
    }
}