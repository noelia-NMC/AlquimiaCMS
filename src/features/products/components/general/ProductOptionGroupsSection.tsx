import {
  Boxes,
  ChevronDown,
  Link2,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import type {
  ProductOptionAssignmentRequest,
  ProductOptionAssignmentResponse,
  ProductOptionGroupPayload,
  ProductOptionGroupResponse,
  ProductOptionInputType,
  ProductOptionValuePayload,
} from "../../types/product.types";

interface ProductOptionGroupsSectionProps {
  isCreating: boolean;
  optionGroups: ProductOptionGroupResponse[];
  optionAssignments: ProductOptionAssignmentResponse[];
  optionGroupDraft: ProductOptionGroupPayload;
  optionAssignmentDraft: ProductOptionAssignmentRequest;
  editingOptionGroupId: string | null;
  editingAssignmentGroupId: string | null;
  isLoadingOptionGroups: boolean;
  isLoadingOptionGroupDetail: boolean;
  isLoadingOptionAssignments: boolean;
  isSavingOptionGroup: boolean;
  isSavingOptionAssignment: boolean;
  deletingOptionGroupId: string | null;
  removingAssignmentGroupId: string | null;
  onOptionGroupChange: <K extends keyof ProductOptionGroupPayload>(
    field: K,
    value: ProductOptionGroupPayload[K],
  ) => void;
  onOptionValueChange: <K extends keyof ProductOptionValuePayload>(
    index: number,
    field: K,
    value: ProductOptionValuePayload[K],
  ) => void;
  onAddOptionValue: () => void;
  onRemoveOptionValue: (index: number) => void;
  onEditOptionGroup: (groupId: string) => void;
  onSaveOptionGroup: () => void;
  onDeleteOptionGroup: (groupId: string) => void;
  onCancelOptionGroupEdit: () => void;
  onOptionAssignmentChange: <K extends keyof ProductOptionAssignmentRequest>(
    field: K,
    value: ProductOptionAssignmentRequest[K],
  ) => void;
  onEditOptionAssignment: (assignment: ProductOptionAssignmentResponse) => void;
  onSaveOptionAssignment: () => void;
  onRemoveOptionAssignment: (optionGroupId: string) => void;
  onCancelOptionAssignmentEdit: () => void;
}

const inputClassName =
  "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";

const optionInputTypeLabels: Record<ProductOptionInputType, string> = {
  SINGLE_SELECT: "Elegir una opción",
  MULTI_SELECT: "Elegir varias opciones",
};

function formatPriceDelta(value: number) {
  return value > 0 ? `+ ${value.toFixed(2)} BOB` : "Sin costo extra";
}

function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        isActive
          ? "bg-alquimia-success/10 text-alquimia-success"
          : "bg-alquimia-muted/10 text-alquimia-muted"
      }`}
    >
      {isActive ? "Activo" : "Inactivo"}
    </span>
  );
}

export function ProductOptionGroupsSection({
  isCreating,
  optionGroups,
  optionAssignments,
  optionGroupDraft,
  optionAssignmentDraft,
  editingOptionGroupId,
  editingAssignmentGroupId,
  isLoadingOptionGroups,
  isLoadingOptionGroupDetail,
  isLoadingOptionAssignments,
  isSavingOptionGroup,
  isSavingOptionAssignment,
  deletingOptionGroupId,
  removingAssignmentGroupId,
  onOptionGroupChange,
  onOptionValueChange,
  onAddOptionValue,
  onRemoveOptionValue,
  onEditOptionGroup,
  onSaveOptionGroup,
  onDeleteOptionGroup,
  onCancelOptionGroupEdit,
  onOptionAssignmentChange,
  onEditOptionAssignment,
  onSaveOptionAssignment,
  onRemoveOptionAssignment,
  onCancelOptionAssignmentEdit,
}: ProductOptionGroupsSectionProps) {
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const isCatalogBusy =
    isLoadingOptionGroupDetail ||
    isSavingOptionGroup ||
    deletingOptionGroupId !== null;
  const isAssignmentBusy =
    isSavingOptionAssignment || removingAssignmentGroupId !== null;
  const assignedIds = new Set(
    optionAssignments
      .filter(
        (assignment) => assignment.optionGroup.id !== editingAssignmentGroupId,
      )
      .map((assignment) => assignment.optionGroup.id),
  );
  const selectedAssignmentExists = optionGroups.some(
    (group) => group.id === optionAssignmentDraft.optionGroupId,
  );
  const selectedAssignmentName = optionAssignments.find(
    (assignment) =>
      assignment.optionGroup.id === optionAssignmentDraft.optionGroupId,
  )?.optionGroup.name;

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-alquimia-gold/20 bg-alquimia-gold/5 px-5 py-4">
        <h2 className="text-[14px] font-semibold text-alquimia-black">
          Cómo configurar las opciones
        </h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="rounded-lg bg-alquimia-white/80 px-4 py-3">
            <p className="text-[12px] font-semibold text-alquimia-black">
              1. Crea el grupo en el catálogo
            </p>
            <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
              Ejemplo: grupo “Tipo de leche” con los valores Entera, Deslactosada
              y Avena. El grupo se crea una sola vez y puede reutilizarse.
            </p>
          </div>
          <div className="rounded-lg bg-alquimia-white/80 px-4 py-3">
            <p className="text-[12px] font-semibold text-alquimia-black">
              2. Asígnalo a este producto
            </p>
            <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
              Después selecciónalo abajo y presiona Asignar grupo. Recién entonces
              el cliente verá esas elecciones en este producto.
            </p>
          </div>
        </div>
      </section>

      <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Link2 size={17} className="text-alquimia-gold" />
              <h2 className="text-[15px] font-semibold text-alquimia-black">
                Opciones asignadas al producto
              </h2>
            </div>

            <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
              Selecciona del catálogo las elecciones que verá el cliente en este
              producto, por ejemplo leche o extras.
            </p>
          </div>

          {editingAssignmentGroupId && (
            <button
              type="button"
              onClick={onCancelOptionAssignmentEdit}
              disabled={isSavingOptionAssignment}
              className="text-left text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancelar edición
            </button>
          )}
        </div>

        {isCreating ? (
          <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
            Guarda primero el producto para poder asignar grupos de opciones.
          </div>
        ) : (
          <>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(180px,.7fr)_140px_150px_auto] xl:items-end">
              <label className="block md:col-span-2 xl:col-span-1">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Grupo de opciones*
                </span>

                <select
                  value={optionAssignmentDraft.optionGroupId}
                  onChange={(event) =>
                    onOptionAssignmentChange(
                      "optionGroupId",
                      event.target.value,
                    )
                  }
                  disabled={
                    isAssignmentBusy ||
                    editingAssignmentGroupId !== null ||
                    optionGroups.length === 0
                  }
                  className={inputClassName}
                >
                  <option value="">
                    {optionGroups.length === 0
                      ? "Primero crea un grupo en el catálogo"
                      : "Seleccionar grupo"}
                  </option>

                  {optionAssignmentDraft.optionGroupId &&
                    !selectedAssignmentExists && (
                      <option value={optionAssignmentDraft.optionGroupId}>
                        {selectedAssignmentName ?? "Grupo asignado"}
                      </option>
                    )}

                  {[...optionGroups]
                    .sort(
                      (first, second) =>
                        first.displayOrder - second.displayOrder,
                    )
                    .map((group) => {
                      const isAssigned = assignedIds.has(group.id);

                      return (
                        <option
                          key={group.id}
                          value={group.id}
                          disabled={!group.isActive || isAssigned}
                        >
                          {group.name} · {group.code}
                          {!group.isActive
                            ? " · Inactivo"
                            : isAssigned
                              ? " · Ya asignado"
                              : ""}
                        </option>
                      );
                    })}
                </select>
              </label>

              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  ¿El cliente debe elegir?
                </span>

                <select
                  value={
                    optionAssignmentDraft.isRequiredOverride === undefined
                      ? "INHERIT"
                      : optionAssignmentDraft.isRequiredOverride
                        ? "REQUIRED"
                        : "OPTIONAL"
                  }
                  onChange={(event) => {
                    const value = event.target.value;
                    onOptionAssignmentChange(
                      "isRequiredOverride",
                      value === "INHERIT" ? undefined : value === "REQUIRED",
                    );
                  }}
                  disabled={isAssignmentBusy}
                  className={inputClassName}
                >
                  <option value="INHERIT">Usar configuración del grupo</option>
                  <option value="REQUIRED">Sí, es obligatorio</option>
                  <option value="OPTIONAL">No, es opcional</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Orden
                </span>

                <input
                  type="number"
                  min={0}
                  step={1}
                  value={optionAssignmentDraft.displayOrderOverride ?? 0}
                  onChange={(event) =>
                    onOptionAssignmentChange(
                      "displayOrderOverride",
                      Number(event.target.value),
                    )
                  }
                  disabled={isAssignmentBusy}
                  className={inputClassName}
                />
              </label>

              <label className="flex h-10 items-center gap-2 rounded-md border border-alquimia-border px-3 xl:mb-0">
                <input
                  type="checkbox"
                  checked={optionAssignmentDraft.isActive ?? true}
                  onChange={(event) =>
                    onOptionAssignmentChange("isActive", event.target.checked)
                  }
                  disabled={isAssignmentBusy}
                  className="h-4 w-4 rounded border-alquimia-border"
                />
                <span className="text-[13px] font-medium text-alquimia-black">
                  Asignación activa
                </span>
              </label>

              <button
                type="button"
                onClick={onSaveOptionAssignment}
                disabled={
                  isAssignmentBusy || !optionAssignmentDraft.optionGroupId
                }
                className="flex h-10 items-center justify-center gap-2 rounded-md bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingOptionAssignment ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : editingAssignmentGroupId ? (
                  <Pencil size={15} />
                ) : (
                  <Plus size={15} />
                )}
                {editingAssignmentGroupId ? "Guardar cambios" : "Asignar grupo"}
              </button>
            </div>

            <div className="mt-5 border-t border-alquimia-border pt-5">
              {isLoadingOptionAssignments ? (
                <div className="flex min-h-28 items-center justify-center gap-2 text-[13px] text-alquimia-muted">
                  <LoaderCircle size={17} className="animate-spin" />
                  Cargando opciones asignadas...
                </div>
              ) : optionAssignments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-6 text-center">
                  <p className="text-[13px] text-alquimia-muted">
                    Este producto todavía no tiene grupos de opciones asignados.
                  </p>
                  {optionGroups.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setIsCatalogOpen(true)}
                      className="mt-3 inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-black px-4 text-[12px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                    >
                      <Plus size={14} />
                      Crear el primer grupo
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {[...optionAssignments]
                    .sort(
                      (first, second) =>
                        first.displayOrder - second.displayOrder,
                    )
                    .map((assignment) => {
                      const group = assignment.optionGroup;
                      const isEditing = editingAssignmentGroupId === group.id;
                      const isRemoving = removingAssignmentGroupId === group.id;

                      return (
                        <article
                          key={assignment.id}
                          className={`rounded-xl border px-4 py-4 transition ${
                            isEditing
                              ? "border-alquimia-gold bg-alquimia-gold/5"
                              : "border-alquimia-border bg-alquimia-white hover:border-alquimia-gold/60"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="truncate text-[14px] font-semibold text-alquimia-black">
                                  {group.name}
                                </h3>
                                <StatusBadge isActive={assignment.isActive} />
                              </div>
                              <p className="mt-1 text-[12px] font-medium text-alquimia-muted">
                                {group.code} ·{" "}
                                {optionInputTypeLabels[group.inputType]}
                              </p>
                            </div>

                            <span className="shrink-0 rounded-full bg-alquimia-soft px-2.5 py-1 text-[11px] font-semibold text-alquimia-muted">
                              Orden {assignment.displayOrder}
                            </span>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                            <span className="rounded-full bg-alquimia-cream px-2.5 py-1 text-alquimia-black">
                              {assignment.isRequired
                                ? "Obligatorio"
                                : "Opcional"}
                            </span>
                            <span className="rounded-full bg-alquimia-soft px-2.5 py-1 text-alquimia-muted">
                              {
                                group.values.filter((value) => value.isActive)
                                  .length
                              }{" "}
                              opciones activas
                            </span>
                          </div>

                          <div className="mt-4 flex items-center gap-2 border-t border-alquimia-border pt-3">
                            <button
                              type="button"
                              onClick={() => onEditOptionAssignment(assignment)}
                              disabled={isAssignmentBusy}
                              className="flex flex-1 items-center justify-center gap-2 rounded-md border border-alquimia-border px-3 py-2 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Pencil size={14} />
                              Editar
                            </button>

                            <button
                              type="button"
                              onClick={() => onRemoveOptionAssignment(group.id)}
                              disabled={isAssignmentBusy}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              aria-label={`Quitar ${group.name} del producto`}
                            >
                              {isRemoving ? (
                                <LoaderCircle
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : (
                                <X size={15} />
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                </div>
              )}
            </div>
          </>
        )}
      </section>

      <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Boxes size={17} className="text-alquimia-gold" />
              <h2 className="text-[15px] font-semibold text-alquimia-black">
                Crear y administrar grupos de opciones
              </h2>
            </div>

            <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
              Aquí llenas los grupos y sus valores. Se guardan en un catálogo
              reutilizable y luego se asignan a uno o varios productos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {editingOptionGroupId && (
              <button
                type="button"
                onClick={onCancelOptionGroupEdit}
                disabled={isCatalogBusy}
                className="text-left text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancelar edición
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCatalogOpen((current) => !current)}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-alquimia-border px-3 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black"
            >
              {isCatalogOpen ? "Ocultar catálogo" : "Administrar catálogo"}
              <ChevronDown
                size={14}
                className={`transition ${isCatalogOpen ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>

        {isCatalogOpen && (
          <>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Código interno del grupo*
                </span>
                <input
                  type="text"
                  value={optionGroupDraft.code}
                  onChange={(event) =>
                    onOptionGroupChange(
                      "code",
                      event.target.value.toUpperCase(),
                    )
                  }
                  disabled={isCatalogBusy}
                  maxLength={80}
                  placeholder="TIPO_LECHE"
                  className={inputClassName}
                />
                <p className="mt-1 text-[11px] leading-4 text-alquimia-muted">
                  No lo verá el cliente. Usa mayúsculas y guion bajo, por ejemplo
                  TIPO_LECHE.
                </p>
              </label>

              <label className="block xl:col-span-2">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Nombre del grupo*
                </span>
                <input
                  type="text"
                  value={optionGroupDraft.name}
                  onChange={(event) =>
                    onOptionGroupChange("name", event.target.value)
                  }
                  disabled={isCatalogBusy}
                  maxLength={150}
                  placeholder="Tipo de leche"
                  className={inputClassName}
                />
                <p className="mt-1 text-[11px] leading-4 text-alquimia-muted">
                  Es la pregunta o título que verá el cliente, por ejemplo Tipo de
                  leche.
                </p>
              </label>

              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Tipo de selección
                </span>
                <select
                  value={optionGroupDraft.inputType}
                  onChange={(event) =>
                    onOptionGroupChange(
                      "inputType",
                      event.target.value as ProductOptionInputType,
                    )
                  }
                  disabled={isCatalogBusy}
                  className={inputClassName}
                >
                  <option value="SINGLE_SELECT">Elegir una opción</option>
                  <option value="MULTI_SELECT">Elegir varias opciones</option>
                </select>
              </label>

              <label className="block md:col-span-2 xl:col-span-4">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Descripción
                </span>
                <textarea
                  value={optionGroupDraft.description}
                  onChange={(event) =>
                    onOptionGroupChange("description", event.target.value)
                  }
                  disabled={isCatalogBusy}
                  rows={3}
                  placeholder="Indica qué debe elegir el cliente."
                  className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted"
                />
              </label>

              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Selección mínima
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={optionGroupDraft.minSelections}
                  onChange={(event) =>
                    onOptionGroupChange("minSelections", event.target.value)
                  }
                  disabled={isCatalogBusy}
                  className={inputClassName}
                />
              </label>

              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Selección máxima
                </span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={optionGroupDraft.maxSelections}
                  onChange={(event) =>
                    onOptionGroupChange("maxSelections", event.target.value)
                  }
                  disabled={
                    isCatalogBusy ||
                    optionGroupDraft.inputType === "SINGLE_SELECT"
                  }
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
                  value={optionGroupDraft.displayOrder}
                  onChange={(event) =>
                    onOptionGroupChange("displayOrder", event.target.value)
                  }
                  disabled={isCatalogBusy}
                  className={inputClassName}
                />
              </label>

              <div className="grid gap-2 pt-1 sm:grid-cols-2 md:pt-7 xl:grid-cols-1">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={optionGroupDraft.isRequired}
                    onChange={(event) =>
                      onOptionGroupChange("isRequired", event.target.checked)
                    }
                    disabled={isCatalogBusy}
                    className="h-4 w-4 rounded border-alquimia-border"
                  />
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Grupo obligatorio
                  </span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={optionGroupDraft.isActive}
                    onChange={(event) =>
                      onOptionGroupChange("isActive", event.target.checked)
                    }
                    disabled={isCatalogBusy}
                    className="h-4 w-4 rounded border-alquimia-border"
                  />
                  <span className="text-[13px] font-medium text-alquimia-black">
                    Grupo activo
                  </span>
                </label>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-alquimia-border bg-alquimia-soft/50 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-[13px] font-semibold text-alquimia-black">
                    Valores disponibles
                  </h3>
                  <p className="mt-1 text-[12px] text-alquimia-muted">
                    Agrega las opciones que podrá elegir el cliente.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onAddOptionValue}
                  disabled={isCatalogBusy}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-alquimia-border bg-alquimia-white px-4 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={14} />
                  Agregar valor
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {optionGroupDraft.values.map((value, index) => (
                  <article
                    key={value.id ?? `new-option-${index}`}
                    className="rounded-xl border border-alquimia-border bg-alquimia-white p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[12px] font-semibold uppercase tracking-wide text-alquimia-muted">
                        Valor {index + 1}
                      </p>

                      <button
                        type="button"
                        onClick={() => onRemoveOptionValue(index)}
                        disabled={
                          isCatalogBusy || optionGroupDraft.values.length === 1
                        }
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 size={13} />
                        Quitar
                      </button>
                    </div>

                    <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-6">
                      <label className="block">
                        <span className="text-[12px] font-medium text-alquimia-black">
                          Código interno*
                        </span>
                        <input
                          type="text"
                          value={value.code}
                          onChange={(event) =>
                            onOptionValueChange(
                              index,
                              "code",
                              event.target.value.toUpperCase(),
                            )
                          }
                          disabled={isCatalogBusy}
                          placeholder="AVENA"
                          className={inputClassName}
                        />
                        <p className="mt-1 text-[11px] text-alquimia-muted">
                          Ejemplo: AVENA
                        </p>
                      </label>

                      <label className="block xl:col-span-2">
                        <span className="text-[12px] font-medium text-alquimia-black">
                          Nombre que verá el cliente*
                        </span>
                        <input
                          type="text"
                          value={value.label}
                          onChange={(event) =>
                            onOptionValueChange(
                              index,
                              "label",
                              event.target.value,
                            )
                          }
                          disabled={isCatalogBusy}
                          placeholder="Leche de avena"
                          className={inputClassName}
                        />
                      </label>

                      <label className="block xl:col-span-2">
                        <span className="text-[12px] font-medium text-alquimia-black">
                          Descripción
                        </span>
                        <input
                          type="text"
                          value={value.description}
                          onChange={(event) =>
                            onOptionValueChange(
                              index,
                              "description",
                              event.target.value,
                            )
                          }
                          disabled={isCatalogBusy}
                          placeholder="Opcional"
                          className={inputClassName}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-medium text-alquimia-black">
                          Precio extra
                        </span>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={value.priceDelta}
                          onChange={(event) =>
                            onOptionValueChange(
                              index,
                              "priceDelta",
                              event.target.value,
                            )
                          }
                          disabled={isCatalogBusy}
                          className={inputClassName}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-medium text-alquimia-black">
                          Orden
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={value.displayOrder}
                          onChange={(event) =>
                            onOptionValueChange(
                              index,
                              "displayOrder",
                              event.target.value,
                            )
                          }
                          disabled={isCatalogBusy}
                          className={inputClassName}
                        />
                      </label>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 md:col-span-1 md:pt-7 xl:col-span-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={value.isDefault}
                            onChange={(event) =>
                              onOptionValueChange(
                                index,
                                "isDefault",
                                event.target.checked,
                              )
                            }
                            disabled={isCatalogBusy}
                            className="h-4 w-4 rounded border-alquimia-border"
                          />
                          <span className="text-[12px] font-medium text-alquimia-black">
                            Predeterminado
                          </span>
                        </label>

                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={value.isActive}
                            onChange={(event) =>
                              onOptionValueChange(
                                index,
                                "isActive",
                                event.target.checked,
                              )
                            }
                            disabled={isCatalogBusy}
                            className="h-4 w-4 rounded border-alquimia-border"
                          />
                          <span className="text-[12px] font-medium text-alquimia-black">
                            Activo
                          </span>
                        </label>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onSaveOptionGroup}
                disabled={isCatalogBusy}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingOptionGroup ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : editingOptionGroupId ? (
                  <Pencil size={15} />
                ) : (
                  <Plus size={15} />
                )}
                {editingOptionGroupId ? "Actualizar grupo" : "Crear grupo"}
              </button>
            </div>

            <div className="mt-6 border-t border-alquimia-border pt-5">
              {isLoadingOptionGroups ? (
                <div className="flex min-h-32 items-center justify-center gap-2 text-[13px] text-alquimia-muted">
                  <LoaderCircle size={17} className="animate-spin" />
                  Cargando catálogo de opciones...
                </div>
              ) : optionGroups.length === 0 ? (
                <div className="rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-6 text-center text-[13px] text-alquimia-muted">
                  Todavía no existen grupos de opciones reutilizables.
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {[...optionGroups]
                    .sort(
                      (first, second) =>
                        first.displayOrder - second.displayOrder,
                    )
                    .map((group) => {
                      const isDeleting = deletingOptionGroupId === group.id;
                      const isEditing = editingOptionGroupId === group.id;
                      const isAssigned = optionAssignments.some(
                        (assignment) => assignment.optionGroup.id === group.id,
                      );

                      return (
                        <article
                          key={group.id}
                          className={`rounded-xl border px-4 py-4 transition ${
                            isEditing
                              ? "border-alquimia-gold bg-alquimia-gold/5"
                              : "border-alquimia-border bg-alquimia-white hover:border-alquimia-gold/60"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="truncate text-[14px] font-semibold text-alquimia-black">
                                  {group.name}
                                </h3>
                                <StatusBadge isActive={group.isActive} />
                              </div>
                              <p className="mt-1 text-[12px] font-medium text-alquimia-muted">
                                {group.code} ·{" "}
                                {optionInputTypeLabels[group.inputType]}
                              </p>
                            </div>

                            <span className="shrink-0 rounded-full bg-alquimia-soft px-2.5 py-1 text-[11px] font-semibold text-alquimia-muted">
                              Orden {group.displayOrder}
                            </span>
                          </div>

                          {group.description && (
                            <p className="mt-3 line-clamp-2 text-[12px] leading-5 text-alquimia-muted">
                              {group.description}
                            </p>
                          )}

                          <div className="mt-4 space-y-2">
                            {group.values
                              .slice()
                              .sort(
                                (first, second) =>
                                  first.displayOrder - second.displayOrder,
                              )
                              .slice(0, 4)
                              .map((value) => (
                                <div
                                  key={value.id}
                                  className="flex items-center justify-between gap-3 text-[12px]"
                                >
                                  <span
                                    className={`truncate font-medium ${
                                      value.isActive
                                        ? "text-alquimia-black"
                                        : "text-alquimia-muted line-through"
                                    }`}
                                  >
                                    {value.label}
                                    {value.isDefault ? " · Predeterminado" : ""}
                                  </span>
                                  <span className="shrink-0 text-alquimia-muted">
                                    {formatPriceDelta(value.priceDelta)}
                                  </span>
                                </div>
                              ))}

                            {group.values.length > 4 && (
                              <p className="text-[11px] font-semibold text-alquimia-gold">
                                + {group.values.length - 4} valores más
                              </p>
                            )}
                          </div>

                          <div className="mt-4 flex items-center gap-2 border-t border-alquimia-border pt-3">
                            <button
                              type="button"
                              onClick={() => onEditOptionGroup(group.id)}
                              disabled={isCatalogBusy}
                              className="flex flex-1 items-center justify-center gap-2 rounded-md border border-alquimia-border px-3 py-2 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Pencil size={14} />
                              Editar
                            </button>

                            <button
                              type="button"
                              onClick={() => onDeleteOptionGroup(group.id)}
                              disabled={isCatalogBusy || isAssigned}
                              title={
                                isAssigned
                                  ? "Quita primero este grupo del producto"
                                  : undefined
                              }
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                              aria-label={`Eliminar ${group.name}`}
                            >
                              {isDeleting ? (
                                <LoaderCircle
                                  size={15}
                                  className="animate-spin"
                                />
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
            </div>
          </>
        )}
      </section>
    </div>
  );
}
