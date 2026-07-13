import { Pencil, Plus, Trash2 } from "lucide-react"
import type {
    ProductVariantPayload,
    ProductVariantRecord,
} from "../../services/productVariantService"

interface ProductVariantsSectionProps {
    isCreating: boolean
    isSaving: boolean
    variants: ProductVariantRecord[]
    variantDraft: ProductVariantPayload
    editingVariantId: string | null
    onVariantChange: (
        field: keyof ProductVariantPayload,
        value: ProductVariantPayload[keyof ProductVariantPayload],
    ) => void
    onVariantOptionChange: (field: string, value: string) => void
    onEditVariant: (variant: ProductVariantRecord) => void
    onSaveVariant: () => void
    onDeleteVariant: (variantId: string) => void
    onCancelVariantEdit: () => void
}

export function ProductVariantsSection({
    isCreating,
    isSaving,
    variants,
    variantDraft,
    editingVariantId,
    onVariantChange,
    onVariantOptionChange,
    onEditVariant,
    onSaveVariant,
    onDeleteVariant,
    onCancelVariantEdit,
}: ProductVariantsSectionProps) {
    return (
        <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                    <h2 className="text-[15px] font-semibold text-alquimia-black">
                        Presentaciones del producto
                    </h2>

                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                        Usa esta sección si el producto tiene tamaños o precios diferentes.
                    </p>
                </div>

                {editingVariantId && (
                    <button
                        type="button"
                        onClick={onCancelVariantEdit}
                        className="text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black"
                    >
                        Cancelar edición
                    </button>
                )}
            </div>

            {isCreating ? (
                <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
                    Guarda primero el producto para poder agregar presentaciones.
                </div>
            ) : (
                <>
                    <div className="mt-5 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Código de presentación (SKU)*
                            </span>

                            <input
                                type="text"
                                value={variantDraft.sku ?? ""}
                                readOnly
                                tabIndex={-1}
                                placeholder="Se genera automáticamente"
                                className="mt-2 h-10 w-full cursor-not-allowed rounded-md border border-alquimia-border bg-alquimia-soft px-3 text-[13px] text-alquimia-muted outline-none"
                            />

                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                Se genera automáticamente con el código del producto y los datos de la presentación.
                            </p>
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Nombre de presentación*
                            </span>

                            <input
                                type="text"
                                value={variantDraft.name ?? ""}
                                onChange={(event) => onVariantChange("name", event.target.value)}
                                placeholder="Ejemplo: Mediano"
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Tamaño
                            </span>

                            <input
                                type="text"
                                value={variantDraft.optionValues?.size ?? ""}
                                onChange={(event) =>
                                    onVariantOptionChange("size", event.target.value)
                                }
                                placeholder="Ejemplo: 250g"
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Precio de venta*
                            </span>

                            <div className="mt-2 flex h-10 items-center rounded-md border border-alquimia-border bg-alquimia-white px-3">
                                <input
                                    type="number"
                                    min={0}
                                    value={variantDraft.regularPrice ?? ""}
                                    onChange={(event) =>
                                        onVariantChange(
                                            "regularPrice",
                                            event.target.value === ""
                                                ? 0
                                                : Number(event.target.value),
                                        )
                                    }
                                    className="h-full flex-1 bg-transparent text-[13px] text-alquimia-black outline-none"
                                />

                                <span className="text-[12px] font-medium text-alquimia-muted">
                                    BOB
                                </span>
                            </div>
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Precio anterior
                            </span>

                            <div className="mt-2 flex h-10 items-center rounded-md border border-alquimia-border bg-alquimia-white px-3">
                                <input
                                    type="number"
                                    min={0}
                                    value={variantDraft.compareAtPrice ?? ""}
                                    onChange={(event) =>
                                        onVariantChange(
                                            "compareAtPrice",
                                            event.target.value === ""
                                                ? 0
                                                : Number(event.target.value),
                                        )
                                    }
                                    className="h-full flex-1 bg-transparent text-[13px] text-alquimia-black outline-none"
                                />

                                <span className="text-[12px] font-medium text-alquimia-muted">
                                    BOB
                                </span>
                            </div>

                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                Úsalo si quieres mostrar comparación o descuento.
                            </p>
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Cantidad disponible
                            </span>

                            <input
                                type="number"
                                min={0}
                                value={variantDraft.inventoryQuantity ?? ""}
                                onChange={(event) =>
                                    onVariantChange(
                                        "inventoryQuantity",
                                        event.target.value === ""
                                            ? 0
                                            : Number(event.target.value),
                                    )
                                }
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Orden de aparición
                            </span>

                            <input
                                type="number"
                                min={0}
                                value={variantDraft.displayOrder ?? 0}
                                onChange={(event) =>
                                    onVariantChange(
                                        "displayOrder",
                                        event.target.value === ""
                                            ? 0
                                            : Number(event.target.value),
                                    )
                                }
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-4">
                        <label className="flex items-start gap-2">
                            <input
                                type="checkbox"
                                checked={Boolean(variantDraft.trackInventory)}
                                onChange={(event) =>
                                    onVariantChange("trackInventory", event.target.checked)
                                }
                                className="mt-0.5 h-4 w-4 rounded border-alquimia-border"
                            />

                            <span className="text-[13px] font-medium text-alquimia-black">
                                Controlar stock
                                <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                                    Actívalo si quieres registrar cantidad disponible.
                                </span>
                            </span>
                        </label>

                        <label className="flex items-start gap-2">
                            <input
                                type="checkbox"
                                checked={Boolean(variantDraft.allowBackorder)}
                                onChange={(event) =>
                                    onVariantChange("allowBackorder", event.target.checked)
                                }
                                className="mt-0.5 h-4 w-4 rounded border-alquimia-border"
                            />

                            <span className="text-[13px] font-medium text-alquimia-black">
                                Permitir pedidos sin stock
                                <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                                    Úsalo sólo si el producto puede venderse aunque no haya cantidad disponible.
                                </span>
                            </span>
                        </label>

                        <label className="flex items-start gap-2">
                            <input
                                type="checkbox"
                                checked={Boolean(variantDraft.isDefault)}
                                onChange={(event) =>
                                    onVariantChange("isDefault", event.target.checked)
                                }
                                className="mt-0.5 h-4 w-4 rounded border-alquimia-border"
                            />

                            <span className="text-[13px] font-medium text-alquimia-black">
                                Presentación principal
                                <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                                    Será la opción principal que verá el cliente.
                                </span>
                            </span>
                        </label>
                    </div>

                    <div className="mt-5 flex justify-end">
                        <button
                            type="button"
                            onClick={onSaveVariant}
                            disabled={isSaving}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Plus size={15} />
                            {editingVariantId ? "Actualizar presentación" : "Agregar presentación"}
                        </button>
                    </div>

                    <div className="mt-6 overflow-hidden rounded-xl border border-alquimia-border">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-alquimia-border bg-alquimia-soft">
                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Presentación
                                    </th>

                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Precio
                                    </th>

                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Cantidad
                                    </th>

                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Estado
                                    </th>

                                    <th className="px-4 py-3 text-right text-[12px] font-bold uppercase text-alquimia-black">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {variants.map((variant) => (
                                    <tr
                                        key={variant.id}
                                        className="border-b border-alquimia-border transition hover:bg-alquimia-cream/40"
                                    >
                                        <td className="px-4 py-3">
                                            <p className="font-semibold text-alquimia-black">
                                                {variant.name}
                                            </p>

                                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                                {variant.sku}
                                            </p>
                                        </td>

                                        <td className="px-4 py-3 text-[13px] font-semibold text-alquimia-black">
                                            {variant.regularPrice} {variant.currencyCode || "BOB"}
                                        </td>

                                        <td className="px-4 py-3 text-[13px] font-medium text-alquimia-black">
                                            {variant.inventoryQuantity}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-2">
                                                {variant.isDefault && (
                                                    <span className="rounded-full bg-alquimia-success/10 px-3 py-1 text-[12px] font-semibold text-alquimia-success">
                                                        Principal
                                                    </span>
                                                )}

                                                {variant.trackInventory && (
                                                    <span className="rounded-full bg-alquimia-muted/10 px-3 py-1 text-[12px] font-semibold text-alquimia-muted">
                                                        Controla stock
                                                    </span>
                                                )}

                                                {variant.allowBackorder && (
                                                    <span className="rounded-full bg-alquimia-muted/10 px-3 py-1 text-[12px] font-semibold text-alquimia-muted">
                                                        Permite sin stock
                                                    </span>
                                                )}

                                                {!variant.isDefault &&
                                                    !variant.trackInventory &&
                                                    !variant.allowBackorder && (
                                                        <span className="rounded-full bg-alquimia-muted/10 px-3 py-1 text-[12px] font-semibold text-alquimia-muted">
                                                            Sin marcas
                                                        </span>
                                                    )}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() => onEditVariant(variant)}
                                                    disabled={isSaving}
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <Pencil size={14} />
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-60"
                                                    onClick={() => onDeleteVariant(variant.id)}
                                                    disabled={isSaving}
                                                >
                                                    <Trash2 size={14} />
                                                    Quitar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {variants.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-8 text-center text-sm font-medium text-alquimia-muted"
                                        >
                                            No hay presentaciones registradas.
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