import { Check, ChevronDown, Globe2 } from "lucide-react"
import { useState } from "react"
import type {
    CommonTypeOption,
    SectionFormValues,
    SectionLanguage,
    SectionPageOption,
    SectionRenderLevel,
} from "../types/section.types"

interface SectionBaseFormProps {
    values: SectionFormValues
    displayTypes: CommonTypeOption[]
    pageOptions?: SectionPageOption[]
    submitLabel: string
    isSubmitting?: boolean
    isLoadingPages?: boolean
    showPageIdField?: boolean
    onChange: (values: SectionFormValues) => void
    onSubmit: () => void
    onCancel: () => void
}

const languageLabels: Record<SectionLanguage, string> = {
    es: "Español",
    en: "English",
}

function getDisplayTypeLabel(displayType: CommonTypeOption) {
    return displayType.code
}

function getCurrentTitle(values: SectionFormValues, language: SectionLanguage) {
    if (language === "en") {
        return values.titleEn
    }

    return values.titleEs || values.title
}

function getCurrentDescription(
    values: SectionFormValues,
    language: SectionLanguage,
) {
    if (language === "en") {
        return values.descriptionEn
    }

    return values.descriptionEs || values.description
}

function getTitleLabel(language: SectionLanguage) {
    return language === "en" ? "Title / English" : "Título / Español"
}

function getDescriptionLabel(language: SectionLanguage) {
    return language === "en" ? "Description / English" : "Descripción / Español"
}

function getTitlePlaceholder(language: SectionLanguage) {
    return language === "en" ? "Our products" : "Nuestros productos"
}

function getDescriptionPlaceholder(language: SectionLanguage) {
    return language === "en"
        ? "Discover our collection"
        : "Descubre nuestra colección destacada"
}

