import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type {
  JsonValue,
  ProductLanguage,
  ProductVariantPayload,
  ProductVariantResponse,
} from "../../types/product.types";

interface ProductVariantsSectionProps {
  isCreating: boolean;
  language: ProductLanguage;
  variants: ProductVariantResponse[];
  variantDraft: ProductVariantPayload;
  editingVariantId: string | null;
  isLoadingVariants: boolean;
  isSavingVariant: boolean;
  deletingVariantId: string | null;
  onVariantChange: <K extends keyof ProductVariantPayload>(
    field: K,
    value: ProductVariantPayload[K],
  ) => void;
  onVariantNameChange: (language: ProductLanguage, value: string) => void;
  onVariantOptionChange: (field: string, value: JsonValue) => void;
  onRemoveVariantOption: (field: string) => void;
  onEditVariant: (variant: ProductVariantResponse) => void;
  onSaveVariant: () => void;
  onDeleteVariant: (variantId: string) => void;
  onCancelVariantEdit: () => void;
}

const inputClassName =
  "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";

function formatOptionValue(value: JsonValue) {
  if (typeof value === "string") {
    return value;
  }

  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
}

function parseOptionValue(value: string): JsonValue {
  const cleanValue = value.trim();

  if (!cleanValue) {
    return "";
  }

  try {
    return JSON.parse(cleanValue) as JsonValue;
  } catch {
    return value;
  }
}

function getVariantName(
  variant: ProductVariantResponse,
  language: ProductLanguage,
) {
  if (language === "en") {
    return variant.name || "Sin nombre";
  }

  return (
    variant.translations?.find(
      (translation) => translation.languageCode.toLowerCase() === "es",
    )?.name ||
    variant.name ||
    "Sin nombre"
  );
}

function getVariantOptions(variant: ProductVariantResponse) {
  const optionEntries = Object.entries(variant.optionValues ?? {});

  if (optionEntries.length === 0) {
    return "Sin opciones adicionales";
  }

  return optionEntries
    .map(([key, value]) => `${key}: ${formatOptionValue(value)}`)
    .join(" · ");
}

function formatVariantPrice(variant: ProductVariantResponse) {
  if (variant.regularPrice === null || variant.regularPrice === undefined) {
    return "Hereda el precio del producto";
  }

  return `${variant.regularPrice.toFixed(2)} ${variant.currencyCode || "BOB"}`;
}

