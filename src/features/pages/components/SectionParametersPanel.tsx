import { ImageIcon, X } from "lucide-react"
import { useState } from "react"
import type {
    LocalizedTextValue,
    PageSection,
    SectionContent,
    SectionContentValue,
    SectionParameterDefinition,
    SectionTemplate,
} from "../types/page.types"

interface SectionParametersPanelProps {
    section: PageSection
    template: SectionTemplate
    onSave: (content: SectionContent) => void
    onCancel: () => void
}

function isLocalizedValue(
    value: SectionContentValue | undefined,
): value is LocalizedTextValue {
    return Boolean(value) && typeof value === "object" && "es" in value
}

function getStringValue(value: SectionContentValue | undefined) {
    return typeof value === "string" ? value : ""
}

function getLocalizedValue(
    value: SectionContentValue | undefined,
): LocalizedTextValue {
    if (isLocalizedValue(value)) {
        return value
    }

    return {
        es: "",
        en: "",
    }
}

function getInputLabel(language: keyof LocalizedTextValue) {
    const labels: Record<keyof LocalizedTextValue, string> = {
        es: "Contenido en español",
        en: "Contenido en inglés",
    }

    return labels[language]
}

export function SectionParametersPanel({
    section,
    template,
    onSave,
    onCancel,
}: SectionParametersPanelProps) {
    const [content, setContent] = useState<SectionContent>(() => ({
        ...(section.sectionContent ?? {}),
    }))

    function updateSimpleValue(parameterId: string, value: string) {
        setContent((currentContent) => ({
            ...currentContent,
            [parameterId]: value,
        }))
    }

    function updateLocalizedValue(
        parameterId: string,
        language: keyof LocalizedTextValue,
        value: string,
    ) {
        setContent((currentContent) => {
            const currentValue = getLocalizedValue(currentContent[parameterId])

            return {
                ...currentContent,
                [parameterId]: {
                    ...currentValue,
                    [language]: value,
                },
            }
        })
    }

    function handleImageChange(parameterId: string, file: File | null) {
        if (!file) {
            updateSimpleValue(parameterId, "")
            return
        }

        const reader = new FileReader()

        reader.onload = () => {
            updateSimpleValue(parameterId, String(reader.result ?? ""))
        }

        reader.readAsDataURL(file)
    }

    function renderLocalizedField(
        parameter: SectionParameterDefinition,
        index: number,
    ) {
        const value = getLocalizedValue(content[parameter.id])
        const isTextarea = parameter.type === "textarea"

        return (
            <div
                key={parameter.id}
                className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
            >
                <h4 className="mb-4 text-sm font-bold text-alquimia-black">
                    {index + 1}. {parameter.label}
                    {parameter.required ? (
                        <span className="text-alquimia-danger"> *</span>
                    ) : null}
                </h4>

                <div className="grid gap-4 lg:grid-cols-2">
                    {(["es", "en"] as (keyof LocalizedTextValue)[]).map(
                        (language) => (
                            <label key={language} className="block">
                                <span className="text-xs font-bold text-alquimia-black">
                                    {getInputLabel(language)}
                                </span>

                                {isTextarea ? (
                                    <textarea
                                        value={value[language]}
                                        onChange={(event) =>
                                            updateLocalizedValue(
                                                parameter.id,
                                                language,
                                                event.target.value,
                                            )
                                        }
                                        rows={4}
                                        className="mt-2 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                                    />
                                ) : (
                                    <input
                                        value={value[language]}
                                        onChange={(event) =>
                                            updateLocalizedValue(
                                                parameter.id,
                                                language,
                                                event.target.value,
                                            )
                                        }
                                        className="mt-2 h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                                    />
                                )}
                            </label>
                        ),
                    )}
                </div>

                {parameter.helperText ? (
                    <p className="mt-3 text-xs font-semibold text-alquimia-muted">
                        {parameter.helperText}
                    </p>
                ) : null}
            </div>
        )
    }

    function renderSimpleField(
        parameter: SectionParameterDefinition,
        index: number,
    ) {
        const value = getStringValue(content[parameter.id])

        if (parameter.type === "image") {
            return (
                <div
                    key={parameter.id}
                    className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
                >
                    <h4 className="mb-4 text-sm font-bold text-alquimia-black">
                        {index + 1}. {parameter.label}
                        {parameter.required ? (
                            <span className="text-alquimia-danger"> *</span>
                        ) : null}
                    </h4>

                    <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
                        <label className="flex min-h-32 cursor-pointer items-center justify-center rounded-xl border border-dashed border-alquimia-border bg-alquimia-cream/25 px-4 text-center transition hover:bg-alquimia-cream/50">
                            <span className="text-sm font-bold text-alquimia-black">
                                Arrastra y suelta tus archivos o{" "}
                                <span className="underline">Examinar</span>
                            </span>

                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(event) =>
                                    handleImageChange(
                                        parameter.id,
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                            />
                        </label>

                        <div className="flex min-h-40 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-cream/25 p-4">
                            {value ? (
                                <img
                                    src={value}
                                    alt={parameter.label}
                                    className="max-h-44 max-w-full rounded-lg object-contain"
                                />
                            ) : (
                                <div className="flex flex-col items-center text-center text-alquimia-black">
                                    <ImageIcon className="h-9 w-9" />
                                    <span className="mt-2 text-sm font-bold">
                                        Sin imagen seleccionada
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {parameter.helperText ? (
                        <p className="mt-3 text-xs font-semibold text-alquimia-muted">
                            {parameter.helperText}
                        </p>
                    ) : null}
                </div>
            )
        }

        if (parameter.type === "textarea") {
            return (
                <div
                    key={parameter.id}
                    className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
                >
                    <h4 className="mb-4 text-sm font-bold text-alquimia-black">
                        {index + 1}. {parameter.label}
                        {parameter.required ? (
                            <span className="text-alquimia-danger"> *</span>
                        ) : null}
                    </h4>

                    <textarea
                        value={value}
                        onChange={(event) =>
                            updateSimpleValue(parameter.id, event.target.value)
                        }
                        rows={4}
                        className="w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                    />

                    {parameter.helperText ? (
                        <p className="mt-3 text-xs font-semibold text-alquimia-muted">
                            {parameter.helperText}
                        </p>
                    ) : null}
                </div>
            )
        }

        return (
            <div
                key={parameter.id}
                className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
            >
                <h4 className="mb-4 text-sm font-bold text-alquimia-black">
                    {index + 1}. {parameter.label}
                    {parameter.required ? (
                        <span className="text-alquimia-danger"> *</span>
                    ) : null}
                </h4>

                <input
                    value={value}
                    onChange={(event) =>
                        updateSimpleValue(parameter.id, event.target.value)
                    }
                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                    placeholder={parameter.type === "url" ? "https://..." : ""}
                />

                {parameter.helperText ? (
                    <p className="mt-3 text-xs font-semibold text-alquimia-muted">
                        {parameter.helperText}
                    </p>
                ) : null}
            </div>
        )
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="flex items-start justify-between gap-4 border-b border-alquimia-border px-5 py-5">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                        Parameters
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-alquimia-black">
                        {section.name}
                    </h2>

                    <p className="mt-1 text-sm font-semibold text-alquimia-black">
                        Template: {template.name}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-alquimia-black transition hover:bg-alquimia-cream/50"
                    aria-label="Cerrar editor"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            <div className="space-y-4 bg-alquimia-cream/20 p-5">
                {template.parameters.length > 0 ? (
                    template.parameters.map((parameter, index) =>
                        parameter.localized
                            ? renderLocalizedField(parameter, index)
                            : renderSimpleField(parameter, index),
                    )
                ) : (
                    <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white p-8 text-center">
                        <p className="text-sm font-bold text-alquimia-black">
                            Este template no tiene parámetros configurados.
                        </p>
                    </div>
                )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-alquimia-border bg-alquimia-white px-5 py-4 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                >
                    Cancelar
                </button>

                <button
                    type="button"
                    onClick={() => onSave(content)}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    Guardar contenido
                </button>
            </div>
        </section>
    )
}