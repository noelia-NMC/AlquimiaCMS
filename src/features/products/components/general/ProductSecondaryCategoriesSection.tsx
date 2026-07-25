import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react"
import type {
    ProductCategoryAssignmentRequest,
    ProductCategoryAssignmentResponse,
    ProductCategoryOption,
} from "../../types/product.types"

interface ProductSecondaryCategoriesSectionProps {
    isCreating: boolean
    primaryCategoryId: string | null
    categories: ProductCategoryOption[]
    secondaryCategories: ProductCategoryAssignmentResponse[]
    secondaryCategoryDraft: ProductCategoryAssignmentRequest
    editingSecondaryCategoryId: string | null
    isLoadingSecondaryCategories: boolean
    isSavingSecondaryCategory: boolean
    deletingSecondaryCategoryId: string | null
    onSecondaryCategoryChange: <K extends keyof ProductCategoryAssignmentRequest>(
        field: K,
        value: ProductCategoryAssignmentRequest[K],
    ) => void
    onSaveSecondaryCategory: () => void
    onEditSecondaryCategory: (
        category: ProductCategoryAssignmentResponse,
    ) => void
    onDeleteSecondaryCategory: (categoryId: string) => void
    onCancelSecondaryCategoryEdit: () => void
}

const inputClassName =
    "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted"

