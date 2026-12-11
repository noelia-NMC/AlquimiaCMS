import { useCallback, useEffect, useMemo, useState } from "react"
import {
    createCategory,
    deleteCategory,
    getCategories,
    getCategoryById,
    getCategoryOptions,
    mapCategoryToPayload,
    replaceCategoryMedia,
    updateCategory,
    updateCategorySpanishTranslation,
} from "../services/categoriesService"
import type {
    CategoryImage,
    CategoryLanguage,
    CategoryPayload,
    CategoryRecord,
} from "../types/category.types"
import {
    createCategorySlug,
    createEmptyCategoryPayload,
    createImageFromFile,
    normalizeCategoryPayload,
} from "../utils/categoryHelpers"
import { validateCategoryPayload } from "../utils/categoryValidation"

type CategoriesViewMode = "list" | "detail"
type CategoryNoticeType = "success" | "error"

export type CategoriesInitialMode = "list" | "create" | "edit"

interface UseCategoriesManagementOptions {
    initialMode?: CategoriesInitialMode
    categoryId?: string
    initialParentId?: string
    onExit?: (notice?: CategoryNotice) => void
}

export type CategoryFilter = "visible" | "hidden" | "all"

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

        if (response.status === 404) {
            return "La categoría solicitada no fue encontrada."
        }

        if (response.status === 409) {
            return "La operación no se puede completar por el estado actual de la categoría."
        }
    }

    if (error instanceof Error) {
        return error.message
    }

    return "Ocurrió un error inesperado."
}

function revokeLocalImage(image: CategoryImage | null) {
    if (image?.file && image.url) {
        URL.revokeObjectURL(image.url)
    }
}

function hasSpanishContent(payload: CategoryPayload) {
    return Boolean(
        payload.name.es.trim() ||
            payload.slug.es.trim() ||
            payload.description.es.trim(),
    )
}

function createInitialCategoryPayload(
    initialMode: CategoriesInitialMode,
    initialParentId: string,
) {
    return {
        ...createEmptyCategoryPayload(),
        parentId:
            initialMode === "create"
                ? initialParentId
                : "",
    }
}

