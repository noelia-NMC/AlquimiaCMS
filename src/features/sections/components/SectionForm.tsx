import { ChevronDown } from "lucide-react"
import type {
    CommonTypeOption,
    SectionFormValues,
    SectionPageOption,
    SectionRenderLevel,
} from "../types/section.types"

interface SectionBaseFormProps {
    values: SectionFormValues
    displayTypes: CommonTypeOption[]
    pageOptions?: SectionPageOption[]
    submitLabel: string
    isSubmitting?: boolean
    showPageIdField?: boolean
    isLoadingPages?: boolean
    onChange: (values: SectionFormValues) => void
    onSubmit: () => void
    onCancel: () => void
}

const renderLevelOptions: SectionRenderLevel[] = ["ONE_LEVEL", "ZERO_LEVEL"]

function getDisplayTypeLabel(displayType: CommonTypeOption) {
    return displayType.description?.trim()
        ? `${displayType.description} (${displayType.code})`
        : displayType.code
}

export function SectionBaseForm({
    values,
    displayTypes,
    pageOptions = [],
    submitLabel,
    isSubmitting = false,
    showPageIdField = false,
    isLoadingPages = false,
    onChange,
    onSubmit,
    onCancel,
}: SectionBaseFormProps) {
    function updateValue<Key extends keyof SectionFormValues>(
        field: Key,
        value: SectionFormValues[Key],
    ) {
        onChange({
            ...values,
            [field]: value,
        })
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault()
                onSubmit()
            }}
            className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm"
        >
            <div className="border-b border-alquimia-border px-5 py-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-alquimia-muted">
                    Estructura
                </p>

                <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                    Datos base de la sección
                </h2>

                <p className="mt-1 text-sm font-semibold leading-6 text-alquimia-black">
                    Define la estructura general de la sección. Las cards se asignan
                    después desde el panel de edición usando cards ya existentes.
                </p>
            </div>

            <div className="grid gap-5 p-5 lg:grid-cols-2">
                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Nombre de la sección<span className="text-alquimia-danger">*</span>
                    </span>

                    <input
                        value={values.name}
                        onChange={(event) => updateValue("name", event.target.value)}
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Section 1 - Home"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Tipo visual<span className="text-alquimia-danger">*</span>
                    </span>

                    <span className="relative block">
                        <select
                            value={values.displayTypeId}
                            onChange={(event) =>
                                updateValue("displayTypeId", event.target.value)
                            }
                            className="h-12 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        >
                            <option value="">Seleccionar tipo visual</option>

                            {displayTypes.map((displayType) => (
                                <option key={displayType.id} value={displayType.id}>
                                    {getDisplayTypeLabel(displayType)}
                                </option>
                            ))}
                        </select>

                        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                    </span>

                    <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                        Se carga dinámicamente desde los grupos CONTENT_* del backend.
                    </p>
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Title
                    </span>

                    <input
                        value={values.title}
                        onChange={(event) => updateValue("title", event.target.value)}
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Nuestros productos"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Description
                    </span>

                    <input
                        value={values.description}
                        onChange={(event) =>
                            updateValue("description", event.target.value)
                        }
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Descubre nuestra colección destacada"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Title EN
                    </span>

                    <input
                        value={values.titleEn}
                        onChange={(event) => updateValue("titleEn", event.target.value)}
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Our products"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Description EN
                    </span>

                    <input
                        value={values.descriptionEn}
                        onChange={(event) =>
                            updateValue("descriptionEn", event.target.value)
                        }
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Discover our collection"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Title ES
                    </span>

                    <input
                        value={values.titleEs}
                        onChange={(event) => updateValue("titleEs", event.target.value)}
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Nuestros productos"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Description ES
                    </span>

                    <input
                        value={values.descriptionEs}
                        onChange={(event) =>
                            updateValue("descriptionEs", event.target.value)
                        }
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Descubre nuestra colección destacada"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Orden<span className="text-alquimia-danger">*</span>
                    </span>

                    <input
                        type="number"
                        min={0}
                        value={values.displayOrder}
                        onChange={(event) =>
                            updateValue("displayOrder", Number(event.target.value))
                        }
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Nivel de render<span className="text-alquimia-danger">*</span>
                    </span>

                    <span className="relative block">
                        <select
                            value={values.typeLevel}
                            onChange={(event) =>
                                updateValue(
                                    "typeLevel",
                                    event.target.value as SectionRenderLevel,
                                )
                            }
                            className="h-12 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        >
                            {renderLevelOptions.map((renderLevel) => (
                                <option key={renderLevel} value={renderLevel}>
                                    {renderLevel}
                                </option>
                            ))}
                        </select>

                        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                    </span>
                </label>

                {showPageIdField ? (
                    <label className="block lg:col-span-2">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Página opcional
                        </span>

                        <span className="relative block">
                            <select
                                value={values.pageId ?? ""}
                                onChange={(event) =>
                                    updateValue("pageId", event.target.value)
                                }
                                disabled={isLoadingPages}
                                className="h-12 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 pr-10 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <option value="">
                                    {isLoadingPages
                                        ? "Cargando páginas..."
                                        : "Crear sección sin asignar a página"}
                                </option>

                                {pageOptions.map((page) => (
                                    <option key={page.id} value={page.id}>
                                        {page.name}
                                        {page.path ? ` - ${page.path}` : ""}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                        </span>

                        <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                            Si no seleccionas una página, la sección quedará libre para
                            asignarla después.
                        </p>
                    </label>
                ) : null}

                <label className="flex min-h-12 items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 lg:col-span-2">
                    <input
                        type="checkbox"
                        checked={values.isVisible}
                        onChange={(event) =>
                            updateValue("isVisible", event.target.checked)
                        }
                        className="h-4 w-4 accent-alquimia-black"
                    />

                    <span className="text-sm font-bold text-alquimia-black">
                        Sección visible
                    </span>
                </label>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-alquimia-border px-5 py-5 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? "Guardando..." : submitLabel}
                </button>
            </div>
        </form>
    )
}