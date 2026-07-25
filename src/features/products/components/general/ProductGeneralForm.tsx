import { DollarSign, Package, Settings2, Type } from "lucide-react";
import { useState } from "react";
import type {
  ProductCategoryOption,
  ProductLanguage,
  ProductPayload,
  ProductProducerOption,
} from "../../types/product.types";

interface ProductGeneralFormProps {
  draft: ProductPayload;
  categories: ProductCategoryOption[];
  producers: ProductProducerOption[];
  language: ProductLanguage;
  disabled?: boolean;
  onDraftChange: <K extends keyof ProductPayload>(
    field: K,
    value: ProductPayload[K],
  ) => void;
  onLocalizedChange: (
    field: "slug" | "name" | "shortDescription" | "description" | "content",
    language: ProductLanguage,
    value: string,
  ) => void;
}

const inputClassName =
  "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";

const textareaClassName =
  "mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";

const languageLabels: Record<ProductLanguage, string> = {
  en: "inglés",
  es: "español",
};

function sanitizeMoneyInput(value: string) {
  const normalized = value.replace(",", ".").replace(/[^0-9.]/g, "");
  const [integerPart = "", ...decimalParts] = normalized.split(".");
  const decimals = decimalParts.join("").slice(0, 2);

  if (normalized.startsWith(".")) {
    return decimals ? `0.${decimals}` : "0.";
  }

  return decimalParts.length > 0
    ? `${integerPart}.${decimals}`
    : integerPart;
}

function normalizeMoneyInput(value: string) {
  if (!value.trim()) {
    return "";
  }

  const numericValue = Number(value.replace(",", "."));

  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return "";
  }

  return numericValue.toFixed(2);
}

function SectionTitle({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Type;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-alquimia-gold/10 text-alquimia-gold">
        <Icon size={17} />
      </div>

      <div>
        <h2 className="text-[15px] font-semibold text-alquimia-black">
          {title}
        </h2>
        <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
          {description}
        </p>
      </div>
    </div>
  );
}