export function ProductVariantsSection({
  isCreating,
  language,
  variants,
  variantDraft,
  editingVariantId,
  isLoadingVariants,
  isSavingVariant,
  deletingVariantId,
  onVariantChange,
  onVariantNameChange,
  onVariantOptionChange,
  onRemoveVariantOption,
  onEditVariant,
  onSaveVariant,
  onDeleteVariant,
  onCancelVariantEdit,
}: ProductVariantsSectionProps) {
  const [newOptionKey, setNewOptionKey] = useState("");
  const [newOptionValue, setNewOptionValue] = useState("");
  const isFormBusy = isLoadingVariants || isSavingVariant;
  const isActionBusy = isFormBusy || deletingVariantId !== null;
  const optionEntries = Object.entries(variantDraft.optionValues);

  function handleAddOption() {
    const cleanKey = newOptionKey.trim();

    if (!cleanKey || !newOptionValue.trim() || isFormBusy) {
      return;
    }

    onVariantOptionChange(cleanKey, parseOptionValue(newOptionValue));
    setNewOptionKey("");
    setNewOptionValue("");
  }

  return (
    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-alquimia-black">
            Presentaciones del producto
          </h2>

          <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
            Crea tamaños, formatos o preparaciones con precio e inventario
            propios.
          </p>
        </div>

        {editingVariantId && (
          <button
            type="button"
            onClick={onCancelVariantEdit}
            disabled={isFormBusy}
            className="text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar edición
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-3 rounded-xl border border-alquimia-gold/20 bg-alquimia-gold/5 p-4 md:grid-cols-2">
        <div>
          <p className="text-[12px] font-semibold text-alquimia-black">
            ¿Qué es una presentación?
          </p>
          <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
            Es una forma fija de vender el mismo producto y puede tener precio y
            stock propios. Ejemplos: Porción individual, Tarta completa o Bolsa
            de 500 g.
          </p>
        </div>

        <div>
          <p className="text-[12px] font-semibold text-alquimia-black">
            No es lo mismo que una opción
          </p>
          <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
            Leche, toppings, extras o agregados que el cliente elige al comprar
            se configuran en la pestaña Opciones.
          </p>
        </div>
      </div>

      {isCreating ? (
        <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
          Guarda primero el producto para poder agregar presentaciones.
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
            <label className="block lg:col-span-2 xl:col-span-4">
              <span className="text-[13px] font-medium text-alquimia-black">
                Nombre de la presentación
                {language === "en" ? "*" : ""}
              </span>

              <input
                type="text"
                value={variantDraft.name[language]}
                onChange={(event) =>
                  onVariantNameChange(language, event.target.value)
                }
                disabled={isFormBusy}
                maxLength={200}
                placeholder={
                  language === "en"
                    ? "Example: Individual slice"
                    : "Ejemplo: Porción individual"
                }
                className={inputClassName}
              />
              {language === "es" && (
                <p className="mt-1 text-[12px] text-alquimia-muted">
                  El nombre base en inglés debe existir antes de guardar la
                  traducción.
                </p>
              )}
            </label>

            <label className="block lg:col-span-1 xl:col-span-2">
              <span className="text-[13px] font-medium text-alquimia-black">
                Código de presentación (SKU)
              </span>

              <input
                type="text"
                value={variantDraft.sku}
                onChange={(event) =>
                  onVariantChange("sku", event.target.value.toUpperCase())
                }
                disabled={isFormBusy}
                maxLength={100}
                placeholder="Se genera automáticamente, pero puedes cambiarlo"
                className={inputClassName}
              />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Moneda
              </span>

              <input
                type="text"
                value={variantDraft.currencyCode}
                onChange={(event) =>
                  onVariantChange(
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
                Orden
              </span>

              <input
                type="number"
                min={0}
                step={1}
                value={variantDraft.displayOrder}
                onChange={(event) =>
                  onVariantChange("displayOrder", event.target.value)
                }
                disabled={isFormBusy}
                className={inputClassName}
              />
            </label>

            <label className="block lg:col-span-1 xl:col-span-2">
              <span className="text-[13px] font-medium text-alquimia-black">
                Precio propio
              </span>

              <div className="mt-2 flex h-10 items-center rounded-md border border-alquimia-border bg-alquimia-white px-3 focus-within:border-alquimia-black">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={variantDraft.regularPrice}
                  onChange={(event) =>
                    onVariantChange("regularPrice", event.target.value)
                  }
                  disabled={isFormBusy}
                  placeholder="Vacío para heredar"
                  className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-alquimia-black outline-none disabled:cursor-not-allowed"
                />

                <span className="ml-2 text-[12px] font-medium text-alquimia-muted">
                  {variantDraft.currencyCode || "BOB"}
                </span>
              </div>

              <p className="mt-1 text-[12px] text-alquimia-muted">
                Déjalo vacío para usar el precio principal del producto.
              </p>
            </label>

            <label className="block lg:col-span-1 xl:col-span-2">
              <span className="text-[13px] font-medium text-alquimia-black">
                Precio comparativo
              </span>

              <div className="mt-2 flex h-10 items-center rounded-md border border-alquimia-border bg-alquimia-white px-3 focus-within:border-alquimia-black">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={variantDraft.compareAtPrice}
                  onChange={(event) =>
                    onVariantChange("compareAtPrice", event.target.value)
                  }
                  disabled={isFormBusy}
                  placeholder="Opcional"
                  className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-alquimia-black outline-none disabled:cursor-not-allowed"
                />

                <span className="ml-2 text-[12px] font-medium text-alquimia-muted">
                  {variantDraft.currencyCode || "BOB"}
                </span>
              </div>
            </label>

            <label className="block lg:col-span-1 xl:col-span-2">
              <span className="text-[13px] font-medium text-alquimia-black">
                Cantidad disponible
              </span>

              <input
                type="number"
                min={0}
                step={1}
                value={variantDraft.inventoryQuantity}
                onChange={(event) =>
                  onVariantChange("inventoryQuantity", event.target.value)
                }
                disabled={isFormBusy || !variantDraft.trackInventory}
                className={inputClassName}
              />
            </label>
          </div>

          <div className="mt-5 rounded-xl border border-alquimia-border bg-alquimia-soft/50 px-4 py-4">
            <div>
              <p className="text-[13px] font-semibold text-alquimia-black">
                Detalles de la presentación
              </p>
              <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                Esta parte es opcional. Úsala solo para describir mejor la
                presentación, por ejemplo Tamaño: 250 g. No crea elecciones para
                el cliente.
              </p>
            </div>

            {optionEntries.length > 0 && (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {optionEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-alquimia-border bg-alquimia-white p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[12px] font-bold uppercase tracking-wide text-alquimia-muted">
                        {key}
                      </span>

                      <button
                        type="button"
                        onClick={() => onRemoveVariantOption(key)}
                        disabled={isFormBusy}
                        className="text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label={`Quitar opción ${key}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <textarea
                      value={formatOptionValue(value)}
                      onChange={(event) =>
                        onVariantOptionChange(
                          key,
                          parseOptionValue(event.target.value),
                        )
                      }
                      disabled={isFormBusy}
                      rows={2}
                      spellCheck={false}
                      className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-2 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto] md:items-end">
              <label className="block">
                <span className="text-[12px] font-medium text-alquimia-black">
                  Característica
                </span>
                <input
                  type="text"
                  value={newOptionKey}
                  onChange={(event) => setNewOptionKey(event.target.value)}
                  disabled={isFormBusy}
                  placeholder="Ejemplo: Tamaño"
                  className={inputClassName}
                />
              </label>

              <label className="block">
                <span className="text-[12px] font-medium text-alquimia-black">
                  Detalle
                </span>
                <input
                  type="text"
                  value={newOptionValue}
                  onChange={(event) => setNewOptionValue(event.target.value)}
                  disabled={isFormBusy}
                  placeholder="Ejemplo: 250 g"
                  className={inputClassName}
                />
              </label>

              <button
                type="button"
                onClick={handleAddOption}
                disabled={
                  isFormBusy || !newOptionKey.trim() || !newOptionValue.trim()
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-black px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-black hover:text-alquimia-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={14} />
                Agregar
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="flex items-start gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3">
              <input
                type="checkbox"
                checked={variantDraft.trackInventory}
                onChange={(event) =>
                  onVariantChange("trackInventory", event.target.checked)
                }
                disabled={isFormBusy}
                className="mt-1 h-4 w-4 rounded border-alquimia-border"
              />
              <span className="text-[13px] font-medium text-alquimia-black">
                Controlar stock
                <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                  Registra la cantidad disponible.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3">
              <input
                type="checkbox"
                checked={variantDraft.allowBackorder}
                onChange={(event) =>
                  onVariantChange("allowBackorder", event.target.checked)
                }
                disabled={isFormBusy}
                className="mt-1 h-4 w-4 rounded border-alquimia-border"
              />
              <span className="text-[13px] font-medium text-alquimia-black">
                Permitir sin stock
                <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                  Acepta pedidos aunque llegue a cero.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3">
              <input
                type="checkbox"
                checked={variantDraft.isDefault}
                onChange={(event) =>
                  onVariantChange("isDefault", event.target.checked)
                }
                disabled={isFormBusy}
                className="mt-1 h-4 w-4 rounded border-alquimia-border"
              />
              <span className="text-[13px] font-medium text-alquimia-black">
                Presentación principal
                <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                  Se mostrará seleccionada por defecto.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3">
              <input
                type="checkbox"
                checked={variantDraft.isActive}
                onChange={(event) =>
                  onVariantChange("isActive", event.target.checked)
                }
                disabled={isFormBusy}
                className="mt-1 h-4 w-4 rounded border-alquimia-border"
              />
              <span className="text-[13px] font-medium text-alquimia-black">
                Presentación activa
                <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                  Define si puede mostrarse y venderse.
                </span>
              </span>
            </label>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onSaveVariant}
              disabled={isFormBusy}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSavingVariant ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <Plus size={15} />
              )}
              {editingVariantId
                ? "Actualizar presentación"
                : "Agregar presentación"}
            </button>
          </div>

          <div className="mt-6">
            {isLoadingVariants ? (
              <div className="flex min-h-32 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-soft text-[13px] font-medium text-alquimia-muted">
                <LoaderCircle size={17} className="animate-spin" />
                Cargando presentaciones...
              </div>
            ) : variants.length === 0 ? (
              <div className="rounded-xl border border-alquimia-border bg-alquimia-soft px-4 py-8 text-center text-[13px] font-medium text-alquimia-muted">
                No hay presentaciones registradas.
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
                {variants.map((variant) => {
                  const isDeleting = deletingVariantId === variant.id;

                  return (
                    <article
                      key={variant.id}
                      className="rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-4 transition hover:border-alquimia-gold/60"
                    >
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                        <div className="min-w-0 xl:flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-[13px] font-semibold text-alquimia-black">
                              {getVariantName(variant, language)}
                            </p>

                            {variant.isDefault && (
                              <span className="rounded-full bg-alquimia-success/10 px-2.5 py-1 text-[11px] font-semibold text-alquimia-success">
                                Principal
                              </span>
                            )}

                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                variant.isActive
                                  ? "bg-alquimia-success/10 text-alquimia-success"
                                  : "bg-alquimia-muted/10 text-alquimia-muted"
                              }`}
                            >
                              {variant.isActive ? "Activa" : "Inactiva"}
                            </span>
                          </div>

                          <p className="mt-1 truncate text-[12px] text-alquimia-muted">
                            {variant.sku || "Sin SKU"}
                          </p>

                          <p className="mt-2 text-[12px] leading-5 text-alquimia-muted">
                            {getVariantOptions(variant)}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-[12px] xl:flex xl:items-center xl:gap-7">
                          <div>
                            <p className="text-alquimia-muted">Precio</p>
                            <p className="mt-1 font-semibold text-alquimia-black">
                              {formatVariantPrice(variant)}
                            </p>
                          </div>

                          <div>
                            <p className="text-alquimia-muted">Inventario</p>
                            <p className="mt-1 font-semibold text-alquimia-black">
                              {variant.trackInventory
                                ? variant.inventoryQuantity
                                : "Sin control"}
                            </p>
                          </div>

                          <div>
                            <p className="text-alquimia-muted">
                              Venta sin stock
                            </p>
                            <p className="mt-1 font-medium text-alquimia-black">
                              {variant.allowBackorder ? "Sí" : "No"}
                            </p>
                          </div>

                          <div>
                            <p className="text-alquimia-muted">Orden</p>
                            <p className="mt-1 font-medium text-alquimia-black">
                              {variant.displayOrder}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-4 border-t border-alquimia-border pt-3 xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0">
                          <button
                            type="button"
                            onClick={() => onEditVariant(variant)}
                            disabled={isActionBusy}
                            className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Pencil size={14} />
                            Editar
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteVariant(variant.id)}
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
