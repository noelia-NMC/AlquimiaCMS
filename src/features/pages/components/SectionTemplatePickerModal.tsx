import { Check, LayoutTemplate, X } from "lucide-react"
import { useMemo, useState } from "react"
import {
    getSectionTemplates,
    sectionTemplateCategories,
} from "../services/pagesMockService"
import type { SectionTemplate, SectionTemplateCategory } from "../types/page.types"

interface SectionTemplatePickerModalProps {
    isOpen: boolean
    onClose: () => void
    onSelectTemplate: (template: SectionTemplate) => void
}

function TemplatePreview({ template }: { template: SectionTemplate }) {
    return (
        <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-4">
            <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-black">
                    Preview
                </span>

                <span className="rounded-full bg-alquimia-cream/50 px-3 py-1 text-xs font-bold text-alquimia-black">
                    {template.category}
                </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-cream/25 p-4">
                {template.category === "hero" ? (
                    <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
                        <div className="space-y-3">
                            <div className="h-3 w-24 rounded-full bg-alquimia-gold" />
                            <div className="h-7 w-4/5 rounded-md bg-alquimia-black" />
                            <div className="h-3 w-full rounded-full bg-alquimia-cream" />
                            <div className="h-3 w-3/4 rounded-full bg-alquimia-cream" />
                            <div className="h-9 w-32 rounded-xl bg-alquimia-black" />
                        </div>

                        <div className="h-36 rounded-xl bg-alquimia-gold/60" />
                    </div>
                ) : null}

                {template.category === "carousel" ? (
                    <div className="space-y-4">
                        <div className="h-6 w-48 rounded-md bg-alquimia-black" />
                        <div className="grid grid-cols-3 gap-3">
                            <div className="h-32 rounded-xl bg-alquimia-gold/70" />
                            <div className="h-32 rounded-xl bg-alquimia-cream" />
                            <div className="h-32 rounded-xl bg-alquimia-gold/40" />
                        </div>
                    </div>
                ) : null}

                {template.category === "cards" ? (
                    <div className="space-y-4">
                        <div className="h-6 w-44 rounded-md bg-alquimia-black" />
                        <div className="grid grid-cols-3 gap-3">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="space-y-3 rounded-xl border border-alquimia-border bg-alquimia-white p-3"
                                >
                                    <div className="h-16 rounded-lg bg-alquimia-gold/50" />
                                    <div className="h-3 rounded-full bg-alquimia-black" />
                                    <div className="h-3 w-2/3 rounded-full bg-alquimia-cream" />
                                </div>
                            ))}
                        </div>
                    </div>
                ) : null}

                {template.category === "banner" ? (
                    <div className="flex min-h-32 items-center justify-between gap-4 rounded-xl bg-alquimia-black p-5">
                        <div className="space-y-3">
                            <div className="h-6 w-56 rounded-md bg-alquimia-white" />
                            <div className="h-3 w-72 rounded-full bg-alquimia-white/40" />
                        </div>

                        <div className="h-9 w-32 rounded-xl bg-alquimia-gold" />
                    </div>
                ) : null}

                {template.category === "text" ? (
                    <div className="space-y-4">
                        <div className="h-7 w-64 rounded-md bg-alquimia-black" />
                        <div className="space-y-2">
                            <div className="h-3 w-full rounded-full bg-alquimia-cream" />
                            <div className="h-3 w-11/12 rounded-full bg-alquimia-cream" />
                            <div className="h-3 w-10/12 rounded-full bg-alquimia-cream" />
                            <div className="h-3 w-8/12 rounded-full bg-alquimia-cream" />
                        </div>
                    </div>
                ) : null}

                {template.category === "gallery" ? (
                    <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2 h-40 rounded-xl bg-alquimia-gold/60" />
                        <div className="space-y-3">
                            <div className="h-[74px] rounded-xl bg-alquimia-cream" />
                            <div className="h-[74px] rounded-xl bg-alquimia-gold/40" />
                        </div>
                    </div>
                ) : null}
            </div>

            <h3 className="mt-4 text-lg font-bold text-alquimia-black">
                {template.previewTitle}
            </h3>

            <p className="mt-1 text-sm font-semibold leading-6 text-alquimia-black">
                {template.previewDescription}
            </p>
        </div>
    )
}

