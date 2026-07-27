import {
    ExternalLink,
    Eye,
    ImageIcon,
    LoaderCircle,
    Pencil,
    Plus,
    Trash2,
    X,
} from "lucide-react"
import { useState } from "react"
import type {
    ProductMediaSummaryResponse,
    ProductRelatedRequest,
    ProductRelatedSummaryResponse,
    ProductRelationType,
    ProductStatus,
    ProductSummaryResponse,
} from "../../types/product.types"

interface ProductRelatedSectionProps {
    isCreating: boolean
    currentProductId: string | null
    relatedProducts: ProductRelatedSummaryResponse[]
    availableRelatedProducts: ProductSummaryResponse[]
    relatedDraft: ProductRelatedRequest
    editingRelatedId: string | null
    isLoading: boolean
    isLoadingDetail: boolean
    isSaving: boolean
    deletingRelatedId: string | null
    onRelatedChange: <K extends keyof ProductRelatedRequest>(
        field: K,
        value: ProductRelatedRequest[K],
    ) => void
    onSaveRelatedProduct: () => void
    onEditRelatedProduct: (relatedProduct: ProductRelatedSummaryResponse) => void
    onDeleteRelatedProduct: (relatedId: string) => void
    onCancelRelatedEdit: () => void
    onOpenProduct: (productId: string) => void
}

const relationLabels: Record<ProductRelationType, string> = {
    RELATED: "Producto recomendado",
    UPSELL: "Mejor opción",
    CROSS_SELL: "Complemento",
}

const statusLabels: Record<ProductStatus, string> = {
    DRAFT: "Borrador",
    PUBLISHED: "Publicado",
    ARCHIVED: "Archivado",
}

const statusClasses: Record<ProductStatus, string> = {
    DRAFT: "border-amber-200 bg-amber-50 text-amber-700",
    PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    ARCHIVED: "border-slate-200 bg-slate-100 text-slate-600",
}

function ProductImagePreview({
    media,
    name,
}: {
    media: ProductMediaSummaryResponse | null
    name: string
}) {
    const [isOpen, setIsOpen] = useState(false)

    if (!media?.url) {
        return (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft text-alquimia-muted">
                <ImageIcon size={18} />
            </div>
        )
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-soft"
                aria-label={`Ver imagen de ${name}`}
            >
                <img
                    src={media.url}
                    alt={media.altText || name}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                />

                <span className="absolute inset-0 flex items-center justify-center bg-alquimia-black/0 text-alquimia-white opacity-0 transition group-hover:bg-alquimia-black/35 group-hover:opacity-100">
                    <Eye size={17} />
                </span>
            </button>

            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/70 px-4"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Imagen de ${name}`}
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
                            aria-label="Cerrar imagen"
                        >
                            <X size={17} />
                        </button>

                        <img
                            src={media.url}
                            alt={media.altText || name}
                            className="max-h-[78vh] w-full rounded-xl object-contain"
                        />
                    </div>
                </div>
            )}
        </>
    )
}

