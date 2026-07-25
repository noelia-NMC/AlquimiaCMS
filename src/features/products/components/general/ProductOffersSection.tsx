import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import type {
  ProductLanguage,
  ProductOfferPayload,
  ProductOfferSummaryResponse,
  ProductOfferType,
  ProductVariantResponse,
} from "../../types/product.types";

interface ProductOffersSectionProps {
  isCreating: boolean;
  language: ProductLanguage;
  offers: ProductOfferSummaryResponse[];
  variants: ProductVariantResponse[];
  offerDraft: ProductOfferPayload;
  editingOfferId: string | null;
  isLoadingOffers: boolean;
  isLoadingOfferDetail: boolean;
  isSavingOffer: boolean;
  deletingOfferId: string | null;
  onOfferChange: <K extends keyof ProductOfferPayload>(
    field: K,
    value: ProductOfferPayload[K],
  ) => void;
  onOfferLocalizedChange: (
    field: "name" | "description",
    language: ProductLanguage,
    value: string,
  ) => void;
  onSaveOffer: () => void;
  onEditOffer: (offer: ProductOfferSummaryResponse) => void;
  onDeleteOffer: (offerId: string) => void;
  onCancelOfferEdit: () => void;
}

const offerTypeLabels: Record<ProductOfferType, string> = {
  PERCENTAGE: "Descuento porcentual",
  FIXED_AMOUNT: "Descuento por monto",
  SALE_PRICE: "Precio promocional",
};

const inputClassName =
  "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";

function getVariantLabel(variant: ProductVariantResponse) {
  const name = variant.name?.trim() || "Presentación sin nombre";
  return variant.sku ? `${name} · ${variant.sku}` : name;
}

function formatOfferValue(offer: ProductOfferSummaryResponse) {
  if (offer.offerType === "PERCENTAGE") {
    return `${offer.discountValue ?? 0} %`;
  }

  if (offer.offerType === "FIXED_AMOUNT") {
    return `${offer.discountValue ?? 0} ${offer.currencyCode ?? "BOB"}`;
  }

  return `${offer.salePrice ?? 0} ${offer.currencyCode ?? "BOB"}`;
}