export function SectionTemplatePickerModal({
    isOpen,
    onClose,
    onSelectTemplate,
}: SectionTemplatePickerModalProps) {
    const [selectedCategory, setSelectedCategory] =
        useState<SectionTemplateCategory>("hero")
    const [selectedTemplateId, setSelectedTemplateId] = useState("hero-editorial")

    const templates = getSectionTemplates()

    const filteredTemplates = useMemo(() => {
        return templates.filter((template) => template.category === selectedCategory)
    }, [selectedCategory, templates])

    const selectedTemplate =
        templates.find((template) => template.id === selectedTemplateId) ??
        filteredTemplates[0]

    function handleCategoryChange(category: SectionTemplateCategory) {
        const firstTemplate = templates.find((template) => template.category === category)

        setSelectedCategory(category)

        if (firstTemplate) {
            setSelectedTemplateId(firstTemplate.id)
        }
    }

    if (!isOpen) {
        return null
    }

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-alquimia-black/45 px-4">
            <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <div className="flex items-start justify-between gap-4 border-b border-alquimia-border px-6 py-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                            Sections
                        </p>

                        <h2 className="mt-1 text-2xl font-bold text-alquimia-black">
                            Agregar sección
                        </h2>

                        <p className="mt-1 text-sm font-semibold text-alquimia-black">
                            Selecciona una categoría y un template para armar esta sección.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Cerrar modal"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[260px_1fr_1.1fr]">
                    <aside className="border-b border-alquimia-border bg-alquimia-cream/25 p-4 lg:border-b-0 lg:border-r">
                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-alquimia-black">
                            Categorías
                        </p>

                        <div className="space-y-2">
                            {sectionTemplateCategories.map((category) => (
                                <button
                                    key={category.id}
                                    type="button"
                                    onClick={() => handleCategoryChange(category.id)}
                                    className={`w-full rounded-xl px-4 py-3 text-left transition ${
                                        selectedCategory === category.id
                                            ? "bg-alquimia-black text-alquimia-white"
                                            : "bg-alquimia-white text-alquimia-black hover:bg-alquimia-cream/50"
                                    }`}
                                >
                                    <span className="block text-sm font-bold">
                                        {category.label}
                                    </span>

                                    <span className="mt-1 block text-xs font-semibold opacity-80">
                                        {category.description}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </aside>

                    <section className="border-b border-alquimia-border p-4 lg:border-b-0 lg:border-r">
                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-alquimia-black">
                            Templates
                        </p>

                        <div className="space-y-3">
                            {filteredTemplates.map((template) => {
                                const isSelected = selectedTemplateId === template.id

                                return (
                                    <button
                                        key={template.id}
                                        type="button"
                                        onClick={() => setSelectedTemplateId(template.id)}
                                        className={`flex w-full items-start gap-3 rounded-xl border px-4 py-4 text-left transition ${
                                            isSelected
                                                ? "border-alquimia-black bg-alquimia-cream/25"
                                                : "border-alquimia-border bg-alquimia-white hover:bg-alquimia-cream/25"
                                        }`}
                                    >
                                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-alquimia-black text-alquimia-white">
                                            {isSelected ? (
                                                <Check className="h-4 w-4" />
                                            ) : (
                                                <LayoutTemplate className="h-4 w-4" />
                                            )}
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-bold text-alquimia-black">
                                                {template.name}
                                            </h3>

                                            <p className="mt-1 text-xs font-semibold leading-5 text-alquimia-black">
                                                {template.description}
                                            </p>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    </section>

                    <section className="p-4">
                        {selectedTemplate ? (
                            <TemplatePreview template={selectedTemplate} />
                        ) : null}
                    </section>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-alquimia-border px-6 py-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        disabled={!selectedTemplate}
                        onClick={() => {
                            if (!selectedTemplate) {
                                return
                            }

                            onSelectTemplate(selectedTemplate)
                        }}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Crear sección
                    </button>
                </div>
            </div>
        </div>
    )
}