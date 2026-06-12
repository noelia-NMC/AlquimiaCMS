import { Save } from "lucide-react"
import { useEffect, useState } from "react"
import { updatePageSectionContent } from "../services/pageSectionContentService"
import type {
    BuilderTexts,
    CommonTypeOption,
    PageSection,
    PageTypeLevel,
    SectionLanguage,
} from "../types/page.types"
import type { SectionBaseContentFormValues } from "../types/pageContent.types"

interface PageSectionBaseContentPanelProps {
    section: PageSection
    language: SectionLanguage
    displayTypes: CommonTypeOption[]
    onRefresh: () => Promise<void>
    onSuccess: (message: string) => void
    onError: (message: string) => void
}

function resolveDisplayTypeId(
    section: PageSection,
    displayTypes: CommonTypeOption[],
) {
    if (section.displayTypeId?.trim()) {
        return section.displayTypeId
    }

    const normalizedCode = (section.displayTypeCode ?? section.template ?? "")
        .trim()
        .toUpperCase()

    if (!normalizedCode) {
        return ""
    }

    return (
        displayTypes.find((type) => {
            return type.code.trim().toUpperCase() === normalizedCode
        })?.id ?? ""
    )
}

function getTextValue(value?: string | null) {
    return typeof value === "string" ? value.trim() : ""
}

function getSectionTitle(section: PageSection) {
    return (
        getTextValue(section.title) ||
        getTextValue(section.texts?.default?.title) ||
        getTextValue(section.texts?.es?.title) ||
        getTextValue(section.texts?.en?.title)
    )
}

function getSectionDescription(section: PageSection) {
    return (
        getTextValue(section.description) ||
        getTextValue(section.texts?.default?.description) ||
        getTextValue(section.texts?.es?.description) ||
        getTextValue(section.texts?.en?.description)
    )
}

function createFormValues(
    section: PageSection,
    displayTypes: CommonTypeOption[],
): SectionBaseContentFormValues {
    const baseTitle = getSectionTitle(section)
    const baseDescription = getSectionDescription(section)

    return {
        name: section.name,
        title: getTextValue(section.texts?.es?.title) || baseTitle,
        description:
            getTextValue(section.texts?.es?.description) || baseDescription,
        titleEn: getTextValue(section.texts?.en?.title),
        descriptionEn: getTextValue(section.texts?.en?.description),
        displayTypeId: resolveDisplayTypeId(section, displayTypes),
        displayOrder: section.order,
        isVisible: section.isVisible,
        typeLevel: section.typeLevel,
    }
}

function createNextTexts(
    section: PageSection,
    values: SectionBaseContentFormValues,
    language: SectionLanguage,
    nextTitle: string,
    nextDescription: string,
): BuilderTexts {
    const currentTexts: BuilderTexts = {
        ...section.texts,
    }

    const spanishTitle = values.title.trim()
    const spanishDescription = values.description.trim()
    const englishTitle = values.titleEn.trim()
    const englishDescription = values.descriptionEn.trim()

    currentTexts.default = {
        ...currentTexts.default,
        title: nextTitle,
        description: nextDescription,
    }

    if (language === "es" || spanishTitle || spanishDescription) {
        currentTexts.es = {
            ...currentTexts.es,
            title: spanishTitle,
            description: spanishDescription,
        }
    }

    if (language === "en" || englishTitle || englishDescription) {
        currentTexts.en = {
            ...currentTexts.en,
            title: englishTitle,
            description: englishDescription,
        }
    }

    return currentTexts
}

function renderDisplayTypeOptions(displayTypes: CommonTypeOption[]) {
    return (
        <>
            <option value="">Sin asignar</option>

            {displayTypes.map((type) => (
                <option key={type.id} value={type.id}>
                    {type.code}
                </option>
            ))}
        </>
    )
}

function renderTypeLevelOptions() {
    const levels: PageTypeLevel[] = ["ONE_LEVEL", "ZERO_LEVEL"]

    return levels.map((level) => (
        <option key={level} value={level}>
            {level}
        </option>
    ))
}

