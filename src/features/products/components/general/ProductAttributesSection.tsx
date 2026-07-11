import { Pencil, Plus, Trash2 } from "lucide-react"
import type {
    ProductAttributeInputType,
    ProductAttributePayload,
    ProductAttributeRecord,
} from "../../services/productAttributeService"

interface ProductAttributesSectionProps {
    isCreating: boolean
    isSaving: boolean
    attributes: ProductAttributeRecord[]
    attributeDraft: ProductAttributePayload
    editingAttributeId: string | null
    onAttributeChange: (
        field: keyof ProductAttributePayload,
        value: ProductAttributePayload[keyof ProductAttributePayload],
    ) => void
    onEditAttribute: (attribute: ProductAttributeRecord) => void
    onSaveAttribute: () => void
    onDeleteAttribute: (attributeId: string) => void
    onCancelAttributeEdit: () => void
}

const inputTypeLabels: Record<ProductAttributeInputType, string> = {
    TEXT: "Texto",
    NUMBER: "Número",
    BOOLEAN: "Booleano",
    DATE: "Fecha",
    JSON: "JSON",
}

function getAttributeValue(attribute: ProductAttributeRecord) {
    return `${attribute.value || "-"}${attribute.unit ? ` ${attribute.unit}` : ""}`
}

export function ProductAttributesSection({
    isCreating,
    isSaving,
    attributes,
    attributeDraft,
    editingAttributeId,
    onAttributeChange,
    onEditAttribute,
    onSaveAttribute,
    onDeleteAttribute,
    onCancelAttributeEdit,
}: ProductAttributesSectionProps) {
    return (
        <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                    <h2 className="text-[15px] font-semibold text-alquimia-black">
                        Atributos
                    </h2>

                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                        Datos técnicos o comerciales como origen, altura, proceso o perfil.
                    </p>
                </div>

                {editingAttributeId && (
                    <button
                        type="button"
                        onClick={onCancelAttributeEdit}
                        className="text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black"
                    >
                        Cancelar edición
                    </button>
                )}
            </div>

            {isCreating ? (
                <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
                    Guarda primero el producto para poder crear atributos.
                </div>
            ) : (
                <>
                    <div className="mt-5 grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Código*
                            </span>

                            <input
                                type="text"
                                value={attributeDraft.code ?? ""}
                                onChange={(event) =>
                                    onAttributeChange("code", event.target.value.toUpperCase())
                                }
                                placeholder="Ejemplo: ORIGIN"
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Etiqueta*
                            </span>

                            <input
                                type="text"
                                value={attributeDraft.label ?? ""}
                                onChange={(event) =>
                                    onAttributeChange("label", event.target.value)
                                }
                                placeholder="Ejemplo: Origin"
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Grupo
                            </span>

                            <input
                                type="text"
                                value={attributeDraft.groupCode ?? ""}
                                onChange={(event) =>
                                    onAttributeChange("groupCode", event.target.value.toUpperCase())
                                }
                                placeholder="Ejemplo: COFFEE_PROFILE"
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Tipo
                            </span>

                            <select
                                value={attributeDraft.inputType ?? "TEXT"}
                                onChange={(event) =>
                                    onAttributeChange(
                                        "inputType",
                                        event.target.value as ProductAttributeInputType,
                                    )
                                }
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            >
                                <option value="TEXT">Texto</option>
                                <option value="NUMBER">Número</option>
                                <option value="BOOLEAN">Booleano</option>
                                <option value="DATE">Fecha</option>
                                <option value="JSON">JSON</option>
                            </select>
                        </label>

                        {(attributeDraft.inputType ?? "TEXT") === "TEXT" && (
                            <label className="block lg:col-span-2">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Valor
                                </span>

                                <input
                                    type="text"
                                    value={attributeDraft.valueText ?? ""}
                                    onChange={(event) =>
                                        onAttributeChange("valueText", event.target.value)
                                    }
                                    placeholder="Ejemplo: Caranavi, Bolivia"
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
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
                                    value={attributeDraft.valueNumber ?? ""}
                                    onChange={(event) =>
                                        onAttributeChange(
                                            "valueNumber",
                                            event.target.value === ""
                                                ? null
                                                : Number(event.target.value),
                                        )
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>
                        )}

                        {attributeDraft.inputType === "DATE" && (
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Fecha
                                </span>

                                <input
                                    type="date"
                                    value={attributeDraft.valueDate ?? ""}
                                    onChange={(event) =>
                                        onAttributeChange("valueDate", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>
                        )}

                        {attributeDraft.inputType === "JSON" && (
                            <label className="block lg:col-span-2 xl:col-span-4">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    JSON
                                </span>

                                <textarea
                                    value={attributeDraft.valueJson ?? ""}
                                    onChange={(event) =>
                                        onAttributeChange("valueJson", event.target.value)
                                    }
                                    rows={4}
                                    className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>
                        )}

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Unidad
                            </span>

                            <input
                                type="text"
                                value={attributeDraft.unit ?? ""}
                                onChange={(event) =>
                                    onAttributeChange("unit", event.target.value)
                                }
                                placeholder="Ejemplo: msnm"
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Orden
                            </span>

                            <input
                                type="number"
                                min={0}
                                value={attributeDraft.displayOrder ?? 0}
                                onChange={(event) =>
                                    onAttributeChange("displayOrder", Number(event.target.value))
                                }
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>
                    </div>

                    {attributeDraft.inputType === "BOOLEAN" && (
                        <label className="mt-4 flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={Boolean(attributeDraft.valueBoolean)}
                                onChange={(event) =>
                                    onAttributeChange("valueBoolean", event.target.checked)
                                }
                                className="h-4 w-4 rounded border-alquimia-border"
                            />

                            <span className="text-[13px] font-medium text-alquimia-black">
                                Valor verdadero
                            </span>
                        </label>
                    )}

                    <div className="mt-4 flex flex-wrap gap-4">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={Boolean(attributeDraft.isVisible)}
                                onChange={(event) =>
                                    onAttributeChange("isVisible", event.target.checked)
                                }
                                className="h-4 w-4 rounded border-alquimia-border"
                            />

                            <span className="text-[13px] font-medium text-alquimia-black">
                                Visible
                            </span>
                        </label>

                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={Boolean(attributeDraft.isFilterable)}
                                onChange={(event) =>
                                    onAttributeChange("isFilterable", event.target.checked)
                                }
                                className="h-4 w-4 rounded border-alquimia-border"
                            />

                            <span className="text-[13px] font-medium text-alquimia-black">
                                Filtrable
                            </span>
                        </label>
                    </div>

                    <div className="mt-5 flex justify-end">
                        <button
                            type="button"
                            onClick={onSaveAttribute}
                            disabled={isSaving}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Plus size={15} />
                            {editingAttributeId ? "Actualizar atributo" : "Agregar atributo"}
                        </button>
                    </div>

                    <div className="mt-6 overflow-hidden rounded-xl border border-alquimia-border">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-alquimia-border bg-alquimia-soft">
                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Atributo
                                    </th>
                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Tipo
                                    </th>
                                    <th className="px-4 py-3 text-[12px] font-bold uppercase text-alquimia-black">
                                        Valor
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
                                {attributes.map((attribute) => (
                                    <tr
                                        key={attribute.id}
                                        className="border-b border-alquimia-border transition hover:bg-alquimia-cream/40"
                                    >
                                        <td className="px-4 py-3">
                                            <p className="font-semibold text-alquimia-black">
                                                {attribute.label}
                                            </p>

                                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                                {attribute.code} · {attribute.groupCode}
                                            </p>
                                        </td>

                                        <td className="px-4 py-3 text-[13px] font-medium text-alquimia-black">
                                            {inputTypeLabels[attribute.inputType]}
                                        </td>

                                        <td className="px-4 py-3 text-[13px] font-semibold text-alquimia-black">
                                            {getAttributeValue(attribute)}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-2">
                                                {attribute.isVisible && (
                                                    <span className="rounded-full bg-alquimia-success/10 px-3 py-1 text-[12px] font-semibold text-alquimia-success">
                                                        Visible
                                                    </span>
                                                )}

                                                {attribute.isFilterable && (
                                                    <span className="rounded-full bg-alquimia-muted/10 px-3 py-1 text-[12px] font-semibold text-alquimia-muted">
                                                        Filtrable
                                                    </span>
                                                )}

                                                {!attribute.isVisible && !attribute.isFilterable && (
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
                                                    onClick={() => onEditAttribute(attribute)}
                                                    disabled={isSaving}
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <Pencil size={14} />
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => onDeleteAttribute(attribute.id)}
                                                    disabled={isSaving}
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <Trash2 size={14} />
                                                    Quitar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {attributes.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-8 text-center text-sm font-medium text-alquimia-muted"
                                        >
                                            No hay atributos registrados.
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