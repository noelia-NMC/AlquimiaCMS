import { useCallback, useEffect, useMemo, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router"
import {
    AlertTriangle,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Eye,
    FilterX,
    FolderOpen,
    ImageIcon,
    LayoutTemplate,
    LoaderCircle,
    PackagePlus,
    Plus,
    Search,
    Trash2,
    X,
    XCircle,
} from "lucide-react"
import {
    deleteCategory,
    getCategories,
    getCategoryById,
    getCategoryOptions,
} from "../services/categoriesService"
import type { CategoryRecord } from "../types/category.types"
import { CategoryStatusBadge } from "../components/general/CategoryStatusBadge"
import { getProducts } from "../../products/services/productsService"
import type { ProductSummaryResponse } from "../../products/types/product.types"
import { OptimizedImage } from "../../../components/common/OptimizedImage"
import { ProductSectionSettingsModal } from "../../products/components/general/ProductSectionSettingsModal"

type NoticeType = "success" | "error"

interface Notice {
    type: NoticeType
    message: string
}

interface BreadcrumbItem {
    id: string
    name: string
}

const productStatusLabels = {
    DRAFT: "Borrador",
    PUBLISHED: "Publicado",
    ARCHIVED: "Archivado",
}

const productStatusClasses = {
    DRAFT: "bg-amber-50 text-amber-700",
    PUBLISHED: "bg-emerald-50 text-emerald-700",
    ARCHIVED: "bg-slate-100 text-slate-600",
}

function formatProductPrice(product: ProductSummaryResponse) {
    try {
        return new Intl.NumberFormat("es-BO", {
            style: "currency",
            currency: product.currencyCode || "BOB",
            minimumFractionDigits: 2,
        })
            .format(product.regularPrice)
            .replace("BOB", "Bs")
    } catch {
        return `${product.regularPrice.toFixed(2)} ${product.currencyCode || "BOB"}`
    }
}

function getCategoryName(category: CategoryRecord | null | undefined) {
    if (!category) {
        return "Categoría"
    }

    return (
        category.name.es.trim() ||
        category.name.en.trim() ||
        "Categoría sin nombre"
    )
}

function getCategoryDescription(category: CategoryRecord) {
    return (
        category.description.es.trim() ||
        category.description.en.trim() ||
        "Sin descripción"
    )
}

function getErrorMessage(error: unknown) {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = error.response as {
            status?: number
            data?: {
                message?: string
            }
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
            return "La categoría solicitada ya no está disponible."
        }

        if (response.status === 409) {
            return "Esta categoría no puede eliminarse porque contiene información relacionada."
        }
    }

    if (error instanceof Error && error.message.trim()) {
        return error.message
    }

    return "Ocurrió un error inesperado."
}

function CategoryImage({
    category,
    onPreview,
}: {
    category: CategoryRecord
    onPreview: (category: CategoryRecord) => void
}) {
    const image = category.mainImage
    const categoryName = getCategoryName(category)

    if (!image?.url) {
        return (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-dashed border-alquimia-border bg-alquimia-soft text-alquimia-muted">
                <ImageIcon size={18} />
            </div>
        )
    }

    return (
        <button
            type="button"
            onClick={(event) => {
                event.stopPropagation()
                onPreview(category)
            }}
            className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-alquimia-border bg-alquimia-soft"
            aria-label={`Ver imagen de ${categoryName}`}
        >
            <OptimizedImage
                src={image.url}
                alt={categoryName}
                wrapperClassName="h-full w-full"
                className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
            />

            <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
                <Eye size={16} />
            </span>
        </button>
    )
}

function CategoryImageModal({
    category,
    onClose,
}: {
    category: CategoryRecord | null
    onClose: () => void
}) {
    if (!category?.mainImage?.url) {
        return null
    }

    const categoryName = getCategoryName(category)

    return (
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-alquimia-black/70 p-4"
            role="dialog"
            aria-modal="true"
        >
            <div className="relative max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-alquimia-white shadow-2xl">
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-alquimia-black/75 text-white transition hover:bg-alquimia-black"
                    aria-label="Cerrar vista previa"
                >
                    <X size={18} />
                </button>

                <img
                    src={category.mainImage.url}
                    alt={categoryName}
                    className="max-h-[78vh] w-full object-contain"
                />

                <div className="border-t border-alquimia-border px-5 py-4">
                    <p className="text-[14px] font-semibold text-alquimia-black">
                        {categoryName}
                    </p>

                    <p className="mt-1 text-[12px] text-alquimia-muted">
                        {getCategoryDescription(category)}
                    </p>
                </div>
            </div>
        </div>
    )
}