export function SectionBaseForm({
    values,
    displayTypes,
    pageOptions = [],
    submitLabel,
    isSubmitting = false,
    isLoadingPages = false,
    showPageIdField = false,
    onChange,
    onSubmit,
    onCancel,
}: SectionBaseFormProps) {
    const [contentLanguage, setContentLanguage] = useState<SectionLanguage>("es")
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)

    function updateValue<K extends keyof SectionFormValues>(
        field: K,
        value: SectionFormValues[K],
    ) {
        onChange({
            ...values,
            [field]: value,
        })
    }

    function updateRenderLevel(value: string) {
        const nextLevel: SectionRenderLevel =
            value === "ZERO_LEVEL" ? "ZERO_LEVEL" : "ONE_LEVEL"

        updateValue("typeLevel", nextLevel)
    }

    function updateTitle(value: string) {
        if (contentLanguage === "en") {
            const shouldMirrorToBase =
                !values.title.trim() ||
                values.title.trim() === values.titleEn.trim()

            onChange({
                ...values,
                titleEn: value,
                title: shouldMirrorToBase ? value : values.title,
            })

            return
        }

        onChange({
            ...values,
            title: value,
            titleEs: value,
        })
    }

    function updateDescription(value: string) {
        if (contentLanguage === "en") {
            const shouldMirrorToBase =
                !values.description.trim() ||
                values.description.trim() === values.descriptionEn.trim()

            onChange({
                ...values,
                descriptionEn: value,
                description: shouldMirrorToBase ? value : values.description,
            })

            return
        }

        onChange({
            ...values,
            description: value,
            descriptionEs: value,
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
            <div className="border-b border-alquimia-border px-5 py-5 sm:px-6">
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-alquimia-muted">
                    Estructura
                </p>

                <h2 className="mt-3 text-2xl font-bold text-alquimia-black">
                    Datos base de la sección
                </h2>

                <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                    Define el nombre, tipo visual, orden, visibilidad y textos base
                    de la sección.
                </p>
            </div>

            <div className="space-y-6 px-5 py-6 sm:px-6">
                <section className="grid gap-5 lg:grid-cols-2">
                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Nombre de la sección
                            <span className="text-alquimia-danger">*</span>
                        </span>

                        <input
                            value={values.name}
                            onChange={(event) =>
                                updateValue("name", event.target.value)
                            }
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            placeholder="Section 1 - Home"
                        />
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Tipo visual
                        </span>

                        <span className="relative block">
                            <select
                                value={values.displayTypeId}
                                onChange={(event) =>
                                    updateValue("displayTypeId", event.target.value)
                                }
                                className="h-12 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            >
                                <option value="">Sin asignar</option>

                                {displayTypes.map((displayType) => (
                                    <option
                                        key={displayType.id}
                                        value={displayType.id}
                                    >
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
                </section>

                <section className="rounded-2xl border border-alquimia-border bg-alquimia-cream/20">
                    <div className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                                Textos de sección
                            </p>

                            <p className="mt-1 text-sm font-semibold text-alquimia-black">
                                El contenido principal siempre se guarda en title y
                                description. Además se sincroniza con texts.default,
                                texts.es o texts.en según corresponda.
                            </p>
                        </div>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setIsLanguageOpen(
                                        (currentValue) => !currentValue,
                                    )
                                }
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-4 text-sm font-bold text-alquimia-white transition hover:bg-alquimia-black/90"
                            >
                                <Globe2 className="h-4 w-4" />
                                {languageLabels[contentLanguage]}
                                <ChevronDown className="h-4 w-4" />
                            </button>

                            {isLanguageOpen ? (
                                <div className="absolute right-0 top-12 z-20 w-40 rounded-xl border border-alquimia-border bg-alquimia-white p-1 shadow-xl">
                                    {(["es", "en"] as SectionLanguage[]).map(
                                        (language) => (
                                            <button
                                                key={language}
                                                type="button"
                                                onClick={() => {
                                                    setContentLanguage(language)
                                                    setIsLanguageOpen(false)
                                                }}
                                                className="flex h-10 w-full items-center justify-between rounded-lg px-3 text-left text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/50"
                                            >
                                                {languageLabels[language]}

                                                {contentLanguage === language ? (
                                                    <Check className="h-4 w-4" />
                                                ) : null}
                                            </button>
                                        ),
                                    )}
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <div className="grid gap-5 p-5 lg:grid-cols-2">
                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                {getTitleLabel(contentLanguage)}
                            </span>

                            <input
                                value={getCurrentTitle(values, contentLanguage)}
                                onChange={(event) =>
                                    updateTitle(event.target.value)
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder={getTitlePlaceholder(contentLanguage)}
                            />
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                {getDescriptionLabel(contentLanguage)}
                            </span>

                            <input
                                value={getCurrentDescription(
                                    values,
                                    contentLanguage,
                                )}
                                onChange={(event) =>
                                    updateDescription(event.target.value)
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder={getDescriptionPlaceholder(
                                    contentLanguage,
                                )}
                            />
                        </label>
                    </div>
                </section>

                <section className="grid gap-5 lg:grid-cols-2">
                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Orden
                            <span className="text-alquimia-danger">*</span>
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
                            Nivel de render
                            <span className="text-alquimia-danger">*</span>
                        </span>

                        <span className="relative block">
                            <select
                                value={values.typeLevel}
                                onChange={(event) =>
                                    updateRenderLevel(event.target.value)
                                }
                                className="h-12 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            >
                                <option value="ONE_LEVEL">ONE_LEVEL</option>
                                <option value="ZERO_LEVEL">ZERO_LEVEL</option>
                            </select>

                            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                        </span>
                    </label>
                </section>

                {showPageIdField ? (
                    <label className="block">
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
                                className="h-12 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-10 text-sm font-bold text-alquimia-black outline-none transition disabled:cursor-not-allowed disabled:opacity-60 focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            >
                                <option value="">
                                    Crear sección sin asignar a página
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
                            Si no seleccionas una página, la sección quedará libre
                            para asignarla después.
                        </p>
                    </label>
                ) : null}

                <label className="flex items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-cream/20 px-4 py-3">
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

            <div className="flex flex-col-reverse gap-3 border-t border-alquimia-border px-5 py-5 sm:flex-row sm:justify-end sm:px-6">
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