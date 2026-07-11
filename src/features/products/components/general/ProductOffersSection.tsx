import { Edit2, Plus, Trash2 } from "lucide-react"
import type {
    ProductOfferPayload,
    ProductOfferRecord,
    ProductOfferType,
} from "../../services/productOfferService"
import type { ProductVariantRecord } from "../../services/productVariantService"

interface ProductOffersSectionProps {
    isCreating: boolean
    isSaving: boolean
    offers: ProductOfferRecord[]
    variants: ProductVariantRecord[]
    offerDraft: ProductOfferPayload
    editingOfferId: string | null
    onOfferChange: (
        field: keyof ProductOfferPayload,
        value: ProductOfferPayload[keyof ProductOfferPayload],
    ) => void
    onSaveOffer: () => void
    onEditOffer: (offer: ProductOfferRecord) => void
    onDeleteOffer: (offerId: string) => void
    onCancelOfferEdit: () => void
}

const offerTypeLabels: Record<ProductOfferType, string> = {
    PERCENTAGE: "Descuento por porcentaje",
    FIXED_AMOUNT: "Descuento por monto fijo",
    SALE_PRICE: "Precio promocional",
}

function formatOfferValue(offer: ProductOfferRecord) {
    if (offer.offerType === "PERCENTAGE") {
        return `${offer.discountValue ?? 0}%`
    }

    if (offer.offerType === "FIXED_AMOUNT") {
        return `${offer.discountValue ?? 0} ${offer.currencyCode || "BOB"}`
    }

    return `${offer.salePrice ?? 0} ${offer.currencyCode || "BOB"}`
}

function formatDate(value: string | null) {
    if (!value) {
        return "Sin fecha"
    }

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(value))
}

