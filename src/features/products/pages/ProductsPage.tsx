import { useEffect, useState } from "react"
import { ChevronRight } from "lucide-react"
import { useNavigate, useSearchParams } from "react-router"
import { getCategoryById } from "../../categories/services/categoriesService"
import type { CategoryRecord } from "../../categories/types/category.types"
import { ProductsManagementPage } from "./ProductsManagementPage"

interface ProductsPageProps {
    initialCategoryId?: string
    onExit?: () => void
}

interface CategoryBreadcrumb {
    id: string
    name: string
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

function readCachedBreadcrumbs(categoryId: string): CategoryBreadcrumb[] {
    if (!categoryId) {
        return []
    }

    try {
        const rawValue = window.sessionStorage.getItem(
            `alquimia-product-category-breadcrumbs:${categoryId}`,
        )

        if (!rawValue) {
            return []
        }

        const parsedValue = JSON.parse(rawValue) as unknown

        if (!Array.isArray(parsedValue)) {
            return []
        }

        return parsedValue.filter(
            (item): item is CategoryBreadcrumb =>
                typeof item === "object" &&
                item !== null &&
                "id" in item &&
                "name" in item &&
                typeof item.id === "string" &&
                typeof item.name === "string",
        )
    } catch {
        return []
    }
}

export function ProductsPage({
    initialCategoryId = "",
    onExit,
}: ProductsPageProps) {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const categoryId = initialCategoryId || searchParams.get("categoryId") || ""
    const [breadcrumbs, setBreadcrumbs] = useState<CategoryBreadcrumb[]>(() =>
        readCachedBreadcrumbs(categoryId),
    )

    useEffect(() => {
        if (!categoryId) {
            setBreadcrumbs([])
            return
        }

        const cachedBreadcrumbs = readCachedBreadcrumbs(categoryId)

        if (cachedBreadcrumbs.length > 0) {
            setBreadcrumbs(cachedBreadcrumbs)
        }

        let isMounted = true

        async function refreshBreadcrumbsSilently() {
            try {
                const category = await getCategoryById(categoryId)
                const path: CategoryBreadcrumb[] = []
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

                if (!isMounted) {
                    return
                }

                setBreadcrumbs(path)
                window.sessionStorage.setItem(
                    `alquimia-product-category-breadcrumbs:${categoryId}`,
                    JSON.stringify(path),
                )
            } catch {
                // Conserva la ruta en caché si la actualización silenciosa falla.
            }
        }

        void refreshBreadcrumbsSilently()

        return () => {
            isMounted = false
        }
    }, [categoryId])

    function handleBreadcrumbClick(item: CategoryBreadcrumb, index: number) {
        if (index === breadcrumbs.length - 1) {
            return
        }

        navigate(`/website/products/category/${item.id}`)
    }

    return (
        <section className="font-alquimia-sans">
            {categoryId && breadcrumbs.length > 0 && (
                <div className="mb-0 flex flex-wrap items-center gap-2 text-[13px] font-semibold text-alquimia-black">
                    <button
                        type="button"
                        onClick={() => navigate("/website/products")}
                        className="transition hover:text-alquimia-gold"
                    >
                        Categorías
                    </button>

                    {breadcrumbs.map((item, index) => {
                        const isCurrent = index === breadcrumbs.length - 1

                        return (
                            <div key={item.id} className="flex min-w-0 items-center gap-2">
                                <ChevronRight size={14} className="shrink-0 text-alquimia-muted" />
                                <button
                                    type="button"
                                    onClick={() => handleBreadcrumbClick(item, index)}
                                    disabled={isCurrent}
                                    className={`max-w-[220px] truncate transition ${
                                        isCurrent
                                            ? "cursor-default text-alquimia-black"
                                            : "text-alquimia-muted hover:text-alquimia-gold"
                                    }`}
                                >
                                    {item.name}
                                </button>
                            </div>
                        )
                    })}
                </div>
            )}

            <ProductsManagementPage
                initialCategoryId={categoryId}
                onExit={onExit}
            />
        </section>
    )
}
