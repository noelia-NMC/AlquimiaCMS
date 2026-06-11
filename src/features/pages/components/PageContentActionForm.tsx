import { Save } from "lucide-react"
import type { CommonTypeOption, SectionLanguage } from "../types/page.types"
import type { ActionContentFormValues } from "../types/pageContent.types"

interface PageContentActionFormProps {
    values: ActionContentFormValues
    language: SectionLanguage
    actionTypes: CommonTypeOption[]
    linkTypes: CommonTypeOption[]
    linkTargetTypes: CommonTypeOption[]
    submitLabel: string
    isSaving?: boolean
    onChange: (
        field: keyof ActionContentFormValues,
        value: string | number,
    ) => void
    onSubmit: () => void
}

function renderTypeOptions(types: CommonTypeOption[], emptyLabel: string) {
    return (
        <>
            <option value="">{emptyLabel}</option>

            {types.map((type) => (
                <option key={type.id} value={type.id}>
                    {type.code}
                </option>
            ))}
        </>
    )
}

export function PageContentActionForm({
    values,
    language,
    actionTypes,
    linkTypes,
    linkTargetTypes,
    submitLabel,
    isSaving = false,
    onChange,
    onSubmit,
}: PageContentActionFormProps) {
    return (
        <div className="mt-5 grid gap-5 md:grid-cols-2">
            {language === "es" ? (
                <label className="block md:col-span-2">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Label en español
                    </span>

                    <input
                        value={values.labelEs}
                        onChange={(event) =>
                            onChange("labelEs", event.target.value)
                        }
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Ver más"
                    />
                </label>
            ) : (
                <>
                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Label default / English
                        </span>

                        <input
                            value={values.label}
                            onChange={(event) =>
                                onChange("label", event.target.value)
                            }
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            placeholder="View more"
                        />
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            URL
                        </span>

                        <input
                            value={values.url}
                            onChange={(event) =>
                                onChange("url", event.target.value)
                            }
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            placeholder="https://..."
                        />
                    </label>

                    {actionTypes.length > 0 ? (
                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Action type
                            </span>

                            <select
                                value={values.actionTypeId}
                                onChange={(event) =>
                                    onChange("actionTypeId", event.target.value)
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            >
                                {renderTypeOptions(actionTypes, "Sin asignar")}
                            </select>
                        </label>
                    ) : null}

                    {linkTypes.length > 0 ? (
                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Link type
                            </span>

                            <select
                                value={values.linkTypeId}
                                onChange={(event) =>
                                    onChange("linkTypeId", event.target.value)
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            >
                                {renderTypeOptions(linkTypes, "Sin asignar")}
                            </select>
                        </label>
                    ) : null}

                    {linkTargetTypes.length > 0 ? (
                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Link target
                            </span>

                            <select
                                value={values.linkTargetId}
                                onChange={(event) =>
                                    onChange("linkTargetId", event.target.value)
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            >
                                {renderTypeOptions(linkTargetTypes, "Sin asignar")}
                            </select>
                        </label>
                    ) : null}

                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Orden
                        </span>

                        <input
                            type="number"
                            value={values.displayOrder}
                            onChange={(event) =>
                                onChange("displayOrder", Number(event.target.value))
                            }
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        />
                    </label>
                </>
            )}

            <div className="flex justify-end md:col-span-2">
                <button
                    type="button"
                    disabled={isSaving}
                    onClick={onSubmit}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Save className="h-4 w-4" />
                    {isSaving ? "Guardando..." : submitLabel}
                </button>
            </div>
        </div>
    )
}