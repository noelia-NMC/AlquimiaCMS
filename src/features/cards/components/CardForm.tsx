import { ChevronDown, Save } from "lucide-react"
import type {
    CardAlignmentValue,
    CardFormValues,
    CardLanguage,
} from "../types/card.types"

interface CardFormProps {
    values: CardFormValues
    language: CardLanguage
    submitLabel: string
    isSubmitting?: boolean
    onChange: (values: CardFormValues) => void
    onSubmit: () => void
    onCancel: () => void
}

const languageLabels: Record<
    CardLanguage,
    {
        title: string
        subtitle: string
        content: string
        titlePlaceholder: string
        subtitlePlaceholder: string
        contentPlaceholder: string
        helper: string
    }
> = {
    en: {
        title: "Title default / English",
        subtitle: "Subtitle default / English",
        content: "Content default / English",
        titlePlaceholder: "Discover our featured coffees",
        subtitlePlaceholder: "Premium category",
        contentPlaceholder: "Detailed content...",
        helper:
            "Este contenido es el base/default de la card y se guarda directamente en title, subtitle y content.",
    },
    es: {
        title: "Título español",
        subtitle: "Subtítulo español",
        content: "Contenido español",
        titlePlaceholder: "Nuestro producto destacado",
        subtitlePlaceholder: "Categoría premium",
        contentPlaceholder: "Descripción detallada...",
        helper:
            "Este contenido se guarda dentro de texts.es para la versión en español.",
    },
}

function getLanguageValue(
    values: CardFormValues,
    language: CardLanguage,
    field: "title" | "subtitle" | "content",
) {
    if (language === "es") {
        const spanishMap = {
            title: values.titleEs,
            subtitle: values.subtitleEs,
            content: values.contentEs,
        }

        return spanishMap[field]
    }

    return values[field]
}

function isValidHexColor(value: string) {
    return /^#[0-9A-Fa-f]{6}$/.test(value.trim())
}

export function CardForm({
    values,
    language,
    submitLabel,
    isSubmitting = false,
    onChange,
    onSubmit,
    onCancel,
}: CardFormProps) {
    const text = languageLabels[language]

    function updateValue<K extends keyof CardFormValues>(
        field: K,
        value: CardFormValues[K],
    ) {
        onChange({
            ...values,
            [field]: value,
        })
    }

    function updateLanguageValue(
        field: "title" | "subtitle" | "content",
        value: string,
    ) {
        if (language === "es") {
            const spanishFieldMap = {
                title: "titleEs",
                subtitle: "subtitleEs",
                content: "contentEs",
            } as const

            updateValue(spanishFieldMap[field], value)
            return
        }

        updateValue(field, value)
    }

    function updateColorField(field: "color" | "background", value: string) {
        updateValue(field, value)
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
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-alquimia-muted">
                    Card
                </p>

                <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                    Datos de la card
                </h2>

                <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                    {text.helper}
                </p>
            </div>

            <div className="space-y-5 px-5 py-5">
                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        {text.title}
                        {language === "en" ? (
                            <span className="text-alquimia-danger">*</span>
                        ) : null}
                    </span>

                    <input
                        value={getLanguageValue(values, language, "title")}
                        onChange={(event) =>
                            updateLanguageValue("title", event.target.value)
                        }
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder={text.titlePlaceholder}
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        {text.subtitle}
                    </span>

                    <input
                        value={getLanguageValue(values, language, "subtitle")}
                        onChange={(event) =>
                            updateLanguageValue("subtitle", event.target.value)
                        }
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder={text.subtitlePlaceholder}
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        {text.content}
                    </span>

                    <textarea
                        value={getLanguageValue(values, language, "content")}
                        onChange={(event) =>
                            updateLanguageValue("content", event.target.value)
                        }
                        rows={5}
                        className="w-full resize-y rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder={text.contentPlaceholder}
                    />
                </label>

                <div className="grid gap-5 lg:grid-cols-3">
                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Orden
                        </span>

                        <input
                            type="number"
                            min={0}
                            value={values.displayOrder}
                            onChange={(event) =>
                                updateValue(
                                    "displayOrder",
                                    Number(event.target.value),
                                )
                            }
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        />
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Alineación opcional
                        </span>

                        <span className="relative block">
                            <select
                                value={values.alignment}
                                onChange={(event) =>
                                    updateValue(
                                        "alignment",
                                        event.target.value as CardAlignmentValue,
                                    )
                                }
                                className="h-12 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            >
                                <option value="">Sin selección</option>
                                <option value="LEFT">LEFT</option>
                                <option value="CENTER">CENTER</option>
                                <option value="RIGHT">RIGHT</option>
                            </select>

                            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                        </span>

                        <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                            Si queda vacío, se enviará como null.
                        </p>
                    </label>

                    <label className="flex items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3 lg:mt-6">
                        <input
                            type="checkbox"
                            checked={values.isVisible}
                            onChange={(event) =>
                                updateValue("isVisible", event.target.checked)
                            }
                            className="h-4 w-4 accent-alquimia-black"
                        />

                        <span className="text-sm font-bold text-alquimia-black">
                            Card visible
                        </span>
                    </label>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Color de texto opcional
                        </span>

                        <div className="flex gap-3">
                            <input
                                type="color"
                                value={
                                    isValidHexColor(values.color)
                                        ? values.color
                                        : "#1A1A1A"
                                }
                                onChange={(event) =>
                                    updateColorField("color", event.target.value)
                                }
                                className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-alquimia-border bg-alquimia-white p-1"
                                aria-label="Seleccionar color de texto"
                            />

                            <input
                                value={values.color}
                                onChange={(event) =>
                                    updateColorField("color", event.target.value)
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder="#1A1A1A"
                            />
                        </div>

                        <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                            Puedes dejarlo vacío para enviarlo como null.
                        </p>
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Background opcional
                        </span>

                        <div className="flex gap-3">
                            <input
                                type="color"
                                value={
                                    isValidHexColor(values.background)
                                        ? values.background
                                        : "#F5F5F5"
                                }
                                onChange={(event) =>
                                    updateColorField(
                                        "background",
                                        event.target.value,
                                    )
                                }
                                className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-alquimia-border bg-alquimia-white p-1"
                                aria-label="Seleccionar background"
                            />

                            <input
                                value={values.background}
                                onChange={(event) =>
                                    updateColorField(
                                        "background",
                                        event.target.value,
                                    )
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder="#F5F5F5"
                            />
                        </div>

                        <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                            Puedes dejarlo vacío para enviarlo como null.
                        </p>
                    </label>
                </div>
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
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Save className="h-4 w-4" />
                    {isSubmitting ? "Guardando..." : submitLabel}
                </button>
            </div>
        </form>
    )
}