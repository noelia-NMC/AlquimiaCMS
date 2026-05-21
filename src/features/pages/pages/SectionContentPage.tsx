import { ArrowLeft, ImageIcon, Upload } from "lucide-react"
import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { SectionLanguageSelector } from "../components/SectionLanguageSelector"
import {
    getPageById,
    getSectionById,
    getSectionTemplateById,
    updateSectionContent,
} from "../services/pagesMockService"
import type {
    LocalizedTextValue,
    SectionContent,
    SectionContentValue,
    SectionLanguage,
    SectionParameterDefinition,
} from "../types/page.types"

function getEditPagePath(pageId: string) {
    return APP_ROUTES.pagesEdit.replace(":id", pageId)
}

function isLocalizedValue(value: SectionContentValue | undefined): value is LocalizedTextValue {
    return Boolean(value) && typeof value === "object" && "es" in value
}

function getLocalizedValue(value: SectionContentValue | undefined): LocalizedTextValue {
    if (isLocalizedValue(value)) {
        return value
    }

    return {
        es: "",
        en: "",
    }
}

function getStringValue(value: SectionContentValue | undefined) {
    return typeof value === "string" ? value : ""
}

function getLanguageContentLabel(language: SectionLanguage) {
    if (language === "es") {
        return "Contenido (Español)"
    }

    return "Contenido (Inglés)"
}

export function SectionContentPage() {
    const { pageId, sectionId } = useParams()
    const navigate = useNavigate()

    const page = pageId ? getPageById(pageId) : undefined
    const section = sectionId ? getSectionById(sectionId) : undefined
    const template = section ? getSectionTemplateById(section.templateId) : undefined

    const [language, setLanguage] = useState<SectionLanguage>("es")
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [content, setContent] = useState<SectionContent>(section?.content ?? {})

    function updateLocalizedValue(parameterId: string, value: string) {
        const currentValue = getLocalizedValue(content[parameterId])

        setContent((currentContent) => ({
            ...currentContent,
            [parameterId]: {
                ...currentValue,
                [language]: value,
            },
        }))
    }

    function updateSimpleValue(parameterId: string, value: string) {
        setContent((currentContent) => ({
            ...currentContent,
            [parameterId]: value,
        }))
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

    function handleSave() {
        if (!section || !pageId) {
            return
        }

        updateSectionContent(section.id, content)
        navigate(getEditPagePath(pageId))
    }

    function renderLocalizedField(parameter: SectionParameterDefinition, index: number) {
        const value = getLocalizedValue(content[parameter.id])
        const currentValue = value[language]
        const isTextarea = parameter.type === "textarea"

        return (
            <div
                key={parameter.id}
                className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
            >
                <h3 className="mb-4 text-sm font-bold text-alquimia-black">
                    {index + 1}. {parameter.label}
                    {parameter.required ? (
                        <span className="text-alquimia-danger"> *</span>
                    ) : null}
                </h3>

                <label className="block">
                    <span className="text-xs font-bold text-alquimia-black">
                        {getLanguageContentLabel(language)}
                    </span>

                    {isTextarea ? (
                        <textarea
                            value={currentValue}
                            onChange={(event) =>
                                updateLocalizedValue(parameter.id, event.target.value)
                            }
                            rows={5}
                            className="mt-2 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                        />
                    ) : (
                        <input
                            value={currentValue}
                            onChange={(event) =>
                                updateLocalizedValue(parameter.id, event.target.value)
                            }
                            className="mt-2 h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                        />
                    )}
                </label>

                {parameter.helperText ? (
                    <p className="mt-3 text-xs font-semibold text-alquimia-muted">
                        {parameter.helperText}
                    </p>
                ) : null}
            </div>
        )
    }

    function renderSimpleField(parameter: SectionParameterDefinition, index: number) {
        const value = getStringValue(content[parameter.id])

        if (parameter.type === "image") {
            return (
                <div
                    key={parameter.id}
                    className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
                >
                    <h3 className="mb-4 text-sm font-bold text-alquimia-black">
                        {index + 1}. {parameter.label}
                        {parameter.required ? (
                            <span className="text-alquimia-danger"> *</span>
                        ) : null}
                    </h3>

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

                    <div className="mt-3">
                        <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-bold text-alquimia-black transition hover:bg-alquimia-cream/25">
                            <Upload size={14} />
                            Reemplazar imagen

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
                    </div>
                </div>
            )
        }

        return (
            <div
                key={parameter.id}
                className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
            >
                <h3 className="mb-4 text-sm font-bold text-alquimia-black">
                    {index + 1}. {parameter.label}
                    {parameter.required ? (
                        <span className="text-alquimia-danger"> *</span>
                    ) : null}
                </h3>

                <label className="block">
                    <span className="text-xs font-bold text-alquimia-black">
                        Valor general
                    </span>

                    <input
                        value={value}
                        onChange={(event) => updateSimpleValue(parameter.id, event.target.value)}
                        placeholder={parameter.type === "url" ? "https://..." : ""}
                        className="mt-2 h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                    />
                </label>
            </div>
        )
    }

    if (!page || !section || !template || !pageId) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 shadow-sm">
                <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                    <Link
                        to={APP_ROUTES.pages}
                        className="font-bold text-alquimia-black transition hover:text-alquimia-gold"
                    >
                        Páginas
                    </Link>
                    <span>/</span>
                    <span>Contenido</span>
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                    Sección no encontrada
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-bold leading-6 text-alquimia-black">
                    No se encontró la sección que intentas editar.
                </p>

                <Link
                    to={APP_ROUTES.pages}
                    className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    Volver a páginas
                </Link>
            </div>
        )
    }

    return (
        <section className="space-y-5 font-alquimia-sans">
            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(getEditPagePath(pageId))}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Volver a editar página"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                            {page.name} / Sections
                        </p>

                        <h1 className="truncate text-[28px] font-bold leading-tight tracking-[-0.04em] text-alquimia-black">
                            {section.name}
                        </h1>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 md:justify-end">
                    <SectionLanguageSelector
                        language={language}
                        isOpen={isLanguageOpen}
                        onToggle={() => setIsLanguageOpen((currentValue) => !currentValue)}
                        onSelect={(selectedLanguage) => {
                            setLanguage(selectedLanguage)
                            setIsLanguageOpen(false)
                        }}
                    />

                    <button
                        type="button"
                        onClick={handleSave}
                        className="inline-flex h-9 items-center justify-center rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90"
                    >
                        Guardar
                    </button>
                </div>
            </div>

            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white">
                <div className="border-b border-alquimia-border px-5 py-5">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                        Parameters
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-alquimia-black">
                        Contenido de sección
                    </h2>

                    <p className="mt-1 text-sm font-semibold text-alquimia-black">
                        Template: {template.name}. Estás editando el contenido en{" "}
                        {language === "es" ? "Español" : "English"}.
                    </p>
                </div>

                <div className="space-y-5 bg-alquimia-cream/25 p-5">
                    {template.parameters.map((parameter, index) => {
                        if (parameter.localized) {
                            return renderLocalizedField(parameter, index)
                        }

                        return renderSimpleField(parameter, index)
                    })}
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-alquimia-border px-5 py-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={() => navigate(getEditPagePath(pageId))}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={handleSave}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        Guardar contenido
                    </button>
                </div>
            </div>
        </section>
    )
}