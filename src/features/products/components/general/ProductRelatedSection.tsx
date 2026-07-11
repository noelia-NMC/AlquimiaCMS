import { Eye, ImageIcon, Pencil, Plus, Trash2, X } from "lucide-react"
import { useState } from "react"
import type { ProductRelatedRecord } from "../../services/productRelatedService"
import type { ProductImage, ProductRecord } from "../../types/product.types"

type ProductRelationType = "RELATED" | "UPSELL" | "CROSS_SELL"

interface ProductRelatedSectionProps {
    isCreating: boolean
    isSaving: boolean
    relatedProducts: ProductRelatedRecord[]
    availableRelatedProducts: ProductRecord[]
    relatedProductId: string
    relationType: ProductRelationType
    editingRelatedId: string | null
    onRelatedProductChange: (productId: string) => void
    onRelationTypeChange: (relationType: ProductRelationType) => void
    onCreateRelatedProduct: () => void
    onEditRelatedProduct: (relatedProduct: ProductRelatedRecord) => void
    onDeleteRelatedProduct: (relatedId: string) => void
    onCancelRelatedEdit: () => void
    onOpenProduct: (productId: string) => void
}

const relationLabels: Record<ProductRelationType, string> = {
    RELATED: "Producto recomendado",
    UPSELL: "Mejor opción",
    CROSS_SELL: "Complemento",
}

function getProductImage(product?: ProductRecord) {
    return product?.mainImage || product?.hoverImage || null
}

function ProductImagePreview({
    image,
    name,
}: {
    image: ProductImage | null
    name: string
}) {
    const [isOpen, setIsOpen] = useState(false)

    if (!image?.url) {
        return (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft text-alquimia-muted">
                <ImageIcon size={17} />
            </div>
        )
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-soft"
            >
                <img
                    src={image.url}
                    alt={name}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                />

                <span className="absolute inset-0 flex items-center justify-center bg-alquimia-black/0 text-alquimia-white opacity-0 transition group-hover:bg-alquimia-black/35 group-hover:opacity-100">
                    <Eye size={17} />
                </span>
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/70 px-4">
                    <div className="relative max-h-[86vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-alquimia-white p-3 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                        >
                            <X size={17} />
                        </button>

                        <img
                            src={image.url}
                            alt={name}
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
    isSaving,
    relatedProducts,
    availableRelatedProducts,
    relatedProductId,
    relationType,
    editingRelatedId,
    onRelatedProductChange,
    onRelationTypeChange,
    onCreateRelatedProduct,
    onEditRelatedProduct,
    onDeleteRelatedProduct,
    onCancelRelatedEdit,
    onOpenProduct,
}: ProductRelatedSectionProps) {
    const selectedRelatedProduct = availableRelatedProducts.find(
        (product) => product.id === relatedProductId,
    )

    function getRelatedProduct(productId: string) {
        return availableRelatedProducts.find((product) => product.id === productId)
    }

    return (
        <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                    <h2 className="text-[15px] font-semibold text-alquimia-black">
                        Productos recomendados
                    </h2>

                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                        Agrega productos que se mostrarán como recomendaciones o complementos.
                    </p>
                </div>

                {editingRelatedId && (
                    <button
                        type="button"
                        onClick={onCancelRelatedEdit}
                        className="text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black"
                    >
                        Cancelar edición
                    </button>
                )}
            </div>

            {isCreating ? (
                <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
                    Guarda primero el producto para poder agregar recomendaciones.
                </div>
            ) : (
                <>
                    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px_auto]">
                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Producto a recomendar
                            </span>

                            <select
                                value={relatedProductId ?? ""}
                                onChange={(event) => onRelatedProductChange(event.target.value)}
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            >
                                <option value="">Seleccionar producto</option>

                                {availableRelatedProducts.map((product) => (
                                    <option key={product.id} value={product.id}>
                                        {product.name.es || product.name.en || product.sku}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Tipo de recomendación
                            </span>

                            <select
                                value={relationType ?? "RELATED"}
                                onChange={(event) =>
                                    onRelationTypeChange(event.target.value as ProductRelationType)
                                }
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            >
                                <option value="RELATED">Producto recomendado</option>
                                <option value="UPSELL">Mejor opción</option>
                                <option value="CROSS_SELL">Complemento</option>
                            </select>
                        </label>

                        <button
                            type="button"
                            onClick={onCreateRelatedProduct}
                            disabled={!relatedProductId || isSaving}
                            className="mt-auto inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Plus size={15} />
                            {editingRelatedId ? "Actualizar" : "Agregar"}
                        </button>
                    </div>

                    {selectedRelatedProduct && (
                        <div className="mt-4 flex items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-soft px-4 py-3">
                            <ProductImagePreview
                                image={getProductImage(selectedRelatedProduct)}
                                name={
                                    selectedRelatedProduct.name.es ||
                                    selectedRelatedProduct.name.en ||
                                    "Producto seleccionado"
                                }
                            />

                            <div className="min-w-0">
                                <p className="truncate text-[13px] font-semibold text-alquimia-black">
                                    {selectedRelatedProduct.name.es ||
                                        selectedRelatedProduct.name.en ||
                                        "Producto seleccionado"}
                                </p>

                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    {selectedRelatedProduct.sku || "Sin código (SKU)"}
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="mt-6 overflow-hidden rounded-xl border border-alquimia-border">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-alquimia-border bg-alquimia-soft">
                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Producto
                                    </th>

                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Recomendación
                                    </th>

                                    <th className="px-4 py-3 text-right text-[12px] font-bold uppercase text-alquimia-black">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {relatedProducts.map((relatedProduct) => {
                                    const product = getRelatedProduct(relatedProduct.relatedProductId)
                                    const productName =
                                        relatedProduct.relatedProductName ||
                                        product?.name.es ||
                                        product?.name.en ||
                                        "Producto recomendado"

                                    return (
                                        <tr
                                            key={relatedProduct.id}
                                            className="border-b border-alquimia-border transition hover:bg-alquimia-cream/40"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex max-w-full items-center gap-3">
                                                    <ProductImagePreview
                                                        image={getProductImage(product)}
                                                        name={productName}
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onOpenProduct(relatedProduct.relatedProductId)
                                                        }
                                                        className="min-w-0 text-left"
                                                    >
                                                        <span className="block truncate font-semibold text-alquimia-black transition hover:text-alquimia-gold">
                                                            {productName}
                                                        </span>

                                                        <span className="mt-1 block text-[12px] text-alquimia-muted">
                                                            {relatedProduct.relatedProductSku ||
                                                                product?.sku ||
                                                                "Sin código (SKU)"}
                                                        </span>
                                                    </button>
                                                </div>
                                            </td>

                                            <td className="px-4 py-3">
                                                <span className="rounded-full bg-alquimia-muted/10 px-3 py-1 text-[12px] font-semibold text-alquimia-muted">
                                                    {relationLabels[
                                                        relatedProduct.relationType as ProductRelationType
                                                    ] || relatedProduct.relationType}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => onEditRelatedProduct(relatedProduct)}
                                                        disabled={isSaving}
                                                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        <Pencil size={14} />
                                                        Editar
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onDeleteRelatedProduct(relatedProduct.id)
                                                        }
                                                        disabled={isSaving}
                                                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        <Trash2 size={14} />
                                                        Quitar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}

                                {relatedProducts.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-4 py-8 text-center text-sm font-medium text-alquimia-muted"
                                        >
                                            No hay productos recomendados.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    )
}