export function PageSectionBaseContentPanel({
    section,
    language,
    displayTypes,
    onRefresh,
    onSuccess,
    onError,
}: PageSectionBaseContentPanelProps) {
    const [values, setValues] = useState<SectionBaseContentFormValues>(() =>
        createFormValues(section, displayTypes),
    )
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        setValues(createFormValues(section, displayTypes))
    }, [section, displayTypes])

    function updateValue(
        field: keyof SectionBaseContentFormValues,
        value: string | number | boolean,
    ) {
        setValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))
    }

    function resetForm() {
        setValues(createFormValues(section, displayTypes))
    }

    async function handleSubmit() {
        if (!values.name.trim()) {
            onError("Completa el nombre de la sección.")
            return
        }

        try {
            setIsSaving(true)

            const spanishTitle = values.title.trim()
            const spanishDescription = values.description.trim()
            const englishTitle = values.titleEn.trim()
            const englishDescription = values.descriptionEn.trim()

            const currentRootTitle = getSectionTitle(section)
            const currentRootDescription = getSectionDescription(section)

            const nextTitle =
                language === "es"
                    ? spanishTitle
                    : currentRootTitle || spanishTitle || englishTitle

            const nextDescription =
                language === "es"
                    ? spanishDescription
                    : currentRootDescription ||
                      spanishDescription ||
                      englishDescription

            const nextTexts = createNextTexts(
                section,
                values,
                language,
                nextTitle,
                nextDescription,
            )

            await updatePageSectionContent(section, {
                name: values.name.trim(),
                title: nextTitle,
                description: nextDescription,
                displayTypeId: values.displayTypeId || undefined,
                displayOrder: values.displayOrder,
                isVisible: values.isVisible,
                typeLevel: values.typeLevel,
                texts: nextTexts,
            })

            onSuccess("Sección actualizada correctamente.")
            await onRefresh()
        } catch {
            onError("No se pudo actualizar la sección.")
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="border-b border-alquimia-border px-6 py-5">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                    Estructura
                </p>

                <h2 className="mt-2 text-[2rem] font-bold tracking-tight text-alquimia-black">
                    Datos base de la sección
                </h2>

                <p className="mt-3 text-sm font-semibold leading-6 text-alquimia-black">
                    Define el nombre, tipo visual, orden, visibilidad y textos base
                    de la sección.
                </p>
            </div>

            <div className="space-y-6 p-4 sm:p-6">
                <div className="grid gap-5 lg:grid-cols-2">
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
                            placeholder="Nombre de la sección"
                        />
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Tipo visual
                        </span>

                        <select
                            value={values.displayTypeId}
                            onChange={(event) =>
                                updateValue("displayTypeId", event.target.value)
                            }
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        >
                            {renderDisplayTypeOptions(displayTypes)}
                        </select>

                        <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                            Se carga dinámicamente desde los grupos CONTENT_* del
                            backend.
                        </p>
                    </label>
                </div>

                <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white">
                    <div className="flex flex-col gap-3 border-b border-alquimia-border px-5 py-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                                Textos de sección
                            </p>

                            <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                                En español se actualiza el contenido principal de la
                                sección. En inglés se actualiza texts.en sin perder el
                                contenido principal.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 px-5 py-5 lg:grid-cols-2">
                        {language === "es" ? (
                            <>
                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Título / Español
                                    </span>

                                    <input
                                        value={values.title}
                                        onChange={(event) =>
                                            updateValue("title", event.target.value)
                                        }
                                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                        placeholder="Título actualizado en español"
                                    />
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Descripción / Español
                                    </span>

                                    <input
                                        value={values.description}
                                        onChange={(event) =>
                                            updateValue(
                                                "description",
                                                event.target.value,
                                            )
                                        }
                                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                        placeholder="Descripción actualizada"
                                    />
                                </label>
                            </>
                        ) : (
                            <>
                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Title / English
                                    </span>

                                    <input
                                        value={values.titleEn}
                                        onChange={(event) =>
                                            updateValue("titleEn", event.target.value)
                                        }
                                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                        placeholder="Updated title in English"
                                    />
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Description / English
                                    </span>

                                    <input
                                        value={values.descriptionEn}
                                        onChange={(event) =>
                                            updateValue(
                                                "descriptionEn",
                                                event.target.value,
                                            )
                                        }
                                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                        placeholder="Updated description in English"
                                    />
                                </label>
                            </>
                        )}
                    </div>
                </section>

                <div className="grid gap-5 lg:grid-cols-2">
                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Orden
                            <span className="text-alquimia-danger">*</span>
                        </span>

                        <input
                            type="number"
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

                        <select
                            value={values.typeLevel}
                            onChange={(event) =>
                                updateValue(
                                    "typeLevel",
                                    event.target.value as PageTypeLevel,
                                )
                            }
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        >
                            {renderTypeLevelOptions()}
                        </select>
                    </label>
                </div>

                <label className="flex min-h-12 items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4">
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

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-alquimia-border px-5 py-5">
                <button
                    type="button"
                    onClick={resetForm}
                    disabled={isSaving}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Cancelar
                </button>

                <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleSubmit}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Save className="h-4 w-4" />
                    {isSaving ? "Guardando..." : "Guardar sección"}
                </button>
            </div>
        </section>
    )
}