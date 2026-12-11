import { useEffect, useId, useState } from "react";
import {
  CakeSlice,
  CheckCircle2,
  ChevronDown,
  Coffee,
  Eye,
  EyeOff,
  ImagePlus,
  Info,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import type { MediaAssetResponse } from "../../types/product.types";
import type {
  ProductWebDetailDraft,
  ProductWebDetailFact,
  ProductWebDetailMediaDraft,
  ProductWebDetailType,
  ProductWebDetailTypeARequest,
  ProductWebDetailTypeBRequest,
} from "../../types/productWebDetail.types";
import {
  createEmptyProductWebDetailDraft,
  getProductWebDetail,
  saveProductWebDetailConfiguration,
  saveProductWebDetailTypeA,
  saveProductWebDetailTypeB,
  uploadProductWebDetailMedia,
} from "../../services/productWebDetailService";

interface ProductWebDetailSectionProps {
  isCreating: boolean;
  productId: string | null;
  productName: string;
  producerName: string;
  onNotice: (type: "success" | "error", message: string) => void;
  getErrorMessage: (error: unknown) => string;
}

const inputClassName =
  "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";
const textAreaClassName =
  "mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";
const codePattern = /^[A-Z0-9_]+$/;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function normalizeCode(value: string) {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9_\s-]/g, "")
    .trimStart()
    .replace(/[\s-]+/g, "_");
}

function safeInteger(value: string, fallback: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : fallback;
}

function safeNumber(value: string, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function trimmed(value: string) {
  return value.trim();
}

function mediaFromAsset(asset: MediaAssetResponse): ProductWebDetailMediaDraft {
  return {
    mediaAssetId: asset.id,
    url: asset.url,
    mediaType: asset.mediaType,
    fileName: asset.originalFileName || asset.fileName,
    altText: asset.altText ?? "",
  };
}

function Switch({
  checked,
  disabled,
  label,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] font-semibold text-alquimia-black">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span className="relative h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-alquimia-black peer-disabled:cursor-not-allowed peer-disabled:opacity-50 after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
      {label}
    </label>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
  placeholder,
  maxLength,
  type = "text",
  min,
  max,
  step,
  help,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
  type?: "text" | "number";
  min?: number;
  max?: number;
  step?: number;
  help?: string;
}) {
  return (
    <label className="block min-w-0">
      <span className="text-[12px] font-semibold text-alquimia-black">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        maxLength={maxLength}
        min={min}
        max={max}
        step={step}
        className={inputClassName}
      />
      {help && (
        <span className="mt-1 block text-[11px] leading-4 text-alquimia-muted">
          {help}
        </span>
      )}
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  disabled,
  placeholder,
  rows = 4,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}) {
  return (
    <label className="block min-w-0">
      <span className="text-[12px] font-semibold text-alquimia-black">
        {label}
      </span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        className={textAreaClassName}
      />
    </label>
  );
}