function formatOfferDate(value: string | null) {
  if (!value) {
    return "Sin fecha";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha inválida";
  }

  return new Intl.DateTimeFormat("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function OfferStatus({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${
        isActive
          ? "bg-alquimia-success/10 text-alquimia-success"
          : "bg-alquimia-muted/10 text-alquimia-muted"
      }`}
    >
      {isActive ? "Activa" : "Inactiva"}
    </span>
  );
}

export function ProductOffersSection({
  isCreating,
  language,
  offers,
  variants,
  offerDraft,
  editingOfferId,
  isLoadingOffers,
  isLoadingOfferDetail,
  isSavingOffer,
  deletingOfferId,
  onOfferChange,
  onOfferLocalizedChange,
  onSaveOffer,
  onEditOffer,
  onDeleteOffer,
  onCancelOfferEdit,
}: ProductOffersSectionProps) {
  const isFormBusy = isLoadingOfferDetail || isSavingOffer;
  const isActionBusy = isFormBusy || deletingOfferId !== null;
  const usesDiscount = offerDraft.offerType !== "SALE_PRICE";
  const isPercentage = offerDraft.offerType === "PERCENTAGE";

  return (
    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-alquimia-black">
            Promociones y descuentos
          </h2>

          <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
            Crea una promoción para todo el producto o para una presentación.
          </p>
        </div>

        {editingOfferId && (
          <button
            type="button"
            onClick={onCancelOfferEdit}
            disabled={isFormBusy}
            className="text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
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
            <label className="block xl:col-span-4">
              <span className="text-[13px] font-medium text-alquimia-black">
                Nombre de la promoción
                {language === "en" ? "*" : ""}
              </span>

              <input
                type="text"
                value={offerDraft.name[language]}
                onChange={(event) =>
                  onOfferLocalizedChange("name", language, event.target.value)
                }
                disabled={isFormBusy}
                maxLength={150}
                placeholder={
                  language === "en"
                    ? "Example: Launch promotion"
                    : "Ejemplo: Promoción de lanzamiento"
                }
                className={inputClassName}
              />
              {language === "es" && (
                <p className="mt-1 text-[12px] text-alquimia-muted">
                  La promoción debe tener primero un nombre base en inglés.
                </p>
              )}
            </label>

            <label className="block lg:col-span-2 xl:col-span-4">
              <span className="text-[13px] font-medium text-alquimia-black">
                Descripción
              </span>

              <textarea
                value={offerDraft.description[language]}
                onChange={(event) =>
                  onOfferLocalizedChange(
                    "description",
                    language,
                    event.target.value,
                  )
                }
                disabled={isFormBusy}
                rows={3}
                placeholder={
                  language === "en"
                    ? "Promotion details in English."
                    : "Detalle de la promoción en español."
                }
                className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted"
              />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Aplicar a
              </span>

              <select
                value={offerDraft.variantId}
                onChange={(event) =>
                  onOfferChange("variantId", event.target.value)
                }
                disabled={isFormBusy}
                className={inputClassName}
              >
                <option value="">Producto completo</option>

                {variants.map((variant) => (
                  <option key={variant.id} value={variant.id}>
                    {getVariantLabel(variant)}
                  </option>
                ))}
              </select>

              {variants.length === 0 && (
                <p className="mt-1 text-[12px] text-alquimia-muted">
                  Este producto todavía no tiene presentaciones.
                </p>
              )}
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Tipo de promoción*
              </span>

              <select
                value={offerDraft.offerType}
                onChange={(event) =>
                  onOfferChange(
                    "offerType",
                    event.target.value as ProductOfferType,
                  )
                }
                disabled={isFormBusy}
                className={inputClassName}
              >
                <option value="PERCENTAGE">Porcentaje</option>
                <option value="FIXED_AMOUNT">Monto fijo</option>
                <option value="SALE_PRICE">Precio promocional</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                {usesDiscount
                  ? isPercentage
                    ? "Porcentaje de descuento*"
                    : "Monto de descuento*"
                  : "Precio promocional*"}
              </span>

              <div className="mt-2 flex h-10 items-center rounded-md border border-alquimia-border bg-alquimia-white px-3 focus-within:border-alquimia-black">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={
                    usesDiscount
                      ? offerDraft.discountValue
                      : offerDraft.salePrice
                  }
                  onChange={(event) =>
                    onOfferChange(
                      usesDiscount ? "discountValue" : "salePrice",
                      event.target.value,
                    )
                  }
                  disabled={isFormBusy}
                  className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-alquimia-black outline-none disabled:cursor-not-allowed"
                />

                <span className="ml-2 text-[12px] font-medium text-alquimia-muted">
                  {isPercentage ? "%" : offerDraft.currencyCode || "BOB"}
                </span>
              </div>
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Moneda
              </span>

              <input
                type="text"
                value={offerDraft.currencyCode}
                onChange={(event) =>
                  onOfferChange(
                    "currencyCode",
                    event.target.value.toUpperCase(),
                  )
                }
                disabled={isFormBusy}
                maxLength={3}
                placeholder="BOB"
                className={inputClassName}
              />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Fecha de inicio
              </span>

              <input
                type="datetime-local"
                value={offerDraft.startsAt}
                onChange={(event) =>
                  onOfferChange("startsAt", event.target.value)
                }
                disabled={isFormBusy}
                className={inputClassName}
              />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Fecha de finalización
              </span>

              <input
                type="datetime-local"
                value={offerDraft.endsAt}
                onChange={(event) =>
                  onOfferChange("endsAt", event.target.value)
                }
                disabled={isFormBusy}
                className={inputClassName}
              />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Orden de aplicación
              </span>

              <input
                type="number"
                min={0}
                step={1}
                value={offerDraft.priority}
                onChange={(event) =>
                  onOfferChange("priority", event.target.value)
                }
                disabled={isFormBusy}
                className={inputClassName}
              />
            </label>

            <label className="flex items-start gap-2 pt-1 xl:pt-8">
              <input
                type="checkbox"
                checked={offerDraft.isActive}
                onChange={(event) =>
                  onOfferChange("isActive", event.target.checked)
                }
                disabled={isFormBusy}
                className="mt-1 h-4 w-4 rounded border-alquimia-border disabled:cursor-not-allowed"
              />

              <span className="text-[13px] font-medium text-alquimia-black">
                Promoción activa
                <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                  Si la desactivas, seguirá guardada pero no se aplicará.
                </span>
              </span>
            </label>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onSaveOffer}
              disabled={isFormBusy}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSavingOffer ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <Plus size={15} />
              )}
              {editingOfferId ? "Actualizar promoción" : "Agregar promoción"}
            </button>
          </div>

          <div className="mt-6">
            {isLoadingOffers ? (
              <div className="flex min-h-32 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-soft text-[13px] font-medium text-alquimia-muted">
                <LoaderCircle size={17} className="animate-spin" />
                Cargando promociones...
              </div>
            ) : offers.length === 0 ? (
              <div className="rounded-xl border border-alquimia-border bg-alquimia-soft px-4 py-8 text-center text-[13px] font-medium text-alquimia-muted">
                No hay promociones registradas.
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
                {offers.map((offer) => {
                  const isDeleting = deletingOfferId === offer.id;

                  return (
                    <article
                      key={offer.id}
                      className="rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-4 transition hover:border-alquimia-gold/60"
                    >
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                        <div className="min-w-0 xl:flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-[13px] font-semibold text-alquimia-black">
                              {offer.name}
                            </p>
                            <OfferStatus isActive={offer.isActive} />
                          </div>

                          <p className="mt-1 text-[12px] text-alquimia-muted">
                            {offer.variantName
                              ? `Presentación: ${offer.variantName}`
                              : "Producto completo"}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-[12px] xl:flex xl:items-center xl:gap-7">
                          <div>
                            <p className="text-alquimia-muted">Tipo</p>
                            <p className="mt-1 font-semibold text-alquimia-black">
                              {offerTypeLabels[offer.offerType]}
                            </p>
                          </div>

                          <div>
                            <p className="text-alquimia-muted">Valor</p>
                            <p className="mt-1 font-semibold text-alquimia-black">
                              {formatOfferValue(offer)}
                            </p>
                          </div>

                          <div>
                            <p className="text-alquimia-muted">Inicio</p>
                            <p className="mt-1 font-medium text-alquimia-black">
                              {formatOfferDate(offer.startsAt)}
                            </p>
                          </div>

                          <div>
                            <p className="text-alquimia-muted">Fin</p>
                            <p className="mt-1 font-medium text-alquimia-black">
                              {formatOfferDate(offer.endsAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-4 border-t border-alquimia-border pt-3 xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0">
                          <button
                            type="button"
                            onClick={() => onEditOffer(offer)}
                            disabled={isActionBusy}
                            className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Pencil size={14} />
                            Editar
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteOffer(offer.id)}
                            disabled={isActionBusy}
                            className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isDeleting ? (
                              <LoaderCircle
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={14} />
                            )}
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