export function ProductRelatedSection({
    isCreating,
    currentProductId,
    relatedProducts,
    availableRelatedProducts,
    relatedDraft,
    editingRelatedId,
    isLoading,
    isLoadingDetail,
    isSaving,
    deletingRelatedId,
    onRelatedChange,
    onSaveRelatedProduct,
    onEditRelatedProduct,
    onDeleteRelatedProduct,
    onCancelRelatedEdit,
    onOpenProduct,
}: ProductRelatedSectionProps) {
    const relatedProductId = relatedDraft.relatedProductId
    const selectedProduct = availableRelatedProducts.find(
        (product) => product.id === relatedProductId,
    )
    const selectedSummary = relatedProducts.find(
        (item) => item.relatedProductId === relatedProductId,
    )
    const assignedProductIds = new Set(
        relatedProducts
            .filter((item) => item.id !== editingRelatedId)
            .map((item) => item.relatedProductId),
    )
    const selectableProducts = availableRelatedProducts.filter(
        (product) => product.id !== currentProductId,
    )
    const isBusy = isSaving || isLoadingDetail

    function findAvailableProduct(productId: string) {
        return availableRelatedProducts.find((product) => product.id === productId)
    }

    return (
        <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h2 className="text-[15px] font-semibold text-alquimia-black">
                        Productos relacionados
                    </h2>

                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                        Configura recomendaciones, mejores opciones y complementos para este producto.
                    </p>
                </div>

                {editingRelatedId && (
                    <button
                        type="button"
                        onClick={onCancelRelatedEdit}
                        disabled={isBusy}
                        className="text-left text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar edición
                    </button>
                )}
            </div>

            {isCreating ? (
                <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
                    Guarda primero el producto para poder agregar relaciones.
                </div>
            ) : (
                <>
                    <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <label className="block md:col-span-2 xl:col-span-1">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Producto
                            </span>

                            <select
                                value={relatedProductId}
                                onChange={(event) =>
                                    onRelatedChange("relatedProductId", event.target.value)
                                }
                                disabled={isBusy}
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft"
                            >
                                <option value="">Seleccionar producto</option>

                                {!selectedProduct && selectedSummary && (
                                    <option value={selectedSummary.relatedProductId}>
                                        {selectedSummary.relatedProductName}
                                    </option>
                                )}

                                {selectableProducts.map((product) => (
                                    <option
                                        key={product.id}
                                        value={product.id}
                                        disabled={assignedProductIds.has(product.id)}
                                    >
                                        {product.name}
                                        {product.sku ? ` · ${product.sku}` : ""}
                                        {assignedProductIds.has(product.id) ? " · Ya agregado" : ""}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Tipo de relación
                            </span>

                            <select
                                value={relatedDraft.relationType ?? "RELATED"}
                                onChange={(event) =>
                                    onRelatedChange(
                                        "relationType",
                                        event.target.value as ProductRelationType,
                                    )
                                }
                                disabled={isBusy}
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft"
                            >
                                <option value="RELATED">Producto recomendado</option>
                                <option value="UPSELL">Mejor opción</option>
                                <option value="CROSS_SELL">Complemento</option>
                            </select>
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Orden
                            </span>

                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={relatedDraft.displayOrder ?? 0}
                                onChange={(event) =>
                                    onRelatedChange("displayOrder", Number(event.target.value))
                                }
                                disabled={isBusy}
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft"
                            />
                        </label>

                        <label className="flex h-10 items-center gap-3 self-end rounded-md border border-alquimia-border px-3">
                            <input
                                type="checkbox"
                                checked={relatedDraft.isActive ?? true}
                                onChange={(event) =>
                                    onRelatedChange("isActive", event.target.checked)
                                }
                                disabled={isBusy}
                                className="h-4 w-4 accent-alquimia-black"
                            />

                            <span className="text-[13px] font-medium text-alquimia-black">
                                Relación activa
                            </span>
                        </label>
                    </div>

                    {(selectedProduct || selectedSummary) && (
                        <div className="mt-4 flex items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-soft px-4 py-3">
                            <ProductImagePreview
                                media={selectedProduct?.mainMedia ?? null}
                                name={
                                    selectedProduct?.name ||
                                    selectedSummary?.relatedProductName ||
                                    "Producto seleccionado"
                                }
                            />

                            <div className="min-w-0">
                                <p className="truncate text-[13px] font-semibold text-alquimia-black">
                                    {selectedProduct?.name ||
                                        selectedSummary?.relatedProductName ||
                                        "Producto seleccionado"}
                                </p>

                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    {selectedProduct?.sku ||
                                        selectedSummary?.relatedProductSku ||
                                        "Sin código (SKU)"}
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="mt-4 flex justify-end">
                        <button
                            type="button"
                            onClick={onSaveRelatedProduct}
                            disabled={!relatedProductId || isBusy}
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                        >
                            {isBusy ? (
                                <LoaderCircle size={16} className="animate-spin" />
                            ) : editingRelatedId ? (
                                <Pencil size={15} />
                            ) : (
                                <Plus size={15} />
                            )}
                            {isSaving
                                ? "Guardando..."
                                : isLoadingDetail
                                  ? "Cargando..."
                                  : editingRelatedId
                                    ? "Actualizar relación"
                                    : "Agregar relación"}
                        </button>
                    </div>

                    <div className="mt-6">
                        {isLoading ? (
                            <div className="flex min-h-32 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-soft text-[13px] font-medium text-alquimia-muted">
                                <LoaderCircle size={17} className="animate-spin" />
                                Cargando productos relacionados...
                            </div>
                        ) : relatedProducts.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-8 text-center text-[13px] font-medium text-alquimia-muted">
                                Todavía no hay productos relacionados.
                            </div>
                        ) : (
                            <div className="grid gap-4 lg:grid-cols-2">
                                {relatedProducts.map((relatedProduct) => {
                                    const product = findAvailableProduct(
                                        relatedProduct.relatedProductId,
                                    )
                                    const isDeleting =
                                        deletingRelatedId === relatedProduct.id

                                    return (
                                        <article
                                            key={relatedProduct.id}
                                            className="rounded-xl border border-alquimia-border bg-alquimia-white p-4 transition hover:border-alquimia-gold/60 hover:shadow-sm"
                                        >
                                            <div className="flex items-start gap-3">
                                                <ProductImagePreview
                                                    media={product?.mainMedia ?? null}
                                                    name={relatedProduct.relatedProductName}
                                                />

                                                <div className="min-w-0 flex-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onOpenProduct(
                                                                relatedProduct.relatedProductId,
                                                            )
                                                        }
                                                        className="group flex max-w-full items-center gap-1.5 text-left"
                                                    >
                                                        <span className="truncate text-[13px] font-semibold text-alquimia-black transition group-hover:text-alquimia-gold">
                                                            {relatedProduct.relatedProductName}
                                                        </span>
                                                        <ExternalLink
                                                            size={13}
                                                            className="shrink-0 text-alquimia-muted"
                                                        />
                                                    </button>

                                                    <p className="mt-1 truncate text-[12px] text-alquimia-muted">
                                                        {relatedProduct.relatedProductSku ||
                                                            "Sin código (SKU)"}
                                                    </p>

                                                    <div className="mt-2 flex flex-wrap gap-2">
                                                        <span className="rounded-full bg-alquimia-gold/10 px-2.5 py-1 text-[11px] font-semibold text-alquimia-black">
                                                            {relationLabels[
                                                                relatedProduct.relationType
                                                            ]}
                                                        </span>

                                                        <span
                                                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClasses[relatedProduct.relatedProductStatus]}`}
                                                        >
                                                            {statusLabels[
                                                                relatedProduct.relatedProductStatus
                                                            ]}
                                                        </span>

                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                                                relatedProduct.isActive
                                                                    ? "bg-emerald-50 text-emerald-700"
                                                                    : "bg-slate-100 text-slate-600"
                                                            }`}
                                                        >
                                                            {relatedProduct.isActive
                                                                ? "Activa"
                                                                : "Inactiva"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex flex-col gap-3 border-t border-alquimia-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                                                <span className="text-[12px] font-medium text-alquimia-muted">
                                                    Orden: {relatedProduct.displayOrder}
                                                </span>

                                                <div className="flex items-center gap-4">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onEditRelatedProduct(relatedProduct)
                                                        }
                                                        disabled={isBusy || Boolean(deletingRelatedId)}
                                                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        <Pencil size={14} />
                                                        Editar
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onDeleteRelatedProduct(
                                                                relatedProduct.id,
                                                            )
                                                        }
                                                        disabled={isBusy || Boolean(deletingRelatedId)}
                                                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        {isDeleting ? (
                                                            <LoaderCircle
                                                                size={14}
                                                                className="animate-spin"
                                                            />
                                                        ) : (
                                                            <Trash2 size={14} />
                                                        )}
                                                        {isDeleting ? "Quitando..." : "Quitar"}
                                                    </button>
                                                </div>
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
