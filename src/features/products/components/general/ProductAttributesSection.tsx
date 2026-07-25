import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import type {
  JsonValue,
  ProductAttributePayload,
  ProductAttributeSummaryResponse,
  ProductLanguage,
} from "../../types/product.types";

interface ProductAttributesSectionProps {
  isCreating: boolean;
  language: ProductLanguage;
  attributes: ProductAttributeSummaryResponse[];
  attributeDraft: ProductAttributePayload;
  editingAttributeId: string | null;
  isLoadingAttributes: boolean;
  isLoadingAttributeDetail: boolean;
  isSavingAttribute: boolean;
  deletingAttributeId: string | null;
  onAttributeChange: <K extends keyof ProductAttributePayload>(
    field: K,
    value: ProductAttributePayload[K],
  ) => void;
  onAttributeLocalizedChange: (
    field: "label" | "valueText" | "unit",
    language: ProductLanguage,
    value: string,
  ) => void;
  onEditAttribute: (attribute: ProductAttributeSummaryResponse) => void;
  onSaveAttribute: () => void;
  onDeleteAttribute: (attributeId: string) => void;
  onCancelAttributeEdit: () => void;
}

const languageLabels: Record<ProductLanguage, string> = {
  en: "inglés",
  es: "español",
};

const inputClassName =
  "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";

const textareaClassName =
  "mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";

function formatJsonValue(value: JsonValue) {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(String).join(", ");
  }

  try {
    return JSON.stringify(value);
  } catch {
    return "-";
  }
}

function formatAttributeValue(attribute: ProductAttributeSummaryResponse) {
  if (attribute.value === null || attribute.value === "") {
    return "Sin valor";
  }

  if (attribute.inputType === "BOOLEAN") {
    return attribute.value === true ? "Sí" : "No";
  }

  const formattedValue = formatJsonValue(attribute.value);
  return attribute.unit
    ? `${formattedValue} ${attribute.unit}`
    : formattedValue;
}