export function ProductOffersSection({
    isCreating,
    isSaving,
    offers,
    variants,
    offerDraft,
    editingOfferId,
    onOfferChange,
    onSaveOffer,
    onEditOffer,
    onDeleteOffer,
    onCancelOfferEdit,
}: ProductOffersSectionProps) {
    const hasVariants = variants.length > 0
    const isPercentage = offerDraft.offerType === "PERCENTAGE"
    const isFixedAmount = offerDraft.offerType === "FIXED_AMOUNT"
    const isSalePrice = offerDraft.offerType === "SALE_PRICE"

    return (
        <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                    <h2 className="text-[15px] font-semibold text-alquimia-black">
                        Promociones y descuentos
                    </h2>

                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                        Crea descuentos para todo el producto o para una presentación específica.
                    </p>
                </div>

                {editingOfferId && (
                    <button
                        type="button"
                        onClick={onCancelOfferEdit}
                        className="text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black"
                    >
                        Cancelar edición
                    </button>
                )}
            </div>

            {isCreating ? (
                <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
                    Guarda primero el producto para poder crear promociones.
                </div>
            ) : (
                <>
                    <div className="mt-5 grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
                        {hasVariants && (
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Aplicar promoción a
                                </span>

                                <select
                                    value={offerDraft.variantId ?? ""}
                                    onChange={(event) =>
                                        onOfferChange("variantId", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                >
                                    <option value="">Producto completo</option>

                                    {variants.map((variant) => (
                                        <option key={variant.id} value={variant.id}>
                                            {variant.name} - {variant.sku}
                                        </option>
                                    ))}
                                </select>

                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    Déjalo vacío si la promoción aplica al producto completo.
                                </p>
                            </label>
                        )}

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Nombre de la promoción*
                            </span>

                            <input
                                type="text"
                                value={offerDraft.name ?? ""}
                                onChange={(event) => onOfferChange("name", event.target.value)}
                                placeholder="Ejemplo: Promo lanzamiento"
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block lg:col-span-2">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Detalle de la promoción
                            </span>

                            <textarea
                                value={offerDraft.description ?? ""}
                                onChange={(event) =>
                                    onOfferChange("description", event.target.value)
                                }
                                rows={3}
                                placeholder="Ejemplo: Promoción especial para cafés seleccionados."
                                className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Forma de descuento*
                            </span>

                            <select
                                value={offerDraft.offerType ?? "PERCENTAGE"}
                                onChange={(event) =>
                                    onOfferChange(
                                        "offerType",
                                        event.target.value as ProductOfferType,
                                    )
                                }
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            >
                                <option value="PERCENTAGE">Descuento por porcentaje</option>
                                <option value="FIXED_AMOUNT">Descuento por monto fijo</option>
                                <option value="SALE_PRICE">Precio promocional</option>
                            </select>
                        </label>

                        {(isPercentage || isFixedAmount) && (
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    {isPercentage
                                        ? "Porcentaje de descuento*"
                                        : "Monto de descuento*"}
                                </span>

                                <div className="mt-2 flex h-10 items-center rounded-md border border-alquimia-border bg-alquimia-white px-3">
                                    <input
                                        type="number"
                                        min={0}
                                        value={offerDraft.discountValue ?? ""}
                                        onChange={(event) =>
                                            onOfferChange(
                                                "discountValue",
                                                event.target.value === ""
                                                    ? 0
                                                    : Number(event.target.value),
                                            )
                                        }
                                        className="h-full flex-1 bg-transparent text-[13px] text-alquimia-black outline-none"
                                    />

                                    <span className="text-[12px] font-medium text-alquimia-muted">
                                        {isPercentage ? "%" : offerDraft.currencyCode || "BOB"}
                                    </span>
                                </div>
                            </label>
                        )}

                        {isSalePrice && (
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Precio promocional*
                                </span>

                                <div className="mt-2 flex h-10 items-center rounded-md border border-alquimia-border bg-alquimia-white px-3">
                                    <input
                                        type="number"
                                        min={0}
                                        value={offerDraft.salePrice ?? ""}
                                        onChange={(event) =>
                                            onOfferChange(
                                                "salePrice",
                                                event.target.value === ""
                                                    ? 0
                                                    : Number(event.target.value),
                                            )
                                        }
                                        className="h-full flex-1 bg-transparent text-[13px] text-alquimia-black outline-none"
                                    />

                                    <span className="text-[12px] font-medium text-alquimia-muted">
                                        {offerDraft.currencyCode || "BOB"}
                                    </span>
                                </div>
                            </label>
                        )}

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Moneda
                            </span>

                            <input
                                type="text"
                                maxLength={3}
                                value={offerDraft.currencyCode ?? "BOB"}
                                onChange={(event) =>
                                    onOfferChange("currencyCode", event.target.value.toUpperCase())
                                }
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />

                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                Por ahora se usa BOB.
                            </p>
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Fecha de inicio
                            </span>

                            <input
                                type="datetime-local"
                                value={offerDraft.startsAt ?? ""}
                                onChange={(event) => onOfferChange("startsAt", event.target.value)}
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Fecha de finalización
                            </span>

                            <input
                                type="datetime-local"
                                value={offerDraft.endsAt ?? ""}
                                onChange={(event) => onOfferChange("endsAt", event.target.value)}
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Orden de prioridad
                            </span>

                            <input
                                type="number"
                                min={0}
                                value={offerDraft.priority ?? 0}
                                onChange={(event) =>
                                    onOfferChange(
                                        "priority",
                                        event.target.value === ""
                                            ? 0
                                            : Number(event.target.value),
                                    )
                                }
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />

                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                Si hay varias promociones, la prioridad ayuda a decidir cuál mostrar primero.
                            </p>
                        </label>

                        <label className="flex items-start gap-2">
                            <input
                                type="checkbox"
                                checked={Boolean(offerDraft.isActive)}
                                onChange={(event) =>
                                    onOfferChange("isActive", event.target.checked)
                                }
                                className="mt-1 h-4 w-4 rounded border-alquimia-border"
                            />

                            <span className="text-[13px] font-medium text-alquimia-black">
                                Promoción activa
                                <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                                    Si está apagada, queda guardada pero no se debería aplicar.
                                </span>
                            </span>
                        </label>
                    </div>

                    <div className="mt-5 flex justify-end">
                        <button
                            type="button"
                            onClick={onSaveOffer}
                            disabled={isSaving}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Plus size={15} />
                            {editingOfferId ? "Actualizar promoción" : "Agregar promoción"}
                        </button>
                    </div>

                    <div className="mt-6 overflow-hidden rounded-xl border border-alquimia-border">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-alquimia-border bg-alquimia-soft">
                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Promoción
                                    </th>
                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Tipo
                                    </th>
                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Valor
                                    </th>
                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Vigencia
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
                                {offers.map((offer) => (
                                    <tr
                                        key={offer.id}
                                        className="border-b border-alquimia-border transition hover:bg-alquimia-cream/40"
                                    >
                                        <td className="px-4 py-3">
                                            <p className="font-semibold text-alquimia-black">
                                                {offer.name}
                                            </p>

                                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                                {offer.variantName
                                                    ? `Presentación: ${offer.variantName}`
                                                    : "Producto completo"}
                                            </p>
                                        </td>

                                        <td className="px-4 py-3 text-[13px] font-medium text-alquimia-black">
                                            {offerTypeLabels[offer.offerType]}
                                        </td>

                                        <td className="px-4 py-3 text-[13px] font-semibold text-alquimia-black">
                                            {formatOfferValue(offer)}
                                        </td>

                                        <td className="px-4 py-3 text-[12px] leading-5 text-alquimia-muted">
                                            <p>{formatDate(offer.startsAt)}</p>
                                            <p>{formatDate(offer.endsAt)}</p>
                                        </td>

                                        <td className="px-4 py-3">
                                            <span
                                                className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                                                    offer.isActive
                                                        ? "bg-alquimia-success/10 text-alquimia-success"
                                                        : "bg-alquimia-muted/10 text-alquimia-muted"
                                                }`}
                                            >
                                                {offer.isActive ? "Activa" : "Inactiva"}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() => onEditOffer(offer)}
                                                    disabled={isSaving}
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <Edit2 size={14} />
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => onDeleteOffer(offer.id)}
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

                                {offers.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-8 text-center text-sm font-medium text-alquimia-muted"
                                        >
                                            No hay promociones registradas.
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