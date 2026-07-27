import { Award, LoaderCircle, Save, Sparkles } from "lucide-react";
import type { ProductRewardPointsResponse } from "../../types/product.types";

interface ProductLoyaltySectionProps {
  isCreating: boolean;
  loyaltyConfiguration: ProductRewardPointsResponse | null;
  productRewardPointsDraft: string;
  variantRewardPointsDrafts: Record<string, string>;
  isLoadingLoyalty: boolean;
  isSavingProductRewardPoints: boolean;
  savingVariantRewardPointsId: string | null;
  onProductRewardPointsChange: (value: string) => void;
  onVariantRewardPointsChange: (variantId: string, value: string) => void;
  onSaveProductRewardPoints: () => void;
  onSaveVariantRewardPoints: (variantId: string) => void;
}

const inputClassName =
  "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";

function getPreviewPoints(value: string, fallback: number) {
  const cleanValue = value.trim();

  if (!cleanValue) {
    return fallback;
  }

  const numericValue = Number(cleanValue);
  return Number.isInteger(numericValue) && numericValue >= 0
    ? numericValue
    : fallback;
}

export function ProductLoyaltySection({
  isCreating,
  loyaltyConfiguration,
  productRewardPointsDraft,
  variantRewardPointsDrafts,
  isLoadingLoyalty,
  isSavingProductRewardPoints,
  savingVariantRewardPointsId,
  onProductRewardPointsChange,
  onVariantRewardPointsChange,
  onSaveProductRewardPoints,
  onSaveVariantRewardPoints,
}: ProductLoyaltySectionProps) {
  const isActionBusy =
    isSavingProductRewardPoints || savingVariantRewardPointsId !== null;
  const productPoints = getPreviewPoints(productRewardPointsDraft, 0);

  return (
    <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-alquimia-gold/10 text-alquimia-gold">
          <Award size={19} />
        </div>

        <div>
          <h2 className="text-[15px] font-semibold text-alquimia-black">
            Puntos por compra
          </h2>

          <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
            Configura cuántos puntos gana el cliente al comprar este producto o
            una de sus presentaciones.
          </p>
        </div>
      </div>

      {isCreating ? (
        <div className="mt-5 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
          Guarda primero el producto para poder configurar sus puntos.
        </div>
      ) : isLoadingLoyalty ? (
        <div className="mt-5 flex min-h-32 items-center justify-center gap-2 text-[13px] text-alquimia-muted">
          <LoaderCircle size={17} className="animate-spin" />
          Cargando puntos...
        </div>
      ) : !loyaltyConfiguration ? (
        <div className="mt-5 rounded-xl border border-dashed border-red-200 bg-red-50 px-4 py-5 text-center text-[13px] text-red-700">
          No se pudo cargar la configuración de puntos del producto.
        </div>
      ) : (
        <>
          <div className="mt-5 rounded-xl border border-alquimia-border bg-alquimia-soft/60 p-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-alquimia-gold" />
                  <h3 className="text-[14px] font-semibold text-alquimia-black">
                    Puntos generales del producto
                  </h3>
                </div>

                <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                  Las presentaciones que no tengan puntos propios heredarán
                  automáticamente esta cantidad.
                </p>
              </div>

              <div className="grid w-full gap-3 sm:grid-cols-[minmax(0,180px)_auto] sm:items-end lg:w-auto">
                <label className="block">
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Puntos por compra*
                  </span>

                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={productRewardPointsDraft}
                    onChange={(event) =>
                      onProductRewardPointsChange(event.target.value)
                    }
                    disabled={isActionBusy}
                    className={inputClassName}
                  />
                </label>

                <button
                  type="button"
                  onClick={onSaveProductRewardPoints}
                  disabled={isActionBusy}
                  className="flex h-10 items-center justify-center gap-2 rounded-md bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSavingProductRewardPoints ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  Guardar puntos
                </button>
              </div>
            </div>

            <div className="mt-4 border-t border-alquimia-border pt-3 text-[12px] text-alquimia-muted">
              El cliente recibirá{" "}
              <strong className="text-alquimia-black">
                {productPoints} puntos
              </strong>{" "}
              por este producto cuando no se elija una presentación con puntos
              propios.
            </div>
          </div>

          <div className="mt-5 border-t border-alquimia-border pt-5">
            <div>
              <h3 className="text-[14px] font-semibold text-alquimia-black">
                Puntos por presentación
              </h3>

              <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                Deja el campo vacío para heredar los puntos generales del
                producto.
              </p>
            </div>

            {loyaltyConfiguration.variants.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center">
                <p className="text-[13px] font-medium text-alquimia-black">
                  Este producto todavía no tiene presentaciones.
                </p>
                <p className="mx-auto mt-2 max-w-2xl text-[12px] leading-5 text-alquimia-muted">
                  Si se vende de una sola forma, esto es normal y solo se usan los
                  puntos generales de arriba. Si tendrá tamaños o formatos
                  diferentes, ve a Información, selecciona “Producto con
                  presentaciones”, guarda y créalos en la pestaña Presentaciones.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {loyaltyConfiguration.variants.map((variant) => {
                  const draft =
                    variantRewardPointsDrafts[variant.variantId] ?? "";
                  const isInheriting = !draft.trim();
                  const isSaving =
                    savingVariantRewardPointsId === variant.variantId;
                  const previewPoints = isInheriting
                    ? productPoints
                    : getPreviewPoints(draft, variant.effectiveRewardPoints);

                  return (
                    <article
                      key={variant.variantId}
                      className="rounded-xl border border-alquimia-border bg-alquimia-white p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="truncate text-[14px] font-semibold text-alquimia-black">
                            {variant.name || "Presentación sin nombre"}
                          </h4>

                          <p className="mt-1 truncate text-[12px] text-alquimia-muted">
                            {variant.sku || "Sin SKU"}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                          {variant.isDefault && (
                            <span className="rounded-full bg-alquimia-gold/10 px-2.5 py-1 text-[10px] font-semibold text-alquimia-gold">
                              Principal
                            </span>
                          )}

                          {!variant.isActive && (
                            <span className="rounded-full bg-alquimia-soft px-2.5 py-1 text-[10px] font-semibold text-alquimia-muted">
                              Inactiva
                            </span>
                          )}
                        </div>
                      </div>

                      <label className="mt-4 block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                          Puntos propios
                        </span>

                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={draft}
                          placeholder={`Hereda ${productPoints}`}
                          onChange={(event) =>
                            onVariantRewardPointsChange(
                              variant.variantId,
                              event.target.value,
                            )
                          }
                          disabled={isActionBusy}
                          className={inputClassName}
                        />
                      </label>

                      <div className="mt-3 flex items-center justify-between gap-3 text-[11px]">
                        <span
                          className={`rounded-full px-2.5 py-1 font-semibold ${
                            isInheriting
                              ? "bg-alquimia-soft text-alquimia-muted"
                              : "bg-alquimia-gold/10 text-alquimia-gold"
                          }`}
                        >
                          {isInheriting
                            ? "Hereda del producto"
                            : "Puntos propios"}
                        </span>

                        <span className="text-right text-alquimia-muted">
                          Efectivos: {previewPoints}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onSaveVariantRewardPoints(variant.variantId)
                        }
                        disabled={isActionBusy}
                        className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-md border border-alquimia-border px-3 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSaving ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        Guardar presentación
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
