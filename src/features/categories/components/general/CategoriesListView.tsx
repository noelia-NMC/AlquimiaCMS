import { useState } from "react"
import { OptimizedImage } from "../../../../components/common/OptimizedImage"
import {
    AlertTriangle,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Eye,
    ImageIcon,
    Plus,
    Search,
    Trash2,
    X,
    XCircle,
} from "lucide-react"
import type {
    CategoryFilter,
    CategoryNotice,
} from "../../hooks/useCategoriesManagement"
import type { CategoryRecord } from "../../types/category.types"
import { CategoryStatusBadge } from "./CategoryStatusBadge"

interface CategoriesListViewProps {
    categories: CategoryRecord[]
    totalCount: number
    totalPages: number
    query: string
    filter: CategoryFilter
    page: number
    pageSize: number
    isLoading: boolean
    isSaving: boolean
    notice: CategoryNotice | null
    onCloseNotice: () => void
    onQueryChange: (value: string) => void
    onFilterChange: (value: CategoryFilter) => void
    onPageChange: (page: number) => void
    onPageSizeChange: (pageSize: number) => void
    onSelect: (category: CategoryRecord) => void
    onDelete: (category: CategoryRecord) => Promise<void> | void
    onCreate: () => void
}

const pageSizeOptions = [5, 10, 25]

function CategoryNoticeModal({
    notice,
    onClose,
}: {
    notice: CategoryNotice | null
    onClose: () => void
}) {
    if (!notice) {
        return null
    }

    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                        isSuccess
                            ? "bg-alquimia-success/10 text-alquimia-success"
                            : "bg-alquimia-danger/10 text-alquimia-danger"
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

function DeleteConfirmModal({
    category,
    isSaving,
    onCancel,
    onConfirm,
}: {
    category: CategoryRecord
    isSaving: boolean
    onCancel: () => void
    onConfirm: () => void
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-alquimia-gold/10 text-alquimia-gold">
                    <AlertTriangle size={26} />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    Eliminar categoría
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    ¿Seguro que deseas eliminar{" "}
                    <span className="font-semibold text-alquimia-black">
                        {category.name.en || category.name.es || "esta categoría"}
                    </span>
                    ? La categoría dejará de estar disponible.
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-danger px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-danger/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Trash2 size={15} />
                        {isSaving ? "Eliminando..." : "Eliminar"}
                    </button>
                </div>
            </div>
        </div>
    )
}

function CategoryImagePreview({ category }: { category: CategoryRecord }) {
    const [isOpen, setIsOpen] = useState(false)
    const image = category.mainImage
    const categoryName = category.name.en || category.name.es || "Categoría"

    if (!image?.url) {
        return (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft text-alquimia-muted">
                <ImageIcon size={17} />
            </div>
        )
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="group relative h-12 w-12 overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-soft"
                aria-label={`Ver imagen de ${categoryName}`}
            >
                <OptimizedImage
                    src={image.url}
                    alt={categoryName}
                    wrapperClassName="h-full w-full"
                    className="h-full w-full object-cover transition group-hover:scale-105"
                />

                <span className="absolute inset-0 flex items-center justify-center bg-alquimia-black/0 text-alquimia-white opacity-0 transition group-hover:bg-alquimia-black/35 group-hover:opacity-100">
                    <Eye size={17} />
                </span>
            </button>

            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/70 px-4"
                    onClick={() => setIsOpen(false)}
                >
                    <div
                        className="relative max-h-[86vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-alquimia-white p-3 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                            aria-label="Cerrar vista previa"
                        >
                            <X size={17} />
                        </button>

                        <img
                            src={image.url}
                            alt={categoryName}
                            className="max-h-[78vh] w-full rounded-xl object-contain"
                        />
                    </div>
                </div>
            )}
        </>
    )
}