function NoticeModal({
    notice,
    onClose,
}: {
    notice: Notice | null
    onClose: () => void
}) {
    if (!notice) {
        return null
    }

    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                        isSuccess
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-red-50 text-red-600"
                    }`}
                >
                    {isSuccess ? (
                        <CheckCircle2 size={26} />
                    ) : (
                        <XCircle size={26} />
                    )}
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    {isSuccess ? "Acción completada" : "No se pudo completar"}
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    {notice.message}
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </div>
        </div>
    )
}

function DeleteCategoryModal({
    category,
    isDeleting,
    onCancel,
    onConfirm,
}: {
    category: CategoryRecord | null
    isDeleting: boolean
    onCancel: () => void
    onConfirm: () => void
}) {
    if (!category) {
        return null
    }

    return (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                    <AlertTriangle size={26} />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    Eliminar categoría
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    ¿Seguro que deseas eliminar{" "}
                    <span className="font-semibold text-alquimia-black">
                        {getCategoryName(category)}
                    </span>
                    ?
                </p>

                <p className="mt-2 text-[12px] leading-5 text-alquimia-muted">
                    La categoría no podrá eliminarse si contiene subcategorías o productos relacionados.
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-[13px] font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isDeleting ? (
                            <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                            <Trash2 size={15} />
                        )}

                        {isDeleting ? "Eliminando..." : "Eliminar"}
                    </button>
                </div>
            </div>
        </div>
    )
}

export function CatalogCategoriesPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { categoryId } = useParams<{ categoryId?: string }>()

    const [categories, setCategories] = useState<CategoryRecord[]>([])
    const [currentCategory, setCurrentCategory] = useState<CategoryRecord | null>(null)
    const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([])
    const [query, setQuery] = useState("")
    const [visibilityFilter, setVisibilityFilter] = useState<"all" | "visible" | "hidden">("all")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [directProductCount, setDirectProductCount] = useState(0)
    const [globalCategories, setGlobalCategories] = useState<CategoryRecord[]>([])
    const [globalCategoryTotal, setGlobalCategoryTotal] = useState(0)
    const [globalProducts, setGlobalProducts] = useState<ProductSummaryResponse[]>([])
    const [globalProductTotal, setGlobalProductTotal] = useState(0)
    const [isGlobalSearching, setIsGlobalSearching] = useState(false)
    const [globalSearchError, setGlobalSearchError] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [notice, setNotice] = useState<Notice | null>(null)
    const [previewCategory, setPreviewCategory] = useState<CategoryRecord | null>(null)
    const [categoryToDelete, setCategoryToDelete] = useState<CategoryRecord | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)
    const [isSectionSettingsOpen, setIsSectionSettingsOpen] = useState(false)

    const loadBreadcrumbs = useCallback(async (category: CategoryRecord | null) => {
        if (!category) {
            setBreadcrumbs([])
            return []
        }

        const path: BreadcrumbItem[] = []
        const visitedIds = new Set<string>()
        let current: CategoryRecord | null = category

        while (current && !visitedIds.has(current.id)) {
            visitedIds.add(current.id)
            path.unshift({ id: current.id, name: getCategoryName(current) })

            if (!current.parentId) {
                break
            }

            try {
                current = await getCategoryById(current.parentId)
            } catch {
                break
            }
        }

        setBreadcrumbs(path)
        return path
    }, [])

    const loadChildCategories = useCallback(async (parentId: string) => {
        const firstPage = await getCategories({
            parentId,
            page: 0,
            size: 100,
            sortBy: "displayOrder",
            sortDir: "asc",
        })
        const items = [...firstPage.items]

        for (let currentPage = 1; currentPage < firstPage.totalPages; currentPage += 1) {
            const response = await getCategories({
                parentId,
                page: currentPage,
                size: 100,
                sortBy: "displayOrder",
                sortDir: "asc",
            })
            items.push(...response.items)
        }

        return items
    }, [])

    const loadCategories = useCallback(async () => {
        setIsLoading(true)

        try {
            if (!categoryId) {
                const allCategories = await getCategoryOptions()
                setCurrentCategory(null)
                setBreadcrumbs([])
                setCategories(allCategories.filter((category) => !category.parentId))
                setDirectProductCount(0)
                return
            }

            const [categoryDetail, childCategories, productPage] = await Promise.all([
                getCategoryById(categoryId),
                loadChildCategories(categoryId),
                getProducts({
                    primaryCategoryId: categoryId,
                    page: 0,
                    size: 1,
                    sortBy: "displayOrder",
                    sortDir: "asc",
                }),
            ])

            setCurrentCategory(categoryDetail)
            setCategories(childCategories)
            setDirectProductCount(productPage.totalElements)
            await loadBreadcrumbs(categoryDetail)

        } catch (error) {
            setNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsLoading(false)
        }
    }, [categoryId, loadBreadcrumbs, loadChildCategories])

    useEffect(() => {
        setQuery("")
        setVisibilityFilter("all")
        setPage(1)
        void loadCategories()
    }, [loadCategories])

    useEffect(() => {
        const navigationState = location.state as
            | { categoryNotice?: Notice }
            | null

        if (!navigationState?.categoryNotice) {
            return
        }

        setNotice(navigationState.categoryNotice)
        navigate(`${location.pathname}${location.search}`, {
            replace: true,
            state: null,
        })
    }, [location.pathname, location.search, location.state, navigate])

    useEffect(() => {
        const search = query.trim()

        if (search.length < 2) {
            setGlobalCategories([])
            setGlobalCategoryTotal(0)
            setGlobalProducts([])
            setGlobalProductTotal(0)
            setGlobalSearchError("")
            setIsGlobalSearching(false)
            return
        }

        let isCurrentSearch = true

        const timeoutId = window.setTimeout(async () => {
            setIsGlobalSearching(true)
            setGlobalSearchError("")

            try {
                const [categoryPage, productPage] = await Promise.all([
                    getCategories({
                        search,
                        page: 0,
                        size: 20,
                        sortBy: "displayOrder",
                        sortDir: "asc",
                    }),
                    getProducts({
                        search,
                        page: 0,
                        size: 20,
                        sortBy: "name",
                        sortDir: "asc",
                    }),
                ])

                if (!isCurrentSearch) {
                    return
                }

                setGlobalCategories(categoryPage.items)
                setGlobalCategoryTotal(categoryPage.totalElements)
                setGlobalProducts(productPage.items)
                setGlobalProductTotal(productPage.totalElements)
            } catch (error) {
                if (!isCurrentSearch) {
                    return
                }

                setGlobalCategories([])
                setGlobalCategoryTotal(0)
                setGlobalProducts([])
                setGlobalProductTotal(0)
                setGlobalSearchError(getErrorMessage(error))
            } finally {
                if (isCurrentSearch) {
                    setIsGlobalSearching(false)
                }
            }
        }, 350)

        return () => {
            isCurrentSearch = false
            window.clearTimeout(timeoutId)
        }
    }, [query])


    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            const matchesVisibility =
                visibilityFilter === "all" ||
                (visibilityFilter === "visible" && category.isVisible) ||
                (visibilityFilter === "hidden" && !category.isVisible)

            if (!matchesVisibility) {
                return false
            }

            return true
        })
    }, [categories, visibilityFilter])

    const totalPages = Math.max(1, Math.ceil(filteredCategories.length / pageSize))
    const safePage = Math.min(page, totalPages)
    const firstVisible = filteredCategories.length > 0 ? (safePage - 1) * pageSize + 1 : 0
    const lastVisible = Math.min(safePage * pageSize, filteredCategories.length)
    const visibleCategories = filteredCategories.slice((safePage - 1) * pageSize, safePage * pageSize)
    const hasFilters = visibilityFilter !== "all"
    const globalSearch = query.trim()
    const globalResultTotal = globalCategoryTotal + globalProductTotal
    const isEmptyCurrentCategory = Boolean(currentCategory && categories.length === 0 && directProductCount === 0)

    const title = currentCategory ? getCategoryName(currentCategory) : "Categorías"
    const description = currentCategory
        ? "Administra las subcategorías y los productos asignados directamente a esta categoría."
        : "Administra las categorías principales del catálogo."

    function handleCreateCategory() {
        const parentId = currentCategory?.id || ""
        const returnTo = categoryId ? `/website/products/category/${categoryId}` : "/website/products"
        const params = new URLSearchParams()

        if (parentId) {
            params.set("parentId", parentId)
        }

        params.set("returnTo", returnTo)
        navigate(`/categories/create?${params.toString()}`)
    }

    function handleCreateProduct() {
        if (!currentCategory) {
            return
        }

        const returnTo = `/products?categoryId=${encodeURIComponent(currentCategory.id)}`
        const params = new URLSearchParams({
            categoryId: currentCategory.id,
            returnTo,
        })
        navigate(`/products/create?${params.toString()}`)
    }

    function handleOpenProducts() {
        if (!currentCategory) {
            return
        }

        window.sessionStorage.setItem(
            `alquimia-product-category-breadcrumbs:${currentCategory.id}`,
            JSON.stringify(breadcrumbs),
        )

        const params = new URLSearchParams({
            categoryId: currentCategory.id,
            returnTo: `/website/products/category/${currentCategory.id}`,
        })

        navigate(`/products?${params.toString()}`)
    }

    function handleOpenCategory(category: CategoryRecord) {
        navigate(`/website/products/category/${category.id}`)
    }

    function handleEditCategory(category: CategoryRecord) {
        const returnTo = categoryId ? `/website/products/category/${categoryId}` : "/website/products"
        navigate(`/categories/${category.id}/edit?returnTo=${encodeURIComponent(returnTo)}`)
    }

    function handleEditCurrentCategory() {
        if (!currentCategory) return
        const returnTo = `/website/products/category/${currentCategory.id}`
        navigate(`/categories/${currentCategory.id}/edit?returnTo=${encodeURIComponent(returnTo)}`)
    }

    function resetFilters() {
        setVisibilityFilter("all")
        setPage(1)
    }

    function handleOpenGlobalProduct(product: ProductSummaryResponse) {
        const returnTo = categoryId
            ? `/website/products/category/${categoryId}`
            : "/website/products"
        const params = new URLSearchParams({
            categoryId: product.primaryCategoryId,
            returnTo,
        })

        navigate(`/products/${product.id}/edit?${params.toString()}`)
    }

    async function handleConfirmDelete() {
        if (!categoryToDelete) return
        setIsDeleting(true)

        try {
            await deleteCategory(categoryToDelete.id)
            setCategoryToDelete(null)
            setNotice({ type: "success", message: "La categoría fue eliminada correctamente." })
            await loadCategories()
        } catch (error) {
            setNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <section className="space-y-7 pb-6 pt-4 font-alquimia-sans sm:pt-5">
            <NoticeModal notice={notice} onClose={() => setNotice(null)} />
            <ProductSectionSettingsModal
                isOpen={isSectionSettingsOpen}
                onClose={() => setIsSectionSettingsOpen(false)}
                onNotice={(type, message) => setNotice({ type, message })}
            />
            <CategoryImageModal category={previewCategory} onClose={() => setPreviewCategory(null)} />
            <DeleteCategoryModal
                category={categoryToDelete}
                isDeleting={isDeleting}
                onCancel={() => setCategoryToDelete(null)}
                onConfirm={() => void handleConfirmDelete()}
            />

            <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-alquimia-black">
                        <button type="button" onClick={() => navigate("/website/products")} className="transition hover:text-alquimia-gold">
                            Categorías
                        </button>
                        {breadcrumbs.map((item) => (
                            <div key={item.id} className="flex min-w-0 items-center gap-2">
                                <ChevronRight size={14} className="shrink-0 text-alquimia-muted" />
                                <button
                                    type="button"
                                    onClick={() => navigate(`/website/products/category/${item.id}`)}
                                    disabled={item.id === categoryId}
                                    className={`max-w-[220px] truncate transition ${item.id === categoryId ? "cursor-default text-alquimia-black" : "text-alquimia-muted hover:text-alquimia-gold"}`}
                                >
                                    {item.name}
                                </button>
                            </div>
                        ))}
                    </div>

                    <h1 className="mt-4 pb-1 text-[32px] font-semibold leading-[1.1] tracking-[-0.045em] text-alquimia-black">
                        {title}
                    </h1>
                    <p className="mt-2 text-[13px] text-alquimia-muted">{description}</p>
                </div>

                <div className="flex flex-wrap gap-2 lg:justify-end">
                    {currentCategory && (
                        <button type="button" onClick={handleEditCurrentCategory} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-[14px] font-semibold text-alquimia-black shadow-sm transition hover:bg-alquimia-cream">
                            <Edit2 size={16} />
                            Editar categoría
                        </button>
                    )}

                    {currentCategory ? (
                        <>
                            <button type="button" onClick={handleCreateCategory} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-[14px] font-semibold text-alquimia-black shadow-sm transition hover:bg-alquimia-cream">
                                <Plus size={16} />
                                Agregar subcategoría
                            </button>
                            <button type="button" onClick={handleCreateProduct} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90">
                                <PackagePlus size={16} />
                                Crear producto
                            </button>
                        </>
                    ) : (
                        <>
                            <button type="button" onClick={() => setIsSectionSettingsOpen(true)} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-[13px] font-semibold text-alquimia-black shadow-sm transition hover:border-alquimia-black">
                                <LayoutTemplate size={16} />
                                Configurar sección WEB
                            </button>
                            <button type="button" onClick={handleCreateCategory} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90">
                                <Plus size={16} />
                                Agregar categoría
                            </button>
                        </>
                    )}
                </div>
            </header>

            {isLoading ? (
                <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                    <LoaderCircle size={27} className="animate-spin text-alquimia-gold" />
                </div>
            ) : isEmptyCurrentCategory ? (
                <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-10 text-center shadow-sm">
                    <div className="max-w-xl">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-alquimia-gold/10 text-alquimia-gold">
                            <FolderOpen size={29} />
                        </div>
                        <h2 className="mt-5 text-[18px] font-semibold text-alquimia-black">Esta categoría está vacía</h2>
                        <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                            Puedes agregar subcategorías y también productos directos en esta misma categoría.
                        </p>
                        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                            <button type="button" onClick={handleCreateCategory} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-[14px] font-semibold text-alquimia-black shadow-sm transition hover:bg-alquimia-cream">
                                <Plus size={16} />
                                Agregar subcategoría
                            </button>
                            <button type="button" onClick={handleCreateProduct} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90">
                                <PackagePlus size={16} />
                                Crear producto
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-5">
                    {currentCategory && (
                        <div className="flex flex-col gap-4 rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-start gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-alquimia-gold/10 text-alquimia-gold">
                                    <PackagePlus size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-[15px] font-semibold text-alquimia-black">Productos directos</h2>
                                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                                        {directProductCount === 0
                                            ? "Esta categoría todavía no tiene productos asignados directamente."
                                            : `${directProductCount} ${directProductCount === 1 ? "producto asignado" : "productos asignados"} directamente a esta categoría.`}
                                    </p>
                                </div>
                            </div>
                            <div className="flex shrink-0 flex-wrap gap-2">
                                <button type="button" onClick={handleOpenProducts} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream">
                                    <Eye size={15} />
                                    Ver productos
                                </button>
                                <button type="button" onClick={handleCreateProduct} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-4 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90">
                                    <Plus size={15} />
                                    Agregar producto
                                </button>
                            </div>
                        </div>
                    )}

                    {categories.length > 0 && (
                    <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-alquimia-border p-5 xl:flex-row xl:items-center xl:justify-between">
                        <div className="relative w-full xl:w-80">
                            <Search
                                size={17}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-alquimia-black"
                            />
                            <input
                                type="search"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Buscar por nombre o código"
                                className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2">
                            {(["all", "visible", "hidden"] as const).map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => { setVisibilityFilter(item); setPage(1) }}
                                    className={`h-10 rounded-xl border px-4 text-[13px] font-semibold transition ${visibilityFilter === item ? "border-alquimia-black bg-alquimia-black text-alquimia-white" : "border-alquimia-border bg-alquimia-white text-alquimia-black hover:bg-alquimia-cream"}`}
                                >
                                    {item === "all" ? "Todas" : item === "visible" ? "Visibles" : "Ocultas"}
                                </button>
                            ))}
                            {hasFilters && (
                                <button type="button" onClick={resetFilters} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream">
                                    <FilterX size={15} />
                                    Limpiar
                                </button>
                            )}
                        </div>
                    </div>

                    {globalSearch ? (
                        <div className="divide-y divide-alquimia-border">
                            {globalSearch.length < 2 ? (
                                <div className="px-5 py-10 text-center text-[13px] text-alquimia-muted">
                                    Escribe al menos 2 letras para buscar categorías y productos.
                                </div>
                            ) : isGlobalSearching ? (
                                <div className="flex items-center justify-center gap-3 px-5 py-10 text-[13px] font-semibold text-alquimia-black">
                                    <LoaderCircle size={18} className="animate-spin text-alquimia-gold" />
                                    Buscando en todo el catálogo...
                                </div>
                            ) : globalSearchError ? (
                                <div className="px-5 py-10 text-center">
                                    <p className="text-[13px] font-semibold text-alquimia-danger">
                                        No se pudo realizar la búsqueda.
                                    </p>
                                    <p className="mt-1 text-[12px] text-alquimia-muted">
                                        {globalSearchError}
                                    </p>
                                </div>
                            ) : globalResultTotal === 0 ? (
                                <div className="px-5 py-10 text-center">
                                    <Search size={25} className="mx-auto text-alquimia-gold" />
                                    <p className="mt-3 text-[14px] font-semibold text-alquimia-black">
                                        No encontramos “{globalSearch}”
                                    </p>
                                    <p className="mt-1 text-[12px] text-alquimia-muted">
                                        Prueba con otro nombre o código.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {globalCategories.length > 0 ? (
                                        <section>
                                            <div className="flex items-center justify-between bg-alquimia-soft px-5 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                                <span>Categorías</span>
                                                <span>{globalCategoryTotal}</span>
                                            </div>
                                            <div className="divide-y divide-alquimia-border">
                                                {globalCategories.map((category) => (
                                                    <button
                                                        key={category.id}
                                                        type="button"
                                                        onClick={() => handleOpenCategory(category)}
                                                        className="group flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-alquimia-cream/50"
                                                    >
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-alquimia-border bg-alquimia-soft text-alquimia-muted">
                                                            <FolderOpen size={17} />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-[13px] font-semibold text-alquimia-black">
                                                                {getCategoryName(category)}
                                                            </p>
                                                            <p className="mt-0.5 truncate text-[11px] text-alquimia-muted">
                                                                {category.parentName
                                                                    ? `Dentro de ${category.parentName}`
                                                                    : "Categoría principal"}
                                                            </p>
                                                        </div>
                                                        <ChevronRight size={16} className="text-alquimia-muted transition group-hover:translate-x-0.5" />
                                                    </button>
                                                ))}
                                            </div>
                                        </section>
                                    ) : null}

                                    {globalProducts.length > 0 ? (
                                        <section>
                                            <div className="flex items-center justify-between bg-alquimia-soft px-5 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                                <span>Productos</span>
                                                <span>{globalProductTotal}</span>
                                            </div>
                                            <div className="divide-y divide-alquimia-border">
                                                {globalProducts.map((product) => (
                                                    <button
                                                        key={product.id}
                                                        type="button"
                                                        onClick={() => handleOpenGlobalProduct(product)}
                                                        className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 text-left transition hover:bg-alquimia-cream/50 sm:grid-cols-[minmax(0,1fr)_120px_110px_auto]"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="truncate text-[13px] font-semibold text-alquimia-black">
                                                                {product.name}
                                                            </p>
                                                            <p className="mt-0.5 truncate text-[11px] text-alquimia-muted">
                                                                {product.primaryCategoryName || "Sin categoría"}
                                                                {product.sku ? ` · ${product.sku}` : ""}
                                                            </p>
                                                        </div>
                                                        <p className="hidden text-[12px] font-semibold text-alquimia-black sm:block">
                                                            {formatProductPrice(product)}
                                                        </p>
                                                        <span className={`hidden w-fit rounded-full px-2.5 py-1 text-[10px] font-semibold sm:inline-flex ${productStatusClasses[product.status]}`}>
                                                            {productStatusLabels[product.status]}
                                                        </span>
                                                        <ChevronRight size={16} className="text-alquimia-muted transition group-hover:translate-x-0.5" />
                                                    </button>
                                                ))}
                                            </div>
                                        </section>
                                    ) : null}
                                </>
                            )}
                        </div>
                    ) : visibleCategories.length === 0 ? (
                        <div className="flex min-h-[300px] items-center justify-center px-5 py-10 text-center">
                            <div>
                                <FolderOpen size={29} className="mx-auto text-alquimia-gold" />
                                <h3 className="mt-4 text-[17px] font-semibold text-alquimia-black">No encontramos resultados</h3>
                                <p className="mt-2 text-[13px] text-alquimia-muted">Cambia la búsqueda o limpia los filtros.</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="hidden grid-cols-[minmax(280px,1fr)_150px_130px_190px] items-center gap-4 border-b border-alquimia-border bg-alquimia-soft px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black lg:grid">
                                <span>Categoría</span><span>Estado</span><span>Visibilidad</span><span className="text-right">Acciones</span>
                            </div>
                            <div className="divide-y divide-alquimia-border">
                                {visibleCategories.map((category) => {
                                    const categoryName = getCategoryName(category)
                                    return (
                                        <div
                                            key={category.id}
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => handleOpenCategory(category)}
                                            onKeyDown={(event) => {
                                                if (event.key === "Enter" || event.key === " ") {
                                                    event.preventDefault()
                                                    handleOpenCategory(category)
                                                }
                                            }}
                                            className="group grid cursor-pointer grid-cols-1 gap-4 px-5 py-4 transition hover:bg-alquimia-cream/50 lg:grid-cols-[minmax(280px,1fr)_150px_130px_190px] lg:items-center"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <CategoryImage category={category} onPreview={setPreviewCategory} />
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <p className="truncate text-[14px] font-semibold text-alquimia-black">{categoryName}</p>
                                                        <ChevronRight size={16} className="shrink-0 text-alquimia-muted transition group-hover:translate-x-0.5 group-hover:text-alquimia-black" />
                                                    </div>
                                                    <p className="mt-1 line-clamp-1 text-[12px] text-alquimia-muted">{getCategoryDescription(category)}</p>
                                                </div>
                                            </div>
                                            <CategoryStatusBadge isActive={category.isActive} isVisible={category.isVisible} />
                                            <span className={`inline-flex w-fit rounded-full border px-2.5 py-1 text-[11px] font-bold ${category.isVisible ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-600"}`}>
                                                {category.isVisible ? "Visible" : "Oculta"}
                                            </span>
                                            <div className="flex items-center gap-4 lg:justify-end" onClick={(event) => event.stopPropagation()}>
                                                <button type="button" onClick={() => handleEditCategory(category)} className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold"><Edit2 size={14} />Editar</button>
                                                <button type="button" onClick={() => setCategoryToDelete(category)} className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80"><Trash2 size={14} />Eliminar</button>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </>
                    )}

                    {!globalSearch && filteredCategories.length > 0 && (
                        <footer className="flex flex-col gap-4 border-t border-alquimia-border px-5 py-4 text-[13px] font-semibold text-alquimia-black lg:flex-row lg:items-center lg:justify-between">
                            <p>
                                Mostrando {firstVisible} a {lastVisible} de {filteredCategories.length}{" "}
                                {currentCategory ? "subcategorías" : "categorías"}
                            </p>

                            <div className="flex items-center justify-center">
                                <select
                                    value={pageSize}
                                    onChange={(event) => {
                                        setPageSize(Number(event.target.value))
                                        setPage(1)
                                    }}
                                    className="h-11 rounded-full border border-alquimia-gold/40 bg-alquimia-white px-5 text-[13px] font-semibold outline-none"
                                >
                                    {[5, 10, 25].map((size) => (
                                        <option key={size} value={size}>
                                            Mostrar {size} resultados
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-end gap-5">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((current) => Math.max(1, current - 1))
                                    }
                                    disabled={safePage <= 1}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span>
                                    Página {safePage} de {totalPages}
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.min(totalPages, current + 1),
                                        )
                                    }
                                    disabled={safePage >= totalPages}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Página siguiente"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </footer>
                    )}
                </div>
                    )}
                </div>
            )}
        </section>
    )
}