export function useCategoriesManagement({
    initialMode = "list",
    categoryId,
    initialParentId = "",
    onExit,
}: UseCategoriesManagementOptions = {}) {
    const [categories, setCategories] = useState<CategoryRecord[]>([])
    const [categoryOptions, setCategoryOptions] = useState<CategoryRecord[]>([])
    const [query, setQuery] = useState("")
    const [filter, setFilter] = useState<CategoryFilter>("all")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const [totalCount, setTotalCount] = useState(0)
    const [totalPages, setTotalPages] = useState(1)
    const [language, setLanguage] = useState<CategoryLanguage>("en")
    const [viewMode, setViewMode] = useState<CategoriesViewMode>(
        initialMode === "list" ? "list" : "detail",
    )
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
        initialMode === "edit" ? categoryId || null : null,
    )
    const [draft, setDraft] = useState<CategoryPayload>(() =>
        createInitialCategoryPayload(initialMode, initialParentId),
    )
    const [originalMainImage, setOriginalMainImage] =
        useState<CategoryImage | null>(null)
    const [hadSpanishTranslation, setHadSpanishTranslation] = useState(false)
    const [isCreating, setIsCreating] = useState(initialMode === "create")
    const [isLoading, setIsLoading] = useState(initialMode !== "create")
    const [isSaving, setIsSaving] = useState(false)
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [formError, setFormError] = useState("")
    const [notice, setNotice] = useState<CategoryNotice | null>(null)
    const [exitAfterNotice, setExitAfterNotice] = useState(false)

    const showNotice = useCallback(
        (type: CategoryNoticeType, message: string) => {
            setNotice({
                type,
                message,
            })

            setFormError(type === "error" ? message : "")
        },
        [],
    )

    const loadCategories = useCallback(async () => {
        setIsLoading(true)

        try {
            const response = await getCategories({
                search: query,
                isVisible:
                    filter === "visible"
                        ? true
                        : filter === "hidden"
                          ? false
                          : undefined,
                page: page - 1,
                size: pageSize,
                sortBy: "displayOrder",
                sortDir: "asc",
            })

            setCategories(response.items)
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

    const loadCategoryOptions = useCallback(async () => {
        try {
            const response = await getCategoryOptions()
            setCategoryOptions(response)
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        }
    }, [showNotice])

    useEffect(() => {
        if (initialMode !== "list") {
            return
        }

        const timeoutId = window.setTimeout(
            () => void loadCategories(),
            query.trim() ? 300 : 0,
        )

        return () => {
            window.clearTimeout(timeoutId)
        }
    }, [initialMode, loadCategories, query])

    useEffect(() => {
        void loadCategoryOptions()
    }, [loadCategoryOptions])

    useEffect(() => {
        if (initialMode !== "create") {
            return
        }

        setDraft((currentDraft) => {
            revokeLocalImage(currentDraft.mainImage)

            return {
                ...createEmptyCategoryPayload(),
                parentId: initialParentId,
            }
        })

        setSelectedCategoryId(null)
        setOriginalMainImage(null)
        setHadSpanishTranslation(false)
        setIsCreating(true)
        setIsLoading(false)
        setViewMode("detail")
        setLanguage("en")
        setIsLanguageOpen(false)
        setFormError("")
    }, [initialMode, initialParentId])

    useEffect(() => {
        if (initialMode !== "edit") {
            return
        }

        if (!categoryId) {
            showNotice(
                "error",
                "No se encontró el identificador de la categoría que deseas editar.",
            )
            setIsLoading(false)
            return
        }

        let isMounted = true

        setIsLoading(true)
        setFormError("")
        setLanguage("en")
        setIsLanguageOpen(false)

        void getCategoryById(categoryId)
            .then((detail) => {
                if (!isMounted) {
                    return
                }

                setDraft((currentDraft) => {
                    revokeLocalImage(currentDraft.mainImage)
                    return mapCategoryToPayload(detail)
                })

                setOriginalMainImage(detail.mainImage)

                setHadSpanishTranslation(
                    Boolean(
                        detail.name.es.trim() ||
                            detail.slug.es.trim() ||
                            detail.description.es.trim(),
                    ),
                )

                setSelectedCategoryId(detail.id)
                setIsCreating(false)
                setViewMode("detail")
            })
            .catch((error: unknown) => {
                if (isMounted) {
                    showNotice("error", getErrorMessage(error))
                }
            })
            .finally(() => {
                if (isMounted) {
                    setIsLoading(false)
                }
            })

        return () => {
            isMounted = false
        }
    }, [categoryId, initialMode, showNotice])

    const parentCategoryOptions = useMemo(() => {
        return categoryOptions.filter(
            (category) =>
                category.id !== selectedCategoryId && !category.parentId,
        )
    }, [categoryOptions, selectedCategoryId])

    function closeMenus() {
        setIsLanguageOpen(false)
    }

    function setCategoryDetail(category: CategoryRecord) {
        setDraft((currentDraft) => {
            revokeLocalImage(currentDraft.mainImage)
            return mapCategoryToPayload(category)
        })

        setOriginalMainImage(category.mainImage)

        setHadSpanishTranslation(
            Boolean(
                category.name.es.trim() ||
                    category.slug.es.trim() ||
                    category.description.es.trim(),
            ),
        )
    }

    function resetWorkspace() {
        setSelectedCategoryId(null)
        setOriginalMainImage(null)
        setHadSpanishTranslation(false)
        setIsCreating(false)
        setFormError("")
        closeMenus()

        setDraft((currentDraft) => {
            revokeLocalImage(currentDraft.mainImage)

            return createInitialCategoryPayload(
                initialMode,
                initialParentId,
            )
        })
    }

    async function refreshSelectedCategory(selectedId: string) {
        const detail = await getCategoryById(selectedId)
        setCategoryDetail(detail)
        return detail
    }

    function handleCreate() {
        resetWorkspace()
        setNotice(null)
        setLanguage("en")
        setIsCreating(true)
        setViewMode("detail")

        setDraft((currentDraft) => ({
            ...currentDraft,
            parentId: initialParentId,
        }))
    }

    async function handleSelect(category: CategoryRecord) {
        setIsLoading(true)
        setFormError("")
        setLanguage("en")
        closeMenus()

        try {
            const detail = await getCategoryById(category.id)

            setCategoryDetail(detail)
            setSelectedCategoryId(detail.id)
            setIsCreating(false)
            setViewMode("detail")
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsLoading(false)
        }
    }

    function handleBack() {
        if (initialMode !== "list" && onExit) {
            resetWorkspace()
            onExit()
            return
        }

        setViewMode("list")
        resetWorkspace()
    }

    function handleCloseNotice() {
        setNotice(null)

        if (exitAfterNotice) {
            setExitAfterNotice(false)
            resetWorkspace()
            onExit?.()
        }
    }

    function handleDraftChange(
        field: keyof CategoryPayload,
        value: CategoryPayload[keyof CategoryPayload],
    ) {
        setFormError("")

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

        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: {
                ...currentDraft[field],
                [language]:
                    field === "slug"
                        ? createCategorySlug(value)
                        : value,
            },
        }))
    }

    function handleNameChange(value: string) {
        setFormError("")

        setDraft((currentDraft) => {
            const currentName = currentDraft.name[language]
            const currentSlug = currentDraft.slug[language]
            const generatedCurrentSlug = createCategorySlug(currentName)

            const shouldUpdateSlug =
                !currentSlug.trim() ||
                currentSlug === generatedCurrentSlug

            return {
                ...currentDraft,
                name: {
                    ...currentDraft.name,
                    [language]: value,
                },
                slug: {
                    ...currentDraft.slug,
                    [language]: shouldUpdateSlug
                        ? createCategorySlug(value)
                        : currentSlug,
                },
            }
        })
    }

    function handleLanguageSelect(selectedLanguage: CategoryLanguage) {
        setLanguage(selectedLanguage)
        closeMenus()
    }

    function handleMainImageChange(file: File | null) {
        setFormError("")

        setDraft((currentDraft) => {
            revokeLocalImage(currentDraft.mainImage)

            return {
                ...currentDraft,
                mainImage: file
                    ? createImageFromFile(file)
                    : null,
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

        if (!isCreating && !selectedCategoryId) {
            return
        }

        setIsSaving(true)
        setFormError("")
        closeMenus()

        const payload = normalizeCategoryPayload(draft)
        const wasCreating = isCreating
        let savedCategoryId = selectedCategoryId

        try {
            if (wasCreating) {
                const createdCategory = await createCategory(payload)

                savedCategoryId = createdCategory.id
                setSelectedCategoryId(createdCategory.id)
                setIsCreating(false)
            } else if (savedCategoryId) {
                await updateCategory(savedCategoryId, payload)
            }

            if (!savedCategoryId) {
                return
            }

            if (hadSpanishTranslation || hasSpanishContent(payload)) {
                await updateCategorySpanishTranslation(
                    savedCategoryId,
                    payload,
                )
            }

            await replaceCategoryMedia(
                savedCategoryId,
                originalMainImage,
                payload.mainImage,
            )

            await refreshSelectedCategory(savedCategoryId)

            await Promise.all([
                loadCategories(),
                loadCategoryOptions(),
            ])

            const successNotice: CategoryNotice = {
                type: "success",
                message: wasCreating
                    ? initialParentId
                        ? "Subcategoría guardada correctamente."
                        : "Categoría guardada correctamente."
                    : "Categoría modificada correctamente.",
            }

            if (initialMode !== "list" && onExit) {
                resetWorkspace()
                onExit(successNotice)
                return
            }

            setViewMode("list")
            resetWorkspace()
            setNotice(successNotice)
        } catch (error) {
            if (savedCategoryId) {
                try {
                    await refreshSelectedCategory(savedCategoryId)
                } catch {
                    setSelectedCategoryId(savedCategoryId)
                }
            }

            const message = getErrorMessage(error)

            showNotice(
                "error",
                wasCreating && savedCategoryId
                    ? `La categoría se creó, pero no se completó toda la información. ${message}`
                    : message,
            )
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
        closeMenus()

        try {
            await deleteCategory(selectedCategoryId)

            if (initialMode !== "list" && onExit) {
                resetWorkspace()
                onExit({
                    type: "success",
                    message: "Categoría eliminada correctamente.",
                })
                return
            }

            setViewMode("list")
            resetWorkspace()

            await Promise.all([
                loadCategories(),
                loadCategoryOptions(),
            ])

            showNotice(
                "success",
                "Categoría eliminada correctamente.",
            )
        } catch (error) {
            showNotice("error", getErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteFromList(category: CategoryRecord) {
        setIsSaving(true)
        setFormError("")
        closeMenus()

        try {
            await deleteCategory(category.id)

            if (categories.length === 1 && page > 1) {
                setPage((currentPage) => currentPage - 1)
                await loadCategoryOptions()
            } else {
                await Promise.all([
                    loadCategories(),
                    loadCategoryOptions(),
                ])
            }

            showNotice(
                "success",
                "Categoría eliminada correctamente.",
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

    function handleFilterChange(value: CategoryFilter) {
        setFilter(value)
        setPage(1)
    }

    function handlePageSizeChange(value: number) {
        setPageSize(value)
        setPage(1)
    }

    return {
        categories,
        totalCount,
        totalPages,
        parentCategoryOptions,
        query,
        filter,
        page,
        pageSize,
        language,
        viewMode,
        draft,
        isCreating,
        isLoading,
        isSaving,
        isLanguageOpen,
        formError,
        notice,
        setPage,
        setIsLanguageOpen,
        setNotice,
        handleCloseNotice,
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
        handleMainImageChange,
        handleSave,
        handleDelete,
        handleDeleteFromList,
    }
}