export function CategoriesListView({
    categories,
    totalCount,
    totalPages,
    query,
    filter,
    page,
    pageSize,
    isLoading,
    isSaving,
    notice,
    onCloseNotice,
    onQueryChange,
    onFilterChange,
    onPageChange,
    onPageSizeChange,
    onSelect,
    onDelete,
    onCreate,
}: CategoriesListViewProps) {
    const [categoryToDelete, setCategoryToDelete] =
        useState<CategoryRecord | null>(null)
    const currentPage = Math.min(Math.max(1, page), Math.max(1, totalPages))
    const startIndex = totalCount > 0 ? (currentPage - 1) * pageSize + 1 : 0
    const endIndex = Math.min(currentPage * pageSize, totalCount)

    async function handleConfirmDelete() {
        if (!categoryToDelete) {
            return
        }

        const selectedCategory = categoryToDelete
        await onDelete(selectedCategory)
        setCategoryToDelete(null)
    }

    return (
        <section className="space-y-7 font-alquimia-sans">
            <CategoryNoticeModal notice={notice} onClose={onCloseNotice} />

            {categoryToDelete && (
                <DeleteConfirmModal
                    category={categoryToDelete}
                    isSaving={isSaving}
                    onCancel={() => setCategoryToDelete(null)}
                    onConfirm={() => void handleConfirmDelete()}
                />
            )}

            <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-[13px] font-semibold text-alquimia-black">
                        Categorías / Listado
                    </p>

                    <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Categorías
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={onCreate}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90"
                >
                    <Plus size={16} />
                    Crear categoría
                </button>
            </header>

            <div className="flex justify-center">
                <div className="inline-flex rounded-2xl border border-alquimia-border bg-alquimia-white p-1 shadow-sm">
                    <button
                        type="button"
                        onClick={() => onFilterChange("visible")}
                        className={`h-9 rounded-xl px-5 text-[13px] font-semibold transition ${
                            filter === "visible"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-cream"
                        }`}
                    >
                        Visibles
                    </button>

                    <button
                        type="button"
                        onClick={() => onFilterChange("hidden")}
                        className={`h-9 rounded-xl px-5 text-[13px] font-semibold transition ${
                            filter === "hidden"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-cream"
                        }`}
                    >
                        Ocultas
                    </button>

                    <button
                        type="button"
                        onClick={() => onFilterChange("all")}
                        className={`h-9 rounded-xl px-5 text-[13px] font-semibold transition ${
                            filter === "all"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-cream"
                        }`}
                    >
                        Todas
                    </button>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <div className="border-b border-alquimia-border p-5">
                    <div className="relative w-full lg:w-80">
                        <Search
                            size={17}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-alquimia-black"
                        />

                        <input
                            type="search"
                            value={query}
                            onChange={(event) => onQueryChange(event.target.value)}
                            placeholder="Buscar categoría"
                            className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] border-collapse text-left">
                        <thead>
                            <tr className="border-b border-alquimia-border bg-alquimia-soft">
                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Categoría
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Imagen
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Categoría padre
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Orden
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Estado
                                </th>

                                <th className="px-5 py-4 text-right text-[12px] font-bold uppercase text-alquimia-black">
                                    Acciones
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {isLoading && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-12 text-center text-sm font-medium text-alquimia-muted"
                                    >
                                        Cargando categorías...
                                    </td>
                                </tr>
                            )}

                            {!isLoading &&
                                categories.map((category) => (
                                    <tr
                                        key={category.id}
                                        className="border-b border-alquimia-border transition hover:bg-alquimia-cream/40"
                                    >
                                        <td
                                            onClick={() => onSelect(category)}
                                            className="cursor-pointer px-5 py-4"
                                        >
                                            <p className="font-semibold text-alquimia-black">
                                                {category.name.en || category.name.es || "-"}
                                            </p>

                                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                                {category.slug.en || category.slug.es || "Sin enlace"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <CategoryImagePreview category={category} />
                                        </td>

                                        <td className="px-5 py-4 text-[13px] font-medium text-alquimia-black">
                                            {category.parentName || "-"}
                                        </td>

                                        <td className="px-5 py-4 text-[13px] font-medium text-alquimia-black">
                                            {category.displayOrder}
                                        </td>

                                        <td className="px-5 py-4">
                                            <CategoryStatusBadge
                                                isActive={category.isActive}
                                                isVisible={category.isVisible}
                                            />
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() => onSelect(category)}
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold"
                                                >
                                                    <Edit2 size={14} />
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setCategoryToDelete(category)
                                                    }
                                                    disabled={isSaving}
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <Trash2 size={14} />
                                                    Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                            {!isLoading && categories.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-12 text-center text-sm font-medium text-alquimia-muted"
                                    >
                                        No existen categorías.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-4 border-t border-alquimia-border px-5 py-4 text-[13px] font-semibold text-alquimia-black lg:flex-row lg:items-center lg:justify-between">
                    <p>
                        Mostrando {startIndex} a {endIndex} de {totalCount} categorías
                    </p>

                    <div className="flex items-center justify-center">
                        <select
                            value={pageSize}
                            onChange={(event) =>
                                onPageSizeChange(Number(event.target.value))
                            }
                            className="h-11 rounded-full border border-alquimia-gold/40 bg-alquimia-white px-5 text-[13px] font-semibold outline-none"
                        >
                            {pageSizeOptions.map((option) => (
                                <option key={option} value={option}>
                                    Mostrar {option} resultados
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center justify-end gap-5">
                        <button
                            type="button"
                            onClick={() => onPageChange(currentPage - 1)}
                            disabled={isLoading || currentPage === 1}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Página anterior"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <span>
                            Página {currentPage} de {Math.max(1, totalPages)}
                        </span>

                        <button
                            type="button"
                            onClick={() => onPageChange(currentPage + 1)}
                            disabled={
                                isLoading || currentPage >= Math.max(1, totalPages)
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Página siguiente"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    )
}