export function ProductSecondaryCategoriesSection({
    isCreating,
    primaryCategoryId,
    categories,
    secondaryCategories,
    secondaryCategoryDraft,
    editingSecondaryCategoryId,
    isLoadingSecondaryCategories,
    isSavingSecondaryCategory,
    deletingSecondaryCategoryId,
    onSecondaryCategoryChange,
    onSaveSecondaryCategory,
    onEditSecondaryCategory,
    onDeleteSecondaryCategory,
    onCancelSecondaryCategoryEdit,
}: ProductSecondaryCategoriesSectionProps) {
    const isActionBusy =
        isSavingSecondaryCategory || deletingSecondaryCategoryId !== null
    const assignedCategoryIds = new Set(
        secondaryCategories
            .filter(
                (category) =>
                    category.categoryId !== editingSecondaryCategoryId,
            )
            .map((category) => category.categoryId),
    )
    const selectedCategoryExists = categories.some(
        (category) => category.id === secondaryCategoryDraft.categoryId,
    )

    return (
        <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h2 className="text-[15px] font-semibold text-alquimia-black">
                        Categorías secundarias
                    </h2>

                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                        Muestra el producto en categorías adicionales sin cambiar su categoría principal.
                    </p>
                </div>

                {editingSecondaryCategoryId && (
                    <button
                        type="button"
                        onClick={onCancelSecondaryCategoryEdit}
                        disabled={isSavingSecondaryCategory}
                        className="text-left text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancelar edición
                    </button>
                )}
            </div>

            {isCreating ? (
                <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
                    Guarda primero el producto para poder agregar categorías secundarias.
                </div>
            ) : (
                <>
                    <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_150px_auto] md:items-end">
                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Categoría secundaria*
                            </span>

                            <select
                                value={secondaryCategoryDraft.categoryId}
                                onChange={(event) =>
                                    onSecondaryCategoryChange(
                                        "categoryId",
                                        event.target.value,
                                    )
                                }
                                disabled={
                                    isActionBusy ||
                                    editingSecondaryCategoryId !== null
                                }
                                className={inputClassName}
                            >
                                <option value="">Seleccionar categoría</option>

                                {!selectedCategoryExists &&
                                    secondaryCategoryDraft.categoryId && (
                                        <option
                                            value={
                                                secondaryCategoryDraft.categoryId
                                            }
                                        >
                                            Categoría asociada
                                        </option>
                                    )}

                                {categories.map((category) => {
                                    const isPrimary =
                                        category.id === primaryCategoryId
                                    const isAssigned = assignedCategoryIds.has(
                                        category.id,
                                    )

                                    return (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                            disabled={
                                                isPrimary ||
                                                isAssigned ||
                                                !category.isActive
                                            }
                                        >
                                            {category.parentName
                                                ? `${category.parentName} / `
                                                : ""}
                                            {category.name}
                                            {isPrimary
                                                ? " · Principal"
                                                : isAssigned
                                                  ? " · Ya agregada"
                                                  : !category.isActive
                                                    ? " · Inactiva"
                                                    : ""}
                                        </option>
                                    )
                                })}
                            </select>
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Orden
                            </span>

                            <input
                                type="number"
                                min={0}
                                step={1}
                                value={
                                    secondaryCategoryDraft.displayOrder ?? 0
                                }
                                onChange={(event) =>
                                    onSecondaryCategoryChange(
                                        "displayOrder",
                                        Number(event.target.value),
                                    )
                                }
                                disabled={isActionBusy}
                                className={inputClassName}
                            />
                        </label>

                        <button
                            type="button"
                            onClick={onSaveSecondaryCategory}
                            disabled={isActionBusy}
                            className="flex h-10 items-center justify-center gap-2 rounded-md bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSavingSecondaryCategory ? (
                                <LoaderCircle size={16} className="animate-spin" />
                            ) : editingSecondaryCategoryId ? (
                                <Pencil size={16} />
                            ) : (
                                <Plus size={16} />
                            )}

                            {editingSecondaryCategoryId
                                ? "Guardar orden"
                                : "Agregar categoría"}
                        </button>
                    </div>

                    <div className="mt-5 border-t border-alquimia-border pt-5">
                        {isLoadingSecondaryCategories ? (
                            <div className="flex min-h-28 items-center justify-center gap-2 text-[13px] text-alquimia-muted">
                                <LoaderCircle size={17} className="animate-spin" />
                                Cargando categorías secundarias...
                            </div>
                        ) : secondaryCategories.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] text-alquimia-muted">
                                Este producto todavía no tiene categorías secundarias.
                            </div>
                        ) : (
                            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                {[...secondaryCategories]
                                    .sort(
                                        (first, second) =>
                                            first.displayOrder -
                                            second.displayOrder,
                                    )
                                    .map((category) => {
                                        const isDeleting =
                                            deletingSecondaryCategoryId ===
                                            category.categoryId
                                        const isEditing =
                                            editingSecondaryCategoryId ===
                                            category.categoryId

                                        return (
                                            <article
                                                key={category.categoryId}
                                                className={`rounded-xl border px-4 py-4 transition ${
                                                    isEditing
                                                        ? "border-alquimia-gold bg-alquimia-gold/5"
                                                        : "border-alquimia-border bg-alquimia-white"
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <h3 className="truncate text-[14px] font-semibold text-alquimia-black">
                                                            {category.categoryName}
                                                        </h3>

                                                        <p className="mt-1 truncate text-[12px] text-alquimia-muted">
                                                            /{category.categorySlug}
                                                        </p>
                                                    </div>

                                                    <span className="shrink-0 rounded-full bg-alquimia-soft px-2.5 py-1 text-[11px] font-semibold text-alquimia-muted">
                                                        Orden {category.displayOrder}
                                                    </span>
                                                </div>

                                                <div className="mt-4 flex items-center gap-2 border-t border-alquimia-border pt-3">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onEditSecondaryCategory(
                                                                category,
                                                            )
                                                        }
                                                        disabled={isActionBusy}
                                                        className="flex flex-1 items-center justify-center gap-2 rounded-md border border-alquimia-border px-3 py-2 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        <Pencil size={14} />
                                                        Editar orden
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onDeleteSecondaryCategory(
                                                                category.categoryId,
                                                            )
                                                        }
                                                        disabled={isActionBusy}
                                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                        aria-label={`Eliminar ${category.categoryName}`}
                                                    >
                                                        {isDeleting ? (
                                                            <LoaderCircle
                                                                size={15}
                                                                className="animate-spin"
                                                            />
                                                        ) : (
                                                            <Trash2 size={15} />
                                                        )}
                                                    </button>
                                                </div>
                                            </article>
                                        )
                                    })}
                            </div>
                        )}
                    </div>
                </>
            )}
        </section>
    )
}