function SectionCard({
  title,
  description,
  displayOrder,
  isActive,
  disabled,
  onDisplayOrderChange,
  onActiveChange,
  defaultOpen = false,
  children,
}: {
  title: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
  disabled: boolean;
  onDisplayOrderChange: (value: number) => void;
  onActiveChange: (value: boolean) => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <article className="overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-white">
      <div
        className={`flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
          isOpen ? "border-b border-alquimia-border" : ""
        }`}
      >
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
          aria-expanded={isOpen}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-alquimia-soft text-alquimia-black">
            <ChevronDown
              size={16}
              className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          </span>
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-semibold text-alquimia-black">
                {title}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  isActive ? "bg-emerald-500" : "bg-slate-300"
                }`}
                aria-hidden="true"
              />
              <span className="text-[10px] font-semibold uppercase tracking-wide text-alquimia-muted">
                {isActive ? "Visible" : "Oculta"}
              </span>
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-alquimia-muted sm:max-w-xl">
              {description}
            </span>
          </span>
        </button>

        <div className="flex shrink-0 flex-wrap items-center gap-3 pl-11 sm:pl-0">
          <label className="flex items-center gap-2 text-[11px] font-semibold text-alquimia-muted">
            Orden
            <input
              type="number"
              min={0}
              step={1}
              value={displayOrder}
              disabled={disabled}
              onChange={(event) =>
                onDisplayOrderChange(safeInteger(event.target.value, 0))
              }
              className="h-8 w-16 rounded-md border border-alquimia-border bg-alquimia-white px-2 text-[12px] text-alquimia-black outline-none focus:border-alquimia-black disabled:bg-alquimia-soft"
            />
          </label>
          <Switch
            checked={isActive}
            disabled={disabled}
            label={isActive ? "Mostrar" : "Ocultar"}
            onChange={onActiveChange}
          />
        </div>
      </div>
      {isOpen && <div className="space-y-5 p-4 sm:p-5">{children}</div>}
    </article>
  );
}

function MediaField({
  label,
  description,
  media,
  allowVideo,
  disabled,
  onChange,
  onNotice,
  getErrorMessage,
}: {
  label: string;
  description: string;
  media: ProductWebDetailMediaDraft;
  allowVideo: boolean;
  disabled: boolean;
  onChange: (media: ProductWebDetailMediaDraft) => void;
  onNotice: (type: "success" | "error", message: string) => void;
  getErrorMessage: (error: unknown) => string;
}) {
  const inputId = useId();
  const [isUploading, setIsUploading] = useState(false);

  async function handleFile(file: File | null) {
    if (!file || disabled || isUploading) return;
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !(allowVideo && isVideo)) {
      onNotice(
        "error",
        allowVideo
          ? "Selecciona una imagen o un video válido."
          : "Esta sección solo acepta imágenes.",
      );
      return;
    }

    setIsUploading(true);
    try {
      const asset = await uploadProductWebDetailMedia(file, label);
      onChange(mediaFromAsset(asset));
      onNotice("success", "Archivo cargado y listo para guardar.");
    } catch (error) {
      onNotice("error", getErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="min-w-0 rounded-lg border border-alquimia-border bg-alquimia-soft p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-alquimia-black">
            {label}
          </p>
          <p className="mt-1 text-[11px] leading-4 text-alquimia-muted">
            {description}
          </p>
        </div>
        {media.mediaType === "VIDEO" ? (
          <Video size={17} className="shrink-0 text-alquimia-gold" />
        ) : (
          <ImagePlus size={17} className="shrink-0 text-alquimia-gold" />
        )}
      </div>

      {media.url ? (
        <div className="mt-3 overflow-hidden rounded-md border border-alquimia-border bg-alquimia-white">
          {media.mediaType === "VIDEO" ? (
            <video
              src={media.url}
              controls
              preload="metadata"
              className="h-32 w-full object-cover"
            />
          ) : (
            <img
              src={media.url}
              alt={media.altText || label}
              className="h-32 w-full object-cover"
            />
          )}
        </div>
      ) : (
        <div className="mt-3 flex min-h-20 items-center justify-center rounded-md border border-dashed border-alquimia-border bg-alquimia-white px-4 text-center text-[11px] text-alquimia-muted">
          {media.mediaAssetId
            ? "El archivo está asociado, pero el backend no envió su vista previa."
            : "Todavía no hay un archivo asociado."}
        </div>
      )}

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0 truncate text-[11px] font-medium text-alquimia-muted">
          {media.fileName ||
            (media.mediaAssetId ? "Archivo asociado" : "Sin archivo")}
        </p>
        <label
          htmlFor={inputId}
          className={`inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[11px] font-semibold text-alquimia-black transition hover:border-alquimia-black ${
            disabled || isUploading
              ? "cursor-not-allowed opacity-50"
              : "cursor-pointer"
          }`}
        >
          {isUploading ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : media.mediaAssetId ? (
            <Upload size={14} />
          ) : (
            <Plus size={14} />
          )}
          {isUploading
            ? "Subiendo..."
            : media.mediaAssetId
              ? "Reemplazar"
              : "Seleccionar"}
        </label>
        <input
          id={inputId}
          type="file"
          accept={allowVideo ? "image/*,video/*" : "image/*"}
          disabled={disabled || isUploading}
          onChange={(event) => {
            void handleFile(event.target.files?.[0] ?? null);
            event.currentTarget.value = "";
          }}
          className="sr-only"
        />
      </div>
    </div>
  );
}

function CollectionTitle({
  title,
  description,
  disabled,
  onAdd,
}: {
  title: string;
  description: string;
  disabled: boolean;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h4 className="text-[13px] font-semibold text-alquimia-black">
          {title}
        </h4>
        <p className="mt-1 text-[11px] leading-4 text-alquimia-muted">
          {description}
        </p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        disabled={disabled}
        className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[11px] font-semibold text-alquimia-black transition hover:border-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus size={14} />
        Agregar
      </button>
    </div>
  );
}

function EmptyCollection({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[12px] text-alquimia-muted">
      {message}
    </div>
  );
}

function RemoveButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
      aria-label={label}
    >
      <Trash2 size={14} />
    </button>
  );
}

function FactsEditor({
  title,
  items,
  disabled,
  onChange,
}: {
  title: string;
  items: ProductWebDetailFact[];
  disabled: boolean;
  onChange: (items: ProductWebDetailFact[]) => void;
}) {
  return (
    <div className="space-y-3">
      <CollectionTitle
        title={title}
        description="Datos breves que acompañan al producto en el HERO."
        disabled={disabled}
        onAdd={() =>
          onChange([
            ...items,
            {
              code: "",
              label: "",
              value: "",
              unit: "",
              content: "",
              displayOrder: items.length + 1,
              isActive: true,
            },
          ])
        }
      />
      {items.length === 0 ? (
        <EmptyCollection message="No hay datos agregados en este lado." />
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <div
              key={`${item.code}-${index}`}
              className="rounded-xl border border-alquimia-border bg-alquimia-soft p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Field
                  label="Código*"
                  value={item.code}
                  onChange={(value) => {
                    const next = [...items];
                    next[index] = { ...item, code: normalizeCode(value) };
                    onChange(next);
                  }}
                  disabled={disabled}
                  placeholder="ALTITUDE"
                  maxLength={50}
                />
                <Field
                  label="Etiqueta*"
                  value={item.label}
                  onChange={(value) => {
                    const next = [...items];
                    next[index] = { ...item, label: value };
                    onChange(next);
                  }}
                  disabled={disabled}
                  placeholder="ALTITUD"
                  maxLength={120}
                />
                <Field
                  label="Valor*"
                  value={item.value}
                  onChange={(value) => {
                    const next = [...items];
                    next[index] = { ...item, value };
                    onChange(next);
                  }}
                  disabled={disabled}
                  placeholder="1600"
                  maxLength={255}
                />
                <Field
                  label="Unidad"
                  value={item.unit}
                  onChange={(value) => {
                    const next = [...items];
                    next[index] = { ...item, unit: value };
                    onChange(next);
                  }}
                  disabled={disabled}
                  placeholder="msnm"
                  maxLength={50}
                />
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_100px_auto_auto] sm:items-end">
                <Field
                  label="Descripción opcional"
                  value={item.content}
                  onChange={(value) => {
                    const next = [...items];
                    next[index] = { ...item, content: value };
                    onChange(next);
                  }}
                  disabled={disabled}
                  maxLength={500}
                />
                <Field
                  label="Orden"
                  value={item.displayOrder}
                  onChange={(value) => {
                    const next = [...items];
                    next[index] = {
                      ...item,
                      displayOrder: safeInteger(value, index + 1),
                    };
                    onChange(next);
                  }}
                  disabled={disabled}
                  type="number"
                  min={0}
                  step={1}
                />
                <div className="pb-1">
                  <Switch
                    checked={item.isActive}
                    disabled={disabled}
                    label="Visible"
                    onChange={(isActive) => {
                      const next = [...items];
                      next[index] = { ...item, isActive };
                      onChange(next);
                    }}
                  />
                </div>
                <RemoveButton
                  label={`Quitar dato ${index + 1}`}
                  disabled={disabled}
                  onClick={() =>
                    onChange(items.filter((_, itemIndex) => itemIndex !== index))
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function buildTypeARequest(draft: ProductWebDetailDraft): ProductWebDetailTypeARequest {
  const { typeA } = draft;
  const cleanFact = (item: ProductWebDetailFact) => ({
    code: trimmed(item.code),
    label: trimmed(item.label),
    value: trimmed(item.value),
    unit: trimmed(item.unit) || null,
    content: trimmed(item.content),
    displayOrder: item.displayOrder,
    isActive: item.isActive,
  });

  return {
    hero: {
      backgroundMediaAssetId: typeA.hero.backgroundMedia.mediaAssetId,
      productMediaAssetId: typeA.hero.productMedia.mediaAssetId,
      tastingNotes: typeA.hero.tastingNotes.map((item) => ({
        ...item,
        value: trimmed(item.value),
        content: trimmed(item.content),
      })),
      leftFacts: typeA.hero.leftFacts.map(cleanFact),
      rightFacts: typeA.hero.rightFacts.map(cleanFact),
      displayOrder: typeA.hero.displayOrder,
      isActive: typeA.hero.isActive,
    },
    process: {
      eyebrow: trimmed(typeA.process.eyebrow),
      title: trimmed(typeA.process.title),
      content: trimmed(typeA.process.content),
      displayOrder: typeA.process.displayOrder,
      isActive: typeA.process.isActive,
    },
    origin: {
      productMediaAssetId: typeA.origin.productMedia.mediaAssetId,
      actionLabel: trimmed(typeA.origin.actionLabel),
      displayOrder: typeA.origin.displayOrder,
      isActive: typeA.origin.isActive,
    },
    sensoryProfile: {
      title: trimmed(typeA.sensoryProfile.title),
      mediaAssetId: typeA.sensoryProfile.media.mediaAssetId,
      metrics: typeA.sensoryProfile.metrics.map((item) => ({
        ...item,
        code: trimmed(item.code),
        label: trimmed(item.label),
      })),
      displayOrder: typeA.sensoryProfile.displayOrder,
      isActive: typeA.sensoryProfile.isActive,
    },
    recipe: {
      title: trimmed(typeA.recipe.title),
      method: trimmed(typeA.recipe.method),
      mediaAssetId: typeA.recipe.media.mediaAssetId,
      ingredients: typeA.recipe.ingredients.map((item) => ({
        ...item,
        label: trimmed(item.label),
        value: trimmed(item.value),
      })),
      steps: typeA.recipe.steps.map((step) => ({
        ...step,
        title: trimmed(step.title),
        instructions: step.instructions.map((instruction) => ({
          ...instruction,
          instruction: trimmed(instruction.instruction),
        })),
      })),
      displayOrder: typeA.recipe.displayOrder,
      isActive: typeA.recipe.isActive,
    },
  };
}

function buildTypeBRequest(draft: ProductWebDetailDraft): ProductWebDetailTypeBRequest {
  const { typeB } = draft;
  return {
    hero: {
      mediaAssetId: typeB.hero.media.mediaAssetId,
      displayOrder: typeB.hero.displayOrder,
      isActive: typeB.hero.isActive,
    },
    about: {
      title: trimmed(typeB.about.title),
      content: trimmed(typeB.about.content),
      information: typeB.about.information.map((item) => ({
        ...item,
        label: trimmed(item.label),
        value: trimmed(item.value),
        content: trimmed(item.content),
      })),
      ingredients: {
        ...typeB.about.ingredients,
        label: trimmed(typeB.about.ingredients.label),
        value: trimmed(typeB.about.ingredients.value),
        content: trimmed(typeB.about.ingredients.content),
      },
      displayOrder: typeB.about.displayOrder,
      isActive: typeB.about.isActive,
    },
    monthlySelection: typeB.monthlySelection.enabled
      ? {
          promoId: trimmed(typeB.monthlySelection.promoId),
          displayOrder: typeB.monthlySelection.displayOrder,
          isActive: typeB.monthlySelection.isActive,
        }
      : null,
    relatedProducts: {
      title: trimmed(typeB.relatedProducts.title),
      itemLimit: typeB.relatedProducts.itemLimit,
      displayOrder: typeB.relatedProducts.displayOrder,
      isActive: typeB.relatedProducts.isActive,
    },
  };
}

function validateTypeA(draft: ProductWebDetailDraft) {
  const facts = [...draft.typeA.hero.leftFacts, ...draft.typeA.hero.rightFacts];
  for (const fact of facts) {
    if (!trimmed(fact.code) || !codePattern.test(trimmed(fact.code))) {
      return "Cada dato del HERO debe tener un código válido en mayúsculas, números o guion bajo.";
    }
    if (!trimmed(fact.label) || !trimmed(fact.value)) {
      return "Completa la etiqueta y el valor de todos los datos del HERO.";
    }
  }

  for (const note of draft.typeA.hero.tastingNotes) {
    if (!trimmed(note.value)) {
      return "Completa el nombre de todas las notas de cata agregadas.";
    }
  }

  for (const metric of draft.typeA.sensoryProfile.metrics) {
    if (!trimmed(metric.code) || !codePattern.test(trimmed(metric.code))) {
      return "Cada métrica sensorial debe tener un código válido.";
    }
    if (!trimmed(metric.label)) {
      return "Completa la etiqueta de todas las métricas sensoriales.";
    }
    if (metric.maxValue <= 0 || metric.value < 0 || metric.value > metric.maxValue) {
      return "En el perfil sensorial, el máximo debe ser mayor a 0 y el valor no puede superar ese máximo.";
    }
  }

  for (const ingredient of draft.typeA.recipe.ingredients) {
    if (!trimmed(ingredient.label) || !trimmed(ingredient.value)) {
      return "Completa el nombre y la cantidad de cada ingrediente de la receta.";
    }
  }

  for (const step of draft.typeA.recipe.steps) {
    if (!trimmed(step.title)) {
      return "Cada paso de la receta debe tener un título.";
    }
    if (step.instructions.some((item) => !trimmed(item.instruction))) {
      return "Completa todas las instrucciones de la receta o elimina las filas vacías.";
    }
  }

  return null;
}

function validateTypeB(draft: ProductWebDetailDraft) {
  for (const item of draft.typeB.about.information) {
    if (!trimmed(item.label) || !trimmed(item.value)) {
      return "Completa la etiqueta y el valor de toda la información del producto.";
    }
  }

  if (
    draft.typeB.monthlySelection.enabled &&
    !uuidPattern.test(trimmed(draft.typeB.monthlySelection.promoId))
  ) {
    return "La selección mensual necesita un UUID de promoción válido.";
  }

  const itemLimit = draft.typeB.relatedProducts.itemLimit;
  if (!Number.isInteger(itemLimit) || itemLimit < 1 || itemLimit > 20) {
    return "El límite de productos relacionados debe estar entre 1 y 20.";
  }

  return null;
}

function TypeAEditor({
  draft,
  disabled,
  producerName,
  onChange,
  onNotice,
  getErrorMessage,
}: {
  draft: ProductWebDetailDraft;
  disabled: boolean;
  producerName: string;
  onChange: (draft: ProductWebDetailDraft) => void;
  onNotice: (type: "success" | "error", message: string) => void;
  getErrorMessage: (error: unknown) => string;
}) {
  const typeA = draft.typeA;
  const setSection = <K extends keyof typeof typeA>(
    key: K,
    value: (typeof typeA)[K],
  ) => onChange({ ...draft, typeA: { ...typeA, [key]: value } });

  return (
    <div className="space-y-3">
      <SectionCard
        title="Portada"
        description="Portada editorial del café: imágenes, notas de cata y datos destacados."
        displayOrder={typeA.hero.displayOrder}
        isActive={typeA.hero.isActive}
        disabled={disabled}
        onDisplayOrderChange={(displayOrder) =>
          setSection("hero", { ...typeA.hero, displayOrder })
        }
        onActiveChange={(isActive) =>
          setSection("hero", { ...typeA.hero, isActive })
        }
        defaultOpen
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <MediaField
            label="Imagen de fondo"
            description="Fondo principal de la ficha editorial. Solo imagen."
            media={typeA.hero.backgroundMedia}
            allowVideo={false}
            disabled={disabled}
            onChange={(backgroundMedia) =>
              setSection("hero", { ...typeA.hero, backgroundMedia })
            }
            onNotice={onNotice}
            getErrorMessage={getErrorMessage}
          />
          <MediaField
            label="Imagen del producto"
            description="Imagen del café que aparece sobre el fondo. Solo imagen."
            media={typeA.hero.productMedia}
            allowVideo={false}
            disabled={disabled}
            onChange={(productMedia) =>
              setSection("hero", { ...typeA.hero, productMedia })
            }
            onNotice={onNotice}
            getErrorMessage={getErrorMessage}
          />
        </div>

        <div className="space-y-3">
          <CollectionTitle
            title="Notas de cata"
            description="Sabores o aromas que se mostrarán en la portada."
            disabled={disabled}
            onAdd={() =>
              setSection("hero", {
                ...typeA.hero,
                tastingNotes: [
                  ...typeA.hero.tastingNotes,
                  {
                    value: "",
                    content: "",
                    displayOrder: typeA.hero.tastingNotes.length + 1,
                    isActive: true,
                  },
                ],
              })
            }
          />
          {typeA.hero.tastingNotes.length === 0 ? (
            <EmptyCollection message="Todavía no agregaste notas de cata." />
          ) : (
            <div className="space-y-3">
              {typeA.hero.tastingNotes.map((item, index) => (
                <div
                  key={`${item.value}-${index}`}
                  className="grid gap-3 rounded-xl border border-alquimia-border bg-alquimia-soft p-4 sm:grid-cols-2 xl:grid-cols-[minmax(160px,.7fr)_minmax(240px,1.3fr)_90px_auto_auto] xl:items-end"
                >
                  <Field
                    label="Nota*"
                    value={item.value}
                    onChange={(value) => {
                      const tastingNotes = [...typeA.hero.tastingNotes];
                      tastingNotes[index] = { ...item, value };
                      setSection("hero", { ...typeA.hero, tastingNotes });
                    }}
                    disabled={disabled}
                    placeholder="Miel"
                    maxLength={120}
                  />
                  <Field
                    label="Descripción"
                    value={item.content}
                    onChange={(content) => {
                      const tastingNotes = [...typeA.hero.tastingNotes];
                      tastingNotes[index] = { ...item, content };
                      setSection("hero", { ...typeA.hero, tastingNotes });
                    }}
                    disabled={disabled}
                    placeholder="Dulzor suave y persistente"
                    maxLength={500}
                  />
                  <Field
                    label="Orden"
                    value={item.displayOrder}
                    onChange={(value) => {
                      const tastingNotes = [...typeA.hero.tastingNotes];
                      tastingNotes[index] = {
                        ...item,
                        displayOrder: safeInteger(value, index + 1),
                      };
                      setSection("hero", { ...typeA.hero, tastingNotes });
                    }}
                    disabled={disabled}
                    type="number"
                    min={0}
                    step={1}
                  />
                  <div className="pb-1">
                    <Switch
                      checked={item.isActive}
                      disabled={disabled}
                      label="Visible"
                      onChange={(isActive) => {
                        const tastingNotes = [...typeA.hero.tastingNotes];
                        tastingNotes[index] = { ...item, isActive };
                        setSection("hero", { ...typeA.hero, tastingNotes });
                      }}
                    />
                  </div>
                  <RemoveButton
                    label={`Quitar nota ${index + 1}`}
                    disabled={disabled}
                    onClick={() =>
                      setSection("hero", {
                        ...typeA.hero,
                        tastingNotes: typeA.hero.tastingNotes.filter(
                          (_, itemIndex) => itemIndex !== index,
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <FactsEditor
            title="Datos del lado izquierdo"
            items={typeA.hero.leftFacts}
            disabled={disabled}
            onChange={(leftFacts) =>
              setSection("hero", { ...typeA.hero, leftFacts })
            }
          />
          <FactsEditor
            title="Datos del lado derecho"
            items={typeA.hero.rightFacts}
            disabled={disabled}
            onChange={(rightFacts) =>
              setSection("hero", { ...typeA.hero, rightFacts })
            }
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Proceso"
        description="Texto editorial que explica el proceso y la preparación del café."
        displayOrder={typeA.process.displayOrder}
        isActive={typeA.process.isActive}
        disabled={disabled}
        onDisplayOrderChange={(displayOrder) =>
          setSection("process", { ...typeA.process, displayOrder })
        }
        onActiveChange={(isActive) =>
          setSection("process", { ...typeA.process, isActive })
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Texto superior"
            value={typeA.process.eyebrow}
            onChange={(eyebrow) =>
              setSection("process", { ...typeA.process, eyebrow })
            }
            disabled={disabled}
            placeholder="PROCESO"
            maxLength={120}
          />
          <Field
            label="Título"
            value={typeA.process.title}
            onChange={(title) =>
              setSection("process", { ...typeA.process, title })
            }
            disabled={disabled}
            placeholder="PRECISIÓN Y DELICADEZA"
            maxLength={255}
          />
          <div className="md:col-span-2">
            <TextArea
              label="Contenido editorial"
              value={typeA.process.content}
              onChange={(content) =>
                setSection("process", { ...typeA.process, content })
              }
              disabled={disabled}
              placeholder="Describe el proceso y la preparación del café..."
              rows={5}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Origen"
        description="El productor y la finca se obtienen del producto actual; aquí solo se configura la imagen y la acción."
        displayOrder={typeA.origin.displayOrder}
        isActive={typeA.origin.isActive}
        disabled={disabled}
        onDisplayOrderChange={(displayOrder) =>
          setSection("origin", { ...typeA.origin, displayOrder })
        }
        onActiveChange={(isActive) =>
          setSection("origin", { ...typeA.origin, isActive })
        }
      >
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] leading-5 text-amber-800">
          <span className="font-semibold">Productor asociado:</span>{" "}
          {producerName || "Este producto no tiene productor asociado."}
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <MediaField
            label="Imagen editorial de origen"
            description="Imagen de apoyo para la finca o el origen. Solo imagen."
            media={typeA.origin.productMedia}
            allowVideo={false}
            disabled={disabled}
            onChange={(productMedia) =>
              setSection("origin", { ...typeA.origin, productMedia })
            }
            onNotice={onNotice}
            getErrorMessage={getErrorMessage}
          />
          <Field
            label="Texto del botón"
            value={typeA.origin.actionLabel}
            onChange={(actionLabel) =>
              setSection("origin", { ...typeA.origin, actionLabel })
            }
            disabled={disabled}
            placeholder="SOBRE LA FINCA"
            maxLength={120}
            help="La acción siempre abre el productor real asociado al producto."
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Perfil sensorial"
        description="Métricas que la web utilizará para construir el radar sensorial."
        displayOrder={typeA.sensoryProfile.displayOrder}
        isActive={typeA.sensoryProfile.isActive}
        disabled={disabled}
        onDisplayOrderChange={(displayOrder) =>
          setSection("sensoryProfile", {
            ...typeA.sensoryProfile,
            displayOrder,
          })
        }
        onActiveChange={(isActive) =>
          setSection("sensoryProfile", { ...typeA.sensoryProfile, isActive })
        }
      >
        <div className="space-y-5">
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.7fr)]">
              <Field
                label="Título"
                value={typeA.sensoryProfile.title}
                onChange={(title) =>
                  setSection("sensoryProfile", {
                    ...typeA.sensoryProfile,
                    title,
                  })
                }
                disabled={disabled}
                placeholder="PERFIL SENSORIAL"
                maxLength={255}
              />
              <MediaField
                label="Imagen del perfil"
                description="Imagen complementaria. Solo imagen."
                media={typeA.sensoryProfile.media}
                allowVideo={false}
                disabled={disabled}
                onChange={(media) =>
                  setSection("sensoryProfile", {
                    ...typeA.sensoryProfile,
                    media,
                  })
                }
                onNotice={onNotice}
                getErrorMessage={getErrorMessage}
              />
            </div>
          </div>
          <div className="space-y-3">
            <CollectionTitle
              title="Métricas del radar"
              description="El valor debe estar entre 0 y el máximo configurado."
              disabled={disabled}
              onAdd={() =>
                setSection("sensoryProfile", {
                  ...typeA.sensoryProfile,
                  metrics: [
                    ...typeA.sensoryProfile.metrics,
                    {
                      code: "",
                      label: "",
                      value: 0,
                      maxValue: 10,
                      displayOrder: typeA.sensoryProfile.metrics.length + 1,
                      isActive: true,
                    },
                  ],
                })
              }
            />
            <div className="grid gap-3 lg:grid-cols-2">
              {typeA.sensoryProfile.metrics.map((item, index) => (
                <div
                  key={`${item.code}-${index}`}
                  className="rounded-lg border border-alquimia-border bg-alquimia-soft p-3"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                      label="Código*"
                      value={item.code}
                      onChange={(code) => {
                        const metrics = [...typeA.sensoryProfile.metrics];
                        metrics[index] = {
                          ...item,
                          code: normalizeCode(code),
                        };
                        setSection("sensoryProfile", {
                          ...typeA.sensoryProfile,
                          metrics,
                        });
                      }}
                      disabled={disabled}
                      placeholder="AROMA"
                      maxLength={50}
                    />
                    <Field
                      label="Etiqueta*"
                      value={item.label}
                      onChange={(label) => {
                        const metrics = [...typeA.sensoryProfile.metrics];
                        metrics[index] = { ...item, label };
                        setSection("sensoryProfile", {
                          ...typeA.sensoryProfile,
                          metrics,
                        });
                      }}
                      disabled={disabled}
                      placeholder="Fragancia / Aroma"
                      maxLength={120}
                    />
                    <Field
                      label="Valor"
                      value={item.value}
                      onChange={(value) => {
                        const metrics = [...typeA.sensoryProfile.metrics];
                        metrics[index] = {
                          ...item,
                          value: safeNumber(value, 0),
                        };
                        setSection("sensoryProfile", {
                          ...typeA.sensoryProfile,
                          metrics,
                        });
                      }}
                      disabled={disabled}
                      type="number"
                      min={0}
                      step={0.1}
                    />
                    <Field
                      label="Máximo"
                      value={item.maxValue}
                      onChange={(value) => {
                        const metrics = [...typeA.sensoryProfile.metrics];
                        metrics[index] = {
                          ...item,
                          maxValue: safeNumber(value, 10),
                        };
                        setSection("sensoryProfile", {
                          ...typeA.sensoryProfile,
                          metrics,
                        });
                      }}
                      disabled={disabled}
                      type="number"
                      min={0.1}
                      step={0.1}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-alquimia-border pt-3">
                    <div className="flex items-end gap-4">
                      <Field
                        label="Orden"
                        value={item.displayOrder}
                        onChange={(value) => {
                          const metrics = [...typeA.sensoryProfile.metrics];
                          metrics[index] = {
                            ...item,
                            displayOrder: safeInteger(value, index + 1),
                          };
                          setSection("sensoryProfile", {
                            ...typeA.sensoryProfile,
                            metrics,
                          });
                        }}
                        disabled={disabled}
                        type="number"
                        min={0}
                        step={1}
                      />
                      <div className="pb-2">
                        <Switch
                          checked={item.isActive}
                          disabled={disabled}
                          label="Visible"
                          onChange={(isActive) => {
                            const metrics = [...typeA.sensoryProfile.metrics];
                            metrics[index] = { ...item, isActive };
                            setSection("sensoryProfile", {
                              ...typeA.sensoryProfile,
                              metrics,
                            });
                          }}
                        />
                      </div>
                    </div>
                    <RemoveButton
                      label={`Quitar métrica ${index + 1}`}
                      disabled={disabled}
                      onClick={() =>
                        setSection("sensoryProfile", {
                          ...typeA.sensoryProfile,
                          metrics: typeA.sensoryProfile.metrics.filter(
                            (_, itemIndex) => itemIndex !== index,
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Receta"
        description="Método, ingredientes, pasos e imagen o video de preparación."
        displayOrder={typeA.recipe.displayOrder}
        isActive={typeA.recipe.isActive}
        disabled={disabled}
        onDisplayOrderChange={(displayOrder) =>
          setSection("recipe", { ...typeA.recipe, displayOrder })
        }
        onActiveChange={(isActive) =>
          setSection("recipe", { ...typeA.recipe, isActive })
        }
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <Field
              label="Título"
              value={typeA.recipe.title}
              onChange={(title) =>
                setSection("recipe", { ...typeA.recipe, title })
              }
              disabled={disabled}
              placeholder="RECETA"
              maxLength={255}
            />
            <Field
              label="Método"
              value={typeA.recipe.method}
              onChange={(method) =>
                setSection("recipe", { ...typeA.recipe, method })
              }
              disabled={disabled}
              placeholder="ORIGAMI"
              maxLength={120}
            />
          </div>
          <MediaField
            label="Archivo de receta"
            description="Esta es la única sección que acepta imagen o video."
            media={typeA.recipe.media}
            allowVideo
            disabled={disabled}
            onChange={(media) =>
              setSection("recipe", { ...typeA.recipe, media })
            }
            onNotice={onNotice}
            getErrorMessage={getErrorMessage}
          />
        </div>

        <div className="space-y-3">
          <CollectionTitle
            title="Ingredientes"
            description="Nombre y cantidad de cada ingrediente."
            disabled={disabled}
            onAdd={() =>
              setSection("recipe", {
                ...typeA.recipe,
                ingredients: [
                  ...typeA.recipe.ingredients,
                  {
                    label: "",
                    value: "",
                    displayOrder: typeA.recipe.ingredients.length + 1,
                    isActive: true,
                  },
                ],
              })
            }
          />
          {typeA.recipe.ingredients.length === 0 ? (
            <EmptyCollection message="Todavía no agregaste ingredientes." />
          ) : (
            <div className="space-y-3">
              {typeA.recipe.ingredients.map((item, index) => (
                <div
                  key={`${item.label}-${index}`}
                  className="grid gap-3 rounded-xl border border-alquimia-border bg-alquimia-soft p-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_90px_auto_auto] xl:items-end"
                >
                  <Field
                    label="Ingrediente*"
                    value={item.label}
                    onChange={(label) => {
                      const ingredients = [...typeA.recipe.ingredients];
                      ingredients[index] = { ...item, label };
                      setSection("recipe", { ...typeA.recipe, ingredients });
                    }}
                    disabled={disabled}
                    placeholder="Café"
                    maxLength={120}
                  />
                  <Field
                    label="Cantidad*"
                    value={item.value}
                    onChange={(value) => {
                      const ingredients = [...typeA.recipe.ingredients];
                      ingredients[index] = { ...item, value };
                      setSection("recipe", { ...typeA.recipe, ingredients });
                    }}
                    disabled={disabled}
                    placeholder="20 g"
                    maxLength={120}
                  />
                  <Field
                    label="Orden"
                    value={item.displayOrder}
                    onChange={(value) => {
                      const ingredients = [...typeA.recipe.ingredients];
                      ingredients[index] = {
                        ...item,
                        displayOrder: safeInteger(value, index + 1),
                      };
                      setSection("recipe", { ...typeA.recipe, ingredients });
                    }}
                    disabled={disabled}
                    type="number"
                    min={0}
                    step={1}
                  />
                  <div className="pb-1">
                    <Switch
                      checked={item.isActive}
                      disabled={disabled}
                      label="Visible"
                      onChange={(isActive) => {
                        const ingredients = [...typeA.recipe.ingredients];
                        ingredients[index] = { ...item, isActive };
                        setSection("recipe", { ...typeA.recipe, ingredients });
                      }}
                    />
                  </div>
                  <RemoveButton
                    label={`Quitar ingrediente ${index + 1}`}
                    disabled={disabled}
                    onClick={() =>
                      setSection("recipe", {
                        ...typeA.recipe,
                        ingredients: typeA.recipe.ingredients.filter(
                          (_, itemIndex) => itemIndex !== index,
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <CollectionTitle
            title="Pasos de preparación"
            description="Cada paso puede contener varias instrucciones ordenadas."
            disabled={disabled}
            onAdd={() =>
              setSection("recipe", {
                ...typeA.recipe,
                steps: [
                  ...typeA.recipe.steps,
                  {
                    title: "",
                    instructions: [],
                    displayOrder: typeA.recipe.steps.length + 1,
                    isActive: true,
                  },
                ],
              })
            }
          />
          {typeA.recipe.steps.length === 0 ? (
            <EmptyCollection message="Todavía no agregaste pasos de preparación." />
          ) : (
            <div className="space-y-4">
              {typeA.recipe.steps.map((step, stepIndex) => (
                <div
                  key={`${step.title}-${stepIndex}`}
                  className="rounded-xl border border-alquimia-border bg-alquimia-soft p-4"
                >
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_100px_auto_auto] sm:items-end">
                    <Field
                      label={`Paso ${stepIndex + 1}*`}
                      value={step.title}
                      onChange={(title) => {
                        const steps = [...typeA.recipe.steps];
                        steps[stepIndex] = { ...step, title };
                        setSection("recipe", { ...typeA.recipe, steps });
                      }}
                      disabled={disabled}
                      placeholder="PRE-INFUSIÓN"
                      maxLength={255}
                    />
                    <Field
                      label="Orden"
                      value={step.displayOrder}
                      onChange={(value) => {
                        const steps = [...typeA.recipe.steps];
                        steps[stepIndex] = {
                          ...step,
                          displayOrder: safeInteger(value, stepIndex + 1),
                        };
                        setSection("recipe", { ...typeA.recipe, steps });
                      }}
                      disabled={disabled}
                      type="number"
                      min={0}
                      step={1}
                    />
                    <div className="pb-1">
                      <Switch
                        checked={step.isActive}
                        disabled={disabled}
                        label="Visible"
                        onChange={(isActive) => {
                          const steps = [...typeA.recipe.steps];
                          steps[stepIndex] = { ...step, isActive };
                          setSection("recipe", { ...typeA.recipe, steps });
                        }}
                      />
                    </div>
                    <RemoveButton
                      label={`Quitar paso ${stepIndex + 1}`}
                      disabled={disabled}
                      onClick={() =>
                        setSection("recipe", {
                          ...typeA.recipe,
                          steps: typeA.recipe.steps.filter(
                            (_, itemIndex) => itemIndex !== stepIndex,
                          ),
                        })
                      }
                    />
                  </div>

                  <div className="mt-4 space-y-3 border-t border-alquimia-border pt-4">
                    <CollectionTitle
                      title="Instrucciones"
                      description="Acciones que forman parte de este paso."
                      disabled={disabled}
                      onAdd={() => {
                        const steps = [...typeA.recipe.steps];
                        steps[stepIndex] = {
                          ...step,
                          instructions: [
                            ...step.instructions,
                            {
                              instruction: "",
                              displayOrder: step.instructions.length + 1,
                              isActive: true,
                            },
                          ],
                        };
                        setSection("recipe", { ...typeA.recipe, steps });
                      }}
                    />
                    {step.instructions.length === 0 ? (
                      <EmptyCollection message="Este paso todavía no tiene instrucciones." />
                    ) : (
                      step.instructions.map((instruction, instructionIndex) => (
                        <div
                          key={`${instruction.instruction}-${instructionIndex}`}
                          className="grid gap-3 rounded-lg border border-alquimia-border bg-alquimia-white p-3 sm:grid-cols-[minmax(0,1fr)_90px_auto_auto] sm:items-end"
                        >
                          <Field
                            label={`Instrucción ${instructionIndex + 1}*`}
                            value={instruction.instruction}
                            onChange={(value) => {
                              const steps = [...typeA.recipe.steps];
                              const instructions = [...step.instructions];
                              instructions[instructionIndex] = {
                                ...instruction,
                                instruction: value,
                              };
                              steps[stepIndex] = { ...step, instructions };
                              setSection("recipe", { ...typeA.recipe, steps });
                            }}
                            disabled={disabled}
                            placeholder="Agregar 60 ml de agua"
                            maxLength={1000}
                          />
                          <Field
                            label="Orden"
                            value={instruction.displayOrder}
                            onChange={(value) => {
                              const steps = [...typeA.recipe.steps];
                              const instructions = [...step.instructions];
                              instructions[instructionIndex] = {
                                ...instruction,
                                displayOrder: safeInteger(
                                  value,
                                  instructionIndex + 1,
                                ),
                              };
                              steps[stepIndex] = { ...step, instructions };
                              setSection("recipe", { ...typeA.recipe, steps });
                            }}
                            disabled={disabled}
                            type="number"
                            min={0}
                            step={1}
                          />
                          <div className="pb-1">
                            <Switch
                              checked={instruction.isActive}
                              disabled={disabled}
                              label="Visible"
                              onChange={(isActive) => {
                                const steps = [...typeA.recipe.steps];
                                const instructions = [...step.instructions];
                                instructions[instructionIndex] = {
                                  ...instruction,
                                  isActive,
                                };
                                steps[stepIndex] = { ...step, instructions };
                                setSection("recipe", {
                                  ...typeA.recipe,
                                  steps,
                                });
                              }}
                            />
                          </div>
                          <RemoveButton
                            label={`Quitar instrucción ${instructionIndex + 1}`}
                            disabled={disabled}
                            onClick={() => {
                              const steps = [...typeA.recipe.steps];
                              steps[stepIndex] = {
                                ...step,
                                instructions: step.instructions.filter(
                                  (_, itemIndex) =>
                                    itemIndex !== instructionIndex,
                                ),
                              };
                              setSection("recipe", { ...typeA.recipe, steps });
                            }}
                          />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}

function TypeBEditor({
  draft,
  disabled,
  productName,
  onChange,
  onNotice,
  getErrorMessage,
}: {
  draft: ProductWebDetailDraft;
  disabled: boolean;
  productName: string;
  onChange: (draft: ProductWebDetailDraft) => void;
  onNotice: (type: "success" | "error", message: string) => void;
  getErrorMessage: (error: unknown) => string;
}) {
  const typeB = draft.typeB;
  const setSection = <K extends keyof typeof typeB>(
    key: K,
    value: (typeof typeB)[K],
  ) => onChange({ ...draft, typeB: { ...typeB, [key]: value } });

  return (
    <div className="space-y-3">
      <SectionCard
        title="Portada"
        description="La web toma nombre, categoría, precio y disponibilidad del producto actual. La imagen especial es opcional."
        displayOrder={typeB.hero.displayOrder}
        isActive={typeB.hero.isActive}
        disabled={disabled}
        onDisplayOrderChange={(displayOrder) =>
          setSection("hero", { ...typeB.hero, displayOrder })
        }
        onActiveChange={(isActive) =>
          setSection("hero", { ...typeB.hero, isActive })
        }
        defaultOpen
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,.7fr)]">
          <MediaField
            label="Imagen especial para la web"
            description="Si no agregas una, la web puede usar la imagen MAIN del producto. Solo imagen."
            media={typeB.hero.media}
            allowVideo={false}
            disabled={disabled}
            onChange={(media) => setSection("hero", { ...typeB.hero, media })}
            onNotice={onNotice}
            getErrorMessage={getErrorMessage}
          />
          <div className="rounded-xl border border-alquimia-border bg-alquimia-soft p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-alquimia-muted">
              Datos heredados
            </p>
            <p className="mt-3 text-[15px] font-semibold text-alquimia-black">
              {productName}
            </p>
            <p className="mt-2 text-[12px] leading-5 text-alquimia-muted">
              El CMS no duplica aquí el nombre, la categoría, el precio ni el
              inventario. Siempre se usan los datos reales del producto.
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Acerca del producto"
        description="Contenido editorial exclusivo de la web; no reemplaza la descripción ni el contenido del catálogo."
        displayOrder={typeB.about.displayOrder}
        isActive={typeB.about.isActive}
        disabled={disabled}
        onDisplayOrderChange={(displayOrder) =>
          setSection("about", { ...typeB.about, displayOrder })
        }
        onActiveChange={(isActive) =>
          setSection("about", { ...typeB.about, isActive })
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Título"
            value={typeB.about.title}
            onChange={(title) =>
              setSection("about", { ...typeB.about, title })
            }
            disabled={disabled}
            placeholder="SOBRE ESTE PRODUCTO"
            maxLength={255}
          />
          <div className="md:col-span-2">
            <TextArea
              label="Contenido editorial"
              value={typeB.about.content}
              onChange={(content) =>
                setSection("about", { ...typeB.about, content })
              }
              disabled={disabled}
              placeholder="Describe este producto para su página web..."
              rows={5}
            />
          </div>
        </div>

        <div className="space-y-3">
          <CollectionTitle
            title="Información adicional"
            description="Lista dinámica de preparación, conservación u otros datos."
            disabled={disabled}
            onAdd={() =>
              setSection("about", {
                ...typeB.about,
                information: [
                  ...typeB.about.information,
                  {
                    label: "",
                    value: "",
                    content: "",
                    displayOrder: typeB.about.information.length + 1,
                    isActive: true,
                  },
                ],
              })
            }
          />
          {typeB.about.information.length === 0 ? (
            <EmptyCollection message="Todavía no agregaste información adicional." />
          ) : (
            <div className="space-y-3">
              {typeB.about.information.map((item, index) => (
                <div
                  key={`${item.label}-${index}`}
                  className="rounded-xl border border-alquimia-border bg-alquimia-soft p-4"
                >
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    <Field
                      label="Etiqueta*"
                      value={item.label}
                      onChange={(label) => {
                        const information = [...typeB.about.information];
                        information[index] = { ...item, label };
                        setSection("about", { ...typeB.about, information });
                      }}
                      disabled={disabled}
                      placeholder="CONSERVACIÓN"
                      maxLength={120}
                    />
                    <Field
                      label="Valor*"
                      value={item.value}
                      onChange={(value) => {
                        const information = [...typeB.about.information];
                        information[index] = { ...item, value };
                        setSection("about", { ...typeB.about, information });
                      }}
                      disabled={disabled}
                      placeholder="Consumir fresco"
                      maxLength={255}
                    />
                    <Field
                      label="Descripción"
                      value={item.content}
                      onChange={(content) => {
                        const information = [...typeB.about.information];
                        information[index] = { ...item, content };
                        setSection("about", { ...typeB.about, information });
                      }}
                      disabled={disabled}
                      placeholder="Recomendación opcional"
                      maxLength={500}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                    <div className="flex flex-wrap items-end gap-4">
                      <Field
                        label="Orden"
                        value={item.displayOrder}
                        onChange={(value) => {
                          const information = [...typeB.about.information];
                          information[index] = {
                            ...item,
                            displayOrder: safeInteger(value, index + 1),
                          };
                          setSection("about", { ...typeB.about, information });
                        }}
                        disabled={disabled}
                        type="number"
                        min={0}
                        step={1}
                      />
                      <div className="pb-2">
                        <Switch
                          checked={item.isActive}
                          disabled={disabled}
                          label="Visible"
                          onChange={(isActive) => {
                            const information = [...typeB.about.information];
                            information[index] = { ...item, isActive };
                            setSection("about", {
                              ...typeB.about,
                              information,
                            });
                          }}
                        />
                      </div>
                    </div>
                    <RemoveButton
                      label={`Quitar información ${index + 1}`}
                      disabled={disabled}
                      onClick={() =>
                        setSection("about", {
                          ...typeB.about,
                          information: typeB.about.information.filter(
                            (_, itemIndex) => itemIndex !== index,
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-alquimia-border bg-alquimia-soft p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h4 className="text-[13px] font-semibold text-alquimia-black">
                Ingredientes
              </h4>
              <p className="mt-1 text-[11px] text-alquimia-muted">
                Bloque único de ingredientes del producto.
              </p>
            </div>
            <Switch
              checked={typeB.about.ingredients.isActive}
              disabled={disabled}
              label="Visible"
              onChange={(isActive) =>
                setSection("about", {
                  ...typeB.about,
                  ingredients: { ...typeB.about.ingredients, isActive },
                })
              }
            />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(160px,.6fr)_minmax(260px,1.4fr)_100px]">
            <Field
              label="Etiqueta"
              value={typeB.about.ingredients.label}
              onChange={(label) =>
                setSection("about", {
                  ...typeB.about,
                  ingredients: { ...typeB.about.ingredients, label },
                })
              }
              disabled={disabled}
              placeholder="INGREDIENTES"
              maxLength={120}
            />
            <Field
              label="Lista"
              value={typeB.about.ingredients.value}
              onChange={(value) =>
                setSection("about", {
                  ...typeB.about,
                  ingredients: { ...typeB.about.ingredients, value },
                })
              }
              disabled={disabled}
              placeholder="Harina, mantequilla, azúcar y huevo"
              maxLength={1000}
            />
            <Field
              label="Orden"
              value={typeB.about.ingredients.displayOrder}
              onChange={(value) =>
                setSection("about", {
                  ...typeB.about,
                  ingredients: {
                    ...typeB.about.ingredients,
                    displayOrder: safeInteger(value, 10),
                  },
                })
              }
              disabled={disabled}
              type="number"
              min={0}
              step={1}
            />
            <div className="md:col-span-2 xl:col-span-3">
              <TextArea
                label="Descripción de ingredientes"
                value={typeB.about.ingredients.content}
                onChange={(content) =>
                  setSection("about", {
                    ...typeB.about,
                    ingredients: { ...typeB.about.ingredients, content },
                  })
                }
                disabled={disabled}
                placeholder="Elaborado con ingredientes seleccionados"
                rows={3}
                maxLength={1000}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Selección mensual"
        description="Promoción global reutilizable. Es opcional y se vincula únicamente mediante su UUID."
        displayOrder={typeB.monthlySelection.displayOrder}
        isActive={typeB.monthlySelection.isActive}
        disabled={disabled}
        onDisplayOrderChange={(displayOrder) =>
          setSection("monthlySelection", {
            ...typeB.monthlySelection,
            displayOrder,
          })
        }
        onActiveChange={(isActive) =>
          setSection("monthlySelection", {
            ...typeB.monthlySelection,
            isActive,
          })
        }
      >
        <div className="flex flex-col gap-4 rounded-xl border border-alquimia-border bg-alquimia-soft p-4 md:flex-row md:items-end">
          <div className="flex-1">
            <Switch
              checked={typeB.monthlySelection.enabled}
              disabled={disabled}
              label={
                typeB.monthlySelection.enabled
                  ? "Usar selección mensual"
                  : "No usar selección mensual"
              }
              onChange={(enabled) =>
                setSection("monthlySelection", {
                  ...typeB.monthlySelection,
                  enabled,
                })
              }
            />
            <div className="mt-3">
              <Field
                label="UUID de la promoción"
                value={typeB.monthlySelection.promoId}
                onChange={(promoId) =>
                  setSection("monthlySelection", {
                    ...typeB.monthlySelection,
                    promoId,
                  })
                }
                disabled={disabled || !typeB.monthlySelection.enabled}
                placeholder="00000000-0000-0000-0000-000000000000"
                maxLength={36}
                help="No se duplica el contenido mensual dentro del producto."
              />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Productos relacionados"
        description="Título y límite de productos que la web tomará de las relaciones ecommerce existentes."
        displayOrder={typeB.relatedProducts.displayOrder}
        isActive={typeB.relatedProducts.isActive}
        disabled={disabled}
        onDisplayOrderChange={(displayOrder) =>
          setSection("relatedProducts", {
            ...typeB.relatedProducts,
            displayOrder,
          })
        }
        onActiveChange={(isActive) =>
          setSection("relatedProducts", {
            ...typeB.relatedProducts,
            isActive,
          })
        }
      >
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_160px]">
          <Field
            label="Título"
            value={typeB.relatedProducts.title}
            onChange={(title) =>
              setSection("relatedProducts", {
                ...typeB.relatedProducts,
                title,
              })
            }
            disabled={disabled}
            placeholder="PRODUCTOS RELACIONADOS"
            maxLength={255}
          />
          <Field
            label="Cantidad máxima"
            value={typeB.relatedProducts.itemLimit}
            onChange={(value) =>
              setSection("relatedProducts", {
                ...typeB.relatedProducts,
                itemLimit: safeInteger(value, 4),
              })
            }
            disabled={disabled}
            type="number"
            min={1}
            max={20}
            step={1}
            help="Acepta de 1 a 20."
          />
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-[12px] leading-5 text-blue-800">
          <Info size={16} className="mt-0.5 shrink-0" />
          <p>
            Los productos se administran en la pestaña <strong>Relacionados</strong>.
            Esta sección no duplica esa lista; solo decide el título y cuántos
            elementos mostrará la web.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}

export function ProductWebDetailSection({
  isCreating,
  productId,
  productName,
  producerName,
  onNotice,
  getErrorMessage,
}: ProductWebDetailSectionProps) {
  const [draft, setDraft] = useState<ProductWebDetailDraft>(() =>
    createEmptyProductWebDetailDraft(),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    if (!productId || isCreating) {
      setDraft(createEmptyProductWebDetailDraft());
      setIsLoading(false);
      return () => {
        isCurrent = false;
      };
    }

    setIsLoading(true);
    void getProductWebDetail(productId)
      .then((value) => {
        if (isCurrent) setDraft(value);
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setDraft(createEmptyProductWebDetailDraft());
          onNotice("error", getErrorMessage(error));
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [isCreating, productId]);

  async function handleSave() {
    if (!productId || isCreating || isSaving) return;
    const validationError =
      draft.detailType === "TYPE_A"
        ? validateTypeA(draft)
        : validateTypeB(draft);

    if (validationError) {
      onNotice("error", validationError);
      return;
    }

    const requestedActiveState = draft.isActive;
    setIsSaving(true);

    try {
      await saveProductWebDetailConfiguration(productId, {
        detailType: draft.detailType,
        isActive: false,
      });

      if (draft.detailType === "TYPE_A") {
        await saveProductWebDetailTypeA(productId, buildTypeARequest(draft));
      } else {
        await saveProductWebDetailTypeB(productId, buildTypeBRequest(draft));
      }

      await saveProductWebDetailConfiguration(productId, {
        detailType: draft.detailType,
        isActive: requestedActiveState,
      });

      const refreshed = await getProductWebDetail(productId);
      setDraft(refreshed);
      onNotice(
        "success",
        requestedActiveState
          ? "Detalle WEB guardado y activado correctamente."
          : "Detalle WEB guardado como inactivo correctamente.",
      );
    } catch (error) {
      onNotice("error", getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  function selectType(detailType: ProductWebDetailType) {
    if (isSaving || isLoading) return;
    setDraft((current) => ({ ...current, detailType }));
  }

  const disabled = isLoading || isSaving;

  if (isCreating || !productId) {
    return (
      <section className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-soft px-5 py-10 text-center">
        <ImagePlus size={25} className="mx-auto text-alquimia-gold" />
        <h2 className="mt-3 text-[15px] font-semibold text-alquimia-black">
          Guarda primero el producto
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[12px] leading-5 text-alquimia-muted">
          El detalle editorial de la web necesita un producto existente para
          asociar sus imágenes y secciones.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="rounded-xl border border-alquimia-border bg-alquimia-white p-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[17px] font-semibold text-alquimia-black">
                Detalle WEB
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                  draft.isActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-100 text-slate-600"
                }`}
              >
                {draft.isActive ? <Eye size={12} /> : <EyeOff size={12} />}
                {draft.isActive ? "Activo en web" : "Inactivo en web"}
              </span>
            </div>
            <p className="mt-1 max-w-3xl text-[12px] leading-5 text-alquimia-muted">
              Configura la presentación especial de {productName} sin cambiar
              sus datos normales del catálogo.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Switch
              checked={draft.isActive}
              disabled={disabled}
              label={draft.isActive ? "Activo" : "Inactivo"}
              onChange={(isActive) =>
                setDraft((current) => ({ ...current, isActive }))
              }
            />
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={disabled}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-alquimia-black px-5 text-[12px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {isSaving ? "Guardando detalle..." : "Guardar detalle WEB"}
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-2 md:grid-cols-2">
          <button
            type="button"
            onClick={() => selectType("TYPE_A")}
            disabled={disabled}
            className={`rounded-lg border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
              draft.detailType === "TYPE_A"
                ? "border-alquimia-black bg-alquimia-black text-alquimia-white shadow-sm"
                : "border-alquimia-border bg-alquimia-soft text-alquimia-black hover:border-alquimia-gold"
            }`}
          >
            <div className="flex items-start gap-3">
              <Coffee size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-[13px] font-semibold">Tipo A · Café</p>
                <p
                  className={`mt-1 text-[11px] leading-4 ${
                    draft.detailType === "TYPE_A"
                      ? "text-white/70"
                      : "text-alquimia-muted"
                  }`}
                >
                  Portada, proceso, origen, perfil sensorial y receta.
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => selectType("TYPE_B")}
            disabled={disabled}
            className={`rounded-lg border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
              draft.detailType === "TYPE_B"
                ? "border-alquimia-black bg-alquimia-black text-alquimia-white shadow-sm"
                : "border-alquimia-border bg-alquimia-soft text-alquimia-black hover:border-alquimia-gold"
            }`}
          >
            <div className="flex items-start gap-3">
              <CakeSlice size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-[13px] font-semibold">
                  Tipo B · Pastelería y alimentos
                </p>
                <p
                  className={`mt-1 text-[11px] leading-4 ${
                    draft.detailType === "TYPE_B"
                      ? "text-white/70"
                      : "text-alquimia-muted"
                  }`}
                >
                  Portada, información, selección mensual y relacionados.
                </p>
              </div>
            </div>
          </button>
        </div>

        <div className="mt-3 flex items-start gap-2 px-1 text-[11px] leading-5 text-alquimia-muted">
          <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
          <p>
            Puedes cambiar de tipo sin perder el contenido guardado. Al
            desactivarlo, el producto sigue disponible normalmente.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex min-h-56 items-center justify-center gap-2 rounded-2xl border border-alquimia-border bg-alquimia-white text-[13px] text-alquimia-muted">
          <LoaderCircle size={18} className="animate-spin" />
          Cargando detalle WEB...
        </div>
      ) : draft.detailType === "TYPE_A" ? (
        <TypeAEditor
          draft={draft}
          disabled={disabled}
          producerName={producerName}
          onChange={setDraft}
          onNotice={onNotice}
          getErrorMessage={getErrorMessage}
        />
      ) : (
        <TypeBEditor
          draft={draft}
          disabled={disabled}
          productName={productName}
          onChange={setDraft}
          onNotice={onNotice}
          getErrorMessage={getErrorMessage}
        />
      )}
    </section>
  );
}