export function ProductGeneralForm({
  draft,
  categories,
  producers,
  language,
  disabled = false,
  onDraftChange,
  onLocalizedChange,
}: ProductGeneralFormProps) {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const languageLabel = languageLabels[language];
  const isEnglish = language === "en";

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
          <SectionTitle
            icon={Type}
            title="Contenido del producto"
            description={`Estás editando el contenido en ${languageLabel}. Los dos idiomas se guardan por separado.`}
          />

          {!isEnglish && (
            <div className="mb-5 rounded-lg border border-alquimia-gold/25 bg-alquimia-gold/5 px-4 py-3 text-[12px] leading-5 text-alquimia-muted">
              La traducción en español es opcional. El nombre base en inglés
              debe completarse antes de guardar el producto.
            </div>
          )}

          <div className="space-y-4">
            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Nombre del producto{isEnglish ? "*" : ""}
              </span>
              <input
                type="text"
                value={draft.name[language]}
                onChange={(event) =>
                  onLocalizedChange("name", language, event.target.value)
                }
                placeholder={
                  isEnglish ? "Ejemplo: Geisha Coffee" : "Ejemplo: Café Geisha"
                }
                maxLength={200}
                disabled={disabled}
                className={inputClassName}
              />
            </label>

            {isAdvancedOpen && (
              <label className="block rounded-lg border border-alquimia-border bg-alquimia-soft/50 p-4">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Dirección web del producto
                </span>
                <input
                  type="text"
                  value={draft.slug[language]}
                  onChange={(event) =>
                    onLocalizedChange("slug", language, event.target.value)
                  }
                  placeholder={isEnglish ? "geisha-coffee" : "cafe-geisha"}
                  maxLength={150}
                  disabled={disabled}
                  className={inputClassName}
                />
                <p className="mt-1 text-[12px] text-alquimia-muted">
                  Se completa desde el nombre. Cámbiala solo si necesitas una
                  dirección diferente.
                </p>
              </label>
            )}

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Resumen para tarjetas
              </span>
              <input
                type="text"
                value={draft.shortDescription[language]}
                onChange={(event) =>
                  onLocalizedChange(
                    "shortDescription",
                    language,
                    event.target.value,
                  )
                }
                placeholder="Texto corto para listados y tarjetas."
                maxLength={500}
                disabled={disabled}
                className={inputClassName}
              />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Descripción principal
              </span>
              <textarea
                value={draft.description[language]}
                onChange={(event) =>
                  onLocalizedChange("description", language, event.target.value)
                }
                rows={5}
                placeholder="Describe el producto de forma clara para el cliente."
                disabled={disabled}
                className={textareaClassName}
              />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-alquimia-black">
                Información adicional
              </span>
              <textarea
                value={draft.content[language]}
                onChange={(event) =>
                  onLocalizedChange("content", language, event.target.value)
                }
                rows={6}
                placeholder="Agrega proceso, preparación, notas, historia u otros detalles."
                disabled={disabled}
                className={textareaClassName}
              />
            </label>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
            <SectionTitle
              icon={Settings2}
              title="Datos generales"
              description="Clasificación y datos internos del producto."
            />

            <div className="space-y-4">
              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Categoría principal*
                </span>
                <select
                  value={draft.primaryCategoryId}
                  onChange={(event) =>
                    onDraftChange("primaryCategoryId", event.target.value)
                  }
                  disabled={disabled}
                  className={inputClassName}
                >
                  <option value="">Seleccionar categoría</option>
                  {categories.map((category) => {
                    const isSelected = category.id === draft.primaryCategoryId;
                    const unavailable =
                      (!category.isActive || !category.isVisible) &&
                      !isSelected;

                    return (
                      <option
                        key={category.id}
                        value={category.id}
                        disabled={unavailable}
                      >
                        {category.parentName
                          ? `${category.parentName} / ${category.name}`
                          : category.name}
                        {!category.isActive ? " (inactiva)" : ""}
                      </option>
                    );
                  })}
                </select>
              </label>

              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Productor
                </span>
                <select
                  value={draft.producerId}
                  onChange={(event) =>
                    onDraftChange("producerId", event.target.value)
                  }
                  disabled={disabled}
                  className={inputClassName}
                >
                  <option value="">Sin productor</option>
                  {producers.map((producer) => {
                    const isSelected = producer.id === draft.producerId;
                    const unavailable =
                      (!producer.isActive || !producer.isPublished) &&
                      !isSelected;

                    return (
                      <option
                        key={producer.id}
                        value={producer.id}
                        disabled={unavailable}
                      >
                        {producer.name}
                        {!producer.isActive || !producer.isPublished
                          ? " (no disponible)"
                          : ""}
                      </option>
                    );
                  })}
                </select>
              </label>

              {isAdvancedOpen && (
                <label className="block rounded-lg border border-alquimia-border bg-alquimia-soft/50 p-3">
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Código interno (SKU)
                  </span>
                  <input
                    type="text"
                    value={draft.sku}
                    onChange={(event) =>
                      onDraftChange("sku", event.target.value.toUpperCase())
                    }
                    placeholder="Se crea al guardar"
                    maxLength={100}
                    disabled={disabled}
                    className={inputClassName}
                  />
                  <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                    El sistema crea este código automáticamente. Puedes
                    cambiarlo si Alquimia usa uno propio.
                  </p>
                </label>
              )}

              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Tipo de producto
                </span>
                <select
                  value={draft.productType}
                  onChange={(event) =>
                    onDraftChange(
                      "productType",
                      event.target.value as ProductPayload["productType"],
                    )
                  }
                  disabled={disabled}
                  className={inputClassName}
                >
                  <option value="STANDARD">Producto simple</option>
                  <option value="VARIABLE">Producto con presentaciones</option>
                </select>
                <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                  {draft.productType === "VARIABLE"
                    ? "Úsalo cuando tendrá tamaños o formatos con precio o stock propios. Después de guardar podrás crearlos en Presentaciones."
                    : "Úsalo cuando se vende de una sola forma. En este caso no necesita presentaciones y utiliza el precio y stock principales."}
                </p>
              </label>

              <button
                type="button"
                onClick={() => setIsAdvancedOpen((current) => !current)}
                disabled={disabled}
                className="w-full rounded-lg border border-alquimia-border px-3 py-2 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAdvancedOpen
                  ? "Ocultar opciones avanzadas"
                  : "Mostrar opciones avanzadas"}
              </button>
            </div>
          </section>

          <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
            <SectionTitle
              icon={Package}
              title="Publicación"
              description="Controla cómo se ordena y destaca en la tienda."
            />

            <div className="space-y-4">
              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Orden de visualización
                </span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={draft.displayOrder}
                  onChange={(event) =>
                    onDraftChange("displayOrder", event.target.value)
                  }
                  disabled={disabled}
                  className={inputClassName}
                />
              </label>

              <label className="flex items-start gap-3 rounded-lg border border-alquimia-border bg-alquimia-soft px-4 py-3">
                <input
                  type="checkbox"
                  checked={draft.isFeatured}
                  onChange={(event) =>
                    onDraftChange("isFeatured", event.target.checked)
                  }
                  disabled={disabled}
                  className="mt-0.5 h-4 w-4 accent-alquimia-black"
                />
                <span>
                  <span className="block text-[13px] font-medium text-alquimia-black">
                    Producto destacado
                  </span>
                  <span className="mt-1 block text-[12px] leading-5 text-alquimia-muted">
                    Permite mostrarlo en espacios principales de la tienda.
                  </span>
                </span>
              </label>
            </div>
          </section>
        </aside>
      </div>

      <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
        <SectionTitle
          icon={DollarSign}
          title="Precio e inventario"
          description="Define precios, existencias y datos físicos del producto."
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="block">
            <span className="text-[13px] font-medium text-alquimia-black">
              Precio regular*
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={draft.regularPrice}
              onChange={(event) =>
                onDraftChange(
                  "regularPrice",
                  sanitizeMoneyInput(event.target.value),
                )
              }
              onBlur={() =>
                onDraftChange(
                  "regularPrice",
                  normalizeMoneyInput(draft.regularPrice),
                )
              }
              placeholder="0.00"
              disabled={disabled}
              className={inputClassName}
            />
          </label>

          <label className="block">
            <span className="text-[13px] font-medium text-alquimia-black">
              Precio comparativo
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={draft.compareAtPrice}
              onChange={(event) =>
                onDraftChange(
                  "compareAtPrice",
                  sanitizeMoneyInput(event.target.value),
                )
              }
              onBlur={() =>
                onDraftChange(
                  "compareAtPrice",
                  normalizeMoneyInput(draft.compareAtPrice),
                )
              }
              placeholder="0.00"
              disabled={disabled}
              className={inputClassName}
            />
          </label>

          <label className="block">
            <span className="text-[13px] font-medium text-alquimia-black">
              Precio de costo
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={draft.costPrice}
              onChange={(event) =>
                onDraftChange(
                  "costPrice",
                  sanitizeMoneyInput(event.target.value),
                )
              }
              onBlur={() =>
                onDraftChange(
                  "costPrice",
                  normalizeMoneyInput(draft.costPrice),
                )
              }
              placeholder="0.00"
              disabled={disabled}
              className={inputClassName}
            />
          </label>

          <label className="block">
            <span className="text-[13px] font-medium text-alquimia-black">
              Moneda
            </span>
            <input
              type="text"
              value={draft.currencyCode}
              onChange={(event) =>
                onDraftChange("currencyCode", event.target.value.toUpperCase())
              }
              placeholder="BOB"
              maxLength={3}
              disabled={disabled}
              className={inputClassName}
            />
          </label>

          <label className="block">
            <span className="text-[13px] font-medium text-alquimia-black">
              Cantidad disponible
            </span>
            <input
              type="number"
              min="0"
              step="1"
              value={draft.inventoryQuantity}
              onChange={(event) =>
                onDraftChange("inventoryQuantity", event.target.value)
              }
              disabled={disabled || !draft.trackInventory}
              className={inputClassName}
            />
          </label>

          <label className="block">
            <span className="text-[13px] font-medium text-alquimia-black">
              Peso en gramos
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={draft.weightGrams}
              onChange={(event) =>
                onDraftChange("weightGrams", event.target.value)
              }
              placeholder="Ejemplo: 250"
              disabled={disabled}
              className={inputClassName}
            />
          </label>

          <label className="flex items-start gap-3 rounded-lg border border-alquimia-border bg-alquimia-soft px-4 py-3 sm:mt-[26px]">
            <input
              type="checkbox"
              checked={draft.trackInventory}
              onChange={(event) =>
                onDraftChange("trackInventory", event.target.checked)
              }
              disabled={disabled}
              className="mt-0.5 h-4 w-4 accent-alquimia-black"
            />
            <span>
              <span className="block text-[13px] font-medium text-alquimia-black">
                Controlar inventario
              </span>
              <span className="mt-1 block text-[12px] leading-5 text-alquimia-muted">
                Descuenta existencias con cada venta.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-lg border border-alquimia-border bg-alquimia-soft px-4 py-3 sm:mt-[26px]">
            <input
              type="checkbox"
              checked={draft.allowBackorder}
              onChange={(event) =>
                onDraftChange("allowBackorder", event.target.checked)
              }
              disabled={disabled}
              className="mt-0.5 h-4 w-4 accent-alquimia-black"
            />
            <span>
              <span className="block text-[13px] font-medium text-alquimia-black">
                Permitir pedidos sin stock
              </span>
              <span className="mt-1 block text-[12px] leading-5 text-alquimia-muted">
                Acepta compras aunque la existencia llegue a cero.
              </span>
            </span>
          </label>
        </div>
      </section>
    </div>
  );
}