export function ProductAttributesSection({
  isCreating,
  language,
  attributes,
  attributeDraft,
  editingAttributeId,
  isLoadingAttributes,
  isLoadingAttributeDetail,
  isSavingAttribute,
  deletingAttributeId,
  onAttributeChange,
  onAttributeLocalizedChange,
  onEditAttribute,
  onSaveAttribute,
  onDeleteAttribute,
  onCancelAttributeEdit,
}: ProductAttributesSectionProps) {
  const isFormBusy = isLoadingAttributeDetail || isSavingAttribute;
  const isActionBusy = isFormBusy || deletingAttributeId !== null;
  const isEnglish = language === "en";

  return (
    <div className="space-y-5">
      <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-alquimia-black">
              Características del producto
            </h2>

            <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
              Agrega información útil como origen, porciones, conservación,
              intensidad o fecha.
            </p>
          </div>

          {editingAttributeId && (
            <button
              type="button"
              onClick={onCancelAttributeEdit}
              disabled={isFormBusy}
              className="text-left text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancelar edición
            </button>
          )}
        </div>

        {isCreating ? (
          <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
            Guarda primero el producto para poder agregar características.
          </div>
        ) : (
          <>
            <div className="mt-5 rounded-lg border border-alquimia-gold/20 bg-alquimia-gold/5 px-4 py-3 text-[12px] leading-5 text-alquimia-muted">
              Estás completando los textos en {languageLabels[language]}.
              {!isEnglish &&
                " La característica debe tener primero un nombre base en inglés."}
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="block md:col-span-2">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Nombre de la característica{isEnglish ? "*" : ""}
                </span>

                <input
                  type="text"
                  value={attributeDraft.label[language]}
                  onChange={(event) =>
                    onAttributeLocalizedChange(
                      "label",
                      language,
                      event.target.value,
                    )
                  }
                  disabled={isFormBusy}
                  maxLength={150}
                  placeholder={
                    isEnglish ? "Ejemplo: Storage" : "Ejemplo: Conservación"
                  }
                  className={inputClassName}
                />
              </label>

              {attributeDraft.inputType === "TEXT" && (
                <label className="block md:col-span-2">
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Información en {languageLabels[language]}
                  </span>

                  <input
                    type="text"
                    value={attributeDraft.valueText[language]}
                    onChange={(event) =>
                      onAttributeLocalizedChange(
                        "valueText",
                        language,
                        event.target.value,
                      )
                    }
                    disabled={isFormBusy}
                    placeholder={
                      isEnglish
                        ? "Example: Keep refrigerated"
                        : "Ejemplo: Mantener refrigerado"
                    }
                    className={inputClassName}
                  />
                </label>
              )}

              {attributeDraft.inputType === "NUMBER" && (
                <label className="block">
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Valor numérico
                  </span>

                  <input
                    type="number"
                    step="any"
                    value={attributeDraft.valueNumber}
                    onChange={(event) =>
                      onAttributeChange("valueNumber", event.target.value)
                    }
                    disabled={isFormBusy}
                    placeholder="Ejemplo: 8"
                    className={inputClassName}
                  />
                </label>
              )}

              {attributeDraft.inputType === "BOOLEAN" && (
                <label className="flex min-h-10 items-center gap-3 self-end rounded-md border border-alquimia-border bg-alquimia-soft px-3 py-2">
                  <input
                    type="checkbox"
                    checked={attributeDraft.valueBoolean}
                    onChange={(event) =>
                      onAttributeChange("valueBoolean", event.target.checked)
                    }
                    disabled={isFormBusy}
                    className="h-4 w-4 rounded border-alquimia-border"
                  />

                  <span className="text-[13px] font-medium text-alquimia-black">
                    Sí
                  </span>
                </label>
              )}

              {attributeDraft.inputType === "DATE" && (
                <label className="block">
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Fecha
                  </span>

                  <input
                    type="date"
                    value={attributeDraft.valueDate}
                    onChange={(event) =>
                      onAttributeChange("valueDate", event.target.value)
                    }
                    disabled={isFormBusy}
                    className={inputClassName}
                  />
                </label>
              )}

              {attributeDraft.inputType === "SELECT" && (
                <label className="block md:col-span-2">
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Opción elegida
                  </span>

                  <input
                    type="text"
                    value={attributeDraft.valueJson}
                    onChange={(event) =>
                      onAttributeChange("valueJson", event.target.value)
                    }
                    disabled={isFormBusy}
                    placeholder="Ejemplo: Refrigerado"
                    className={inputClassName}
                  />
                </label>
              )}

              {attributeDraft.inputType === "MULTISELECT" && (
                <label className="block md:col-span-2">
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Opciones elegidas
                  </span>

                  <textarea
                    value={attributeDraft.valueJson}
                    onChange={(event) =>
                      onAttributeChange("valueJson", event.target.value)
                    }
                    disabled={isFormBusy}
                    rows={4}
                    placeholder={"Chocolate\nFrutos rojos\nCaramelo"}
                    className={textareaClassName}
                  />
                  <p className="mt-1 text-[12px] text-alquimia-muted">
                    Escribe una opción por línea.
                  </p>
                </label>
              )}

              {attributeDraft.inputType === "JSON" && (
                <label className="block md:col-span-2">
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Información estructurada
                  </span>

                  <textarea
                    value={attributeDraft.valueJson}
                    onChange={(event) =>
                      onAttributeChange("valueJson", event.target.value)
                    }
                    disabled={isFormBusy}
                    rows={5}
                    spellCheck={false}
                    placeholder={'Ejemplo: {"intensity": 4}'}
                    className={`${textareaClassName} font-mono text-[12px]`}
                  />
                  <p className="mt-1 text-[12px] text-alquimia-muted">
                    Este formato pertenece a una característica creada
                    anteriormente.
                  </p>
                </label>
              )}

              {!["BOOLEAN", "DATE", "JSON", "SELECT", "MULTISELECT"].includes(
                attributeDraft.inputType,
              ) && (
                <label className="block">
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Unidad en {languageLabels[language]} (opcional)
                  </span>

                  <input
                    type="text"
                    value={attributeDraft.unit[language]}
                    onChange={(event) =>
                      onAttributeLocalizedChange(
                        "unit",
                        language,
                        event.target.value,
                      )
                    }
                    disabled={isFormBusy}
                    maxLength={50}
                    placeholder="Ejemplo: porciones"
                    className={inputClassName}
                  />
                </label>
              )}

              <label className="flex min-h-10 items-center gap-3 self-end rounded-md border border-alquimia-border bg-alquimia-soft px-3 py-2">
                <input
                  type="checkbox"
                  checked={attributeDraft.isVisible}
                  onChange={(event) =>
                    onAttributeChange("isVisible", event.target.checked)
                  }
                  disabled={isFormBusy}
                  className="h-4 w-4 rounded border-alquimia-border"
                />
                <span className="text-[13px] font-medium text-alquimia-black">
                  Mostrar al cliente
                </span>
              </label>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onSaveAttribute}
                disabled={isActionBusy}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingAttribute ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : editingAttributeId ? (
                  <Pencil size={15} />
                ) : (
                  <Plus size={15} />
                )}
                {isSavingAttribute
                  ? "Guardando..."
                  : editingAttributeId
                    ? "Guardar cambios"
                    : "Agregar característica"}
              </button>
            </div>
          </>
        )}
      </section>

      {!isCreating && (
        <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
          <div>
            <h3 className="text-[14px] font-semibold text-alquimia-black">
              Características agregadas
            </h3>
            <p className="mt-1 text-[12px] text-alquimia-muted">
              La lista muestra el contenido base en inglés.
            </p>
          </div>

          {isLoadingAttributes ? (
            <div className="mt-5 flex min-h-32 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-soft text-[13px] font-medium text-alquimia-muted">
              <LoaderCircle size={17} className="animate-spin" />
              Cargando características...
            </div>
          ) : attributes.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-8 text-center text-[13px] font-medium text-alquimia-muted">
              Este producto todavía no tiene características agregadas.
            </div>
          ) : (
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {attributes.map((attribute) => {
                const isDeleting = deletingAttributeId === attribute.id;
                const isEditing = editingAttributeId === attribute.id;

                return (
                  <article
                    key={attribute.id}
                    className={`rounded-xl border p-4 transition ${
                      isEditing
                        ? "border-alquimia-gold bg-alquimia-cream/50"
                        : "border-alquimia-border bg-alquimia-white hover:border-alquimia-gold/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-alquimia-black">
                          {attribute.label}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          attribute.isVisible
                            ? "bg-alquimia-success/10 text-alquimia-success"
                            : "bg-alquimia-muted/10 text-alquimia-muted"
                        }`}
                      >
                        {attribute.isVisible ? "Visible" : "Oculta"}
                      </span>
                    </div>

                    <div className="mt-4 rounded-lg bg-alquimia-soft px-3 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-alquimia-muted">
                        Información
                      </p>
                      <p className="mt-1 break-words text-[13px] font-semibold text-alquimia-black">
                        {formatAttributeValue(attribute)}
                      </p>
                    </div>

                    <div className="mt-4 flex gap-2 border-t border-alquimia-border pt-3">
                      <button
                        type="button"
                        onClick={() => onEditAttribute(attribute)}
                        disabled={isActionBusy}
                        className="flex flex-1 items-center justify-center gap-2 rounded-md border border-alquimia-border px-3 py-2 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isLoadingAttributeDetail && isEditing ? (
                          <LoaderCircle size={14} className="animate-spin" />
                        ) : (
                          <Pencil size={14} />
                        )}
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteAttribute(attribute.id)}
                        disabled={isActionBusy}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label={`Quitar ${attribute.label}`}
                      >
                        {isDeleting ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
