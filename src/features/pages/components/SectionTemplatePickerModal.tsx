import {
    Check,
    Grid3X3,
    Image,
    LayoutTemplate,
    List,
    PlaySquare,
    Rows3,
    X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import type { CommonTypeOption } from "../types/page.types"

interface SectionTemplatePickerModalProps {
    isOpen: boolean
    displayTypes: CommonTypeOption[]
    isLoading?: boolean
    onClose: () => void
    onSelectDisplayType: (displayType: CommonTypeOption) => void
}

interface DisplayTypeCategory {
    id: string
    label: string
    description: string
}

const allCategory: DisplayTypeCategory = {
    id: "all",
    label: "Todos",
    description: "Ver todos los templates disponibles.",
}

function getDisplayTypeLabel(displayType: CommonTypeOption) {
    return displayType.code
        .toLowerCase()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
}

function getCategoryLabel(description: string) {
    if (!description) {
        return "Sin categoría"
    }

    return description
}

function getPreviewType(code: string) {
    const normalizedCode = code.trim().toUpperCase()

    if (normalizedCode.includes("CAROUSEL") || normalizedCode.includes("SLIDER")) {
        return "carousel"
    }

    if (
        normalizedCode.includes("GRID") ||
        normalizedCode.includes("CARD") ||
        normalizedCode.includes("LIST")
    ) {
        return "grid"
    }

    if (normalizedCode.includes("HERO") || normalizedCode.includes("HEADER")) {
        return "hero"
    }

    if (normalizedCode.includes("BANNER")) {
        return "banner"
    }

    if (normalizedCode.includes("TABS") || normalizedCode.includes("ACCORDION")) {
        return "content"
    }

    if (
        normalizedCode.includes("THUMBNAIL") ||
        normalizedCode.includes("BACKGROUND") ||
        normalizedCode.includes("ICON") ||
        normalizedCode.includes("TESTIMONIAL")
    ) {
        return "image"
    }

    return "text"
}

function getTemplateIcon(displayType: CommonTypeOption) {
    const previewType = getPreviewType(displayType.code)

    if (previewType === "carousel") {
        return Rows3
    }

    if (previewType === "image") {
        return Image
    }

    if (previewType === "content") {
        return PlaySquare
    }

    if (previewType === "grid") {
        return Grid3X3
    }

    return LayoutTemplate
}

function TemplatePreview({ displayType }: { displayType: CommonTypeOption }) {
    const previewType = getPreviewType(displayType.code)

    return (
        <div className="h-full rounded-2xl border border-alquimia-border bg-alquimia-white p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                        Preview
                    </p>

                    <h3 className="mt-1 text-lg font-bold text-alquimia-black">
                        {getDisplayTypeLabel(displayType)}
                    </h3>
                </div>

                <span className="rounded-full bg-alquimia-cream/50 px-3 py-1 text-xs font-bold text-alquimia-black">
                    {displayType.code}
                </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-cream/25 p-5">
                {previewType === "hero" ? (
                    <div className="grid gap-4">
                        <div className="h-40 rounded-2xl bg-alquimia-gold/50" />

                        <div className="space-y-3">
                            <div className="h-3 w-24 rounded-full bg-alquimia-gold" />
                            <div className="h-7 w-4/5 rounded-md bg-alquimia-black" />
                            <div className="h-3 w-full rounded-full bg-alquimia-cream" />
                            <div className="h-3 w-3/4 rounded-full bg-alquimia-cream" />
                        </div>
                    </div>
                ) : null}

                {previewType === "carousel" ? (
                    <div className="space-y-4">
                        <div className="h-6 w-48 rounded-md bg-alquimia-black" />

                        <div className="grid grid-cols-3 gap-3">
                            <div className="h-36 rounded-2xl bg-alquimia-gold/70" />
                            <div className="h-36 rounded-2xl bg-alquimia-cream" />
                            <div className="h-36 rounded-2xl bg-alquimia-gold/40" />
                        </div>

                        <div className="flex justify-center gap-2">
                            <span className="h-2 w-6 rounded-full bg-alquimia-black" />
                            <span className="h-2 w-2 rounded-full bg-alquimia-border" />
                            <span className="h-2 w-2 rounded-full bg-alquimia-border" />
                        </div>
                    </div>
                ) : null}

                {previewType === "grid" ? (
                    <div className="space-y-4">
                        <div className="h-6 w-44 rounded-md bg-alquimia-black" />

                        <div className="grid grid-cols-2 gap-3">
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="space-y-3 rounded-2xl border border-alquimia-border bg-alquimia-white p-3"
                                >
                                    <div className="h-20 rounded-xl bg-alquimia-gold/45" />
                                    <div className="h-3 rounded-full bg-alquimia-black" />
                                    <div className="h-3 w-2/3 rounded-full bg-alquimia-cream" />
                                </div>
                            ))}
                        </div>
                    </div>
                ) : null}

                {previewType === "banner" ? (
                    <div className="flex min-h-56 flex-col justify-between rounded-2xl bg-alquimia-black p-5">
                        <div className="space-y-3">
                            <div className="h-6 w-56 rounded-md bg-alquimia-white" />
                            <div className="h-3 w-full rounded-full bg-alquimia-white/40" />
                            <div className="h-3 w-3/4 rounded-full bg-alquimia-white/40" />
                        </div>

                        <div className="h-10 w-36 rounded-xl bg-alquimia-gold" />
                    </div>
                ) : null}

                {previewType === "content" ? (
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <div className="h-9 w-24 rounded-xl bg-alquimia-black" />
                            <div className="h-9 w-24 rounded-xl bg-alquimia-white" />
                            <div className="h-9 w-24 rounded-xl bg-alquimia-white" />
                        </div>

                        <div className="space-y-3 rounded-2xl border border-alquimia-border bg-alquimia-white p-4">
                            <div className="h-5 w-44 rounded-md bg-alquimia-black" />
                            <div className="h-3 w-full rounded-full bg-alquimia-cream" />
                            <div className="h-3 w-10/12 rounded-full bg-alquimia-cream" />
                            <div className="h-3 w-8/12 rounded-full bg-alquimia-cream" />
                        </div>
                    </div>
                ) : null}

                {previewType === "image" ? (
                    <div className="space-y-4">
                        <div className="h-48 rounded-2xl bg-alquimia-gold/50" />

                        <div className="space-y-2">
                            <div className="h-4 w-48 rounded-md bg-alquimia-black" />
                            <div className="h-3 w-full rounded-full bg-alquimia-cream" />
                            <div className="h-3 w-2/3 rounded-full bg-alquimia-cream" />
                        </div>
                    </div>
                ) : null}

                {previewType === "text" ? (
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
            </div>

            <div className="mt-5 rounded-2xl border border-alquimia-border bg-alquimia-cream/25 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-alquimia-muted">
                    Información del template
                </p>

                <p className="mt-2 text-sm font-bold leading-6 text-alquimia-black">
                    {displayType.description || "Template visual para construir secciones."}
                </p>

                <p className="mt-2 text-xs font-semibold leading-5 text-alquimia-black">
                    Se enviará al backend como{" "}
                    <span className="font-bold">{displayType.code}</span>.
                </p>
            </div>
        </div>
    )
}

export function SectionTemplatePickerModal({
    isOpen,
    displayTypes,
    isLoading = false,
    onClose,
    onSelectDisplayType,
}: SectionTemplatePickerModalProps) {
    const [selectedCategoryId, setSelectedCategoryId] = useState("all")
    const [selectedDisplayTypeId, setSelectedDisplayTypeId] = useState("")

    const categories = useMemo<DisplayTypeCategory[]>(() => {
        const uniqueCategories = displayTypes.reduce<DisplayTypeCategory[]>(
            (items, displayType) => {
                const categoryId = displayType.description || "Sin categoría"
                const exists = items.some((item) => item.id === categoryId)

                if (exists) {
                    return items
                }

                return [
                    ...items,
                    {
                        id: categoryId,
                        label: getCategoryLabel(categoryId),
                        description: "Templates relacionados a esta categoría.",
                    },
                ]
            },
            [],
        )

        return [allCategory, ...uniqueCategories]
    }, [displayTypes])

    const filteredDisplayTypes = useMemo(() => {
        if (selectedCategoryId === "all") {
            return displayTypes
        }

        return displayTypes.filter((displayType) => {
            const categoryId = displayType.description || "Sin categoría"

            return categoryId === selectedCategoryId
        })
    }, [displayTypes, selectedCategoryId])

    const selectedDisplayType = useMemo(() => {
        return (
            displayTypes.find((displayType) => displayType.id === selectedDisplayTypeId) ??
            filteredDisplayTypes[0] ??
            displayTypes[0]
        )
    }, [displayTypes, filteredDisplayTypes, selectedDisplayTypeId])

    useEffect(() => {
        if (!isOpen || displayTypes.length === 0) {
            return
        }

        if (!selectedDisplayTypeId) {
            setSelectedDisplayTypeId(displayTypes[0].id)
        }
    }, [displayTypes, isOpen, selectedDisplayTypeId])

    useEffect(() => {
        if (filteredDisplayTypes.length === 0) {
            setSelectedDisplayTypeId("")
            return
        }

        const selectedExistsInFilter = filteredDisplayTypes.some(
            (displayType) => displayType.id === selectedDisplayTypeId,
        )

        if (!selectedExistsInFilter) {
            setSelectedDisplayTypeId(filteredDisplayTypes[0].id)
        }
    }, [filteredDisplayTypes, selectedDisplayTypeId])

    if (!isOpen) {
        return null
    }

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-alquimia-black/45 px-4 py-6">
            <div className="flex h-[720px] max-h-[88vh] w-full max-w-[1180px] flex-col overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <div className="flex shrink-0 items-start justify-between gap-4 border-b border-alquimia-border px-6 py-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.22em] text-alquimia-muted">
                            Sections
                        </p>

                        <h2 className="mt-1 text-2xl font-bold tracking-tight text-alquimia-black">
                            Agregar sección
                        </h2>

                        <p className="mt-1 text-sm font-bold text-alquimia-black">
                            Selecciona una categoría, elige un template y revisa su preview.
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

                <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[260px_360px_1fr]">
                    <section className="min-h-0 border-b border-alquimia-border lg:border-b-0 lg:border-r">
                        <div className="border-b border-alquimia-border px-5 py-4">
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-black">
                                Categorías
                            </p>
                        </div>

                        <div className="h-full min-h-0 overflow-y-auto px-4 py-4">
                            <div className="space-y-3 pb-20">
                                {categories.map((category) => {
                                    const isSelected = category.id === selectedCategoryId

                                    return (
                                        <button
                                            key={category.id}
                                            type="button"
                                            onClick={() => setSelectedCategoryId(category.id)}
                                            className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-4 text-left transition ${
                                                isSelected
                                                    ? "border-alquimia-black bg-alquimia-cream/25"
                                                    : "border-alquimia-border bg-alquimia-white hover:bg-alquimia-cream/25"
                                            }`}
                                        >
                                            <div
                                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                                    isSelected
                                                        ? "bg-alquimia-black text-alquimia-white"
                                                        : "bg-alquimia-cream/50 text-alquimia-black"
                                                }`}
                                            >
                                                {isSelected ? (
                                                    <Check className="h-4 w-4" />
                                                ) : (
                                                    <List className="h-4 w-4" />
                                                )}
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold text-alquimia-black">
                                                    {category.label}
                                                </h3>

                                                <p className="mt-1 text-xs font-semibold leading-5 text-alquimia-black">
                                                    {category.description}
                                                </p>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    </section>

                    <section className="min-h-0 border-b border-alquimia-border lg:border-b-0 lg:border-r">
                        <div className="border-b border-alquimia-border px-5 py-4">
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-black">
                                Templates
                            </p>
                        </div>

                        <div className="h-full min-h-0 overflow-y-auto px-4 py-4">
                            {isLoading ? (
                                <div className="rounded-2xl border border-alquimia-border bg-alquimia-cream/25 px-4 py-6 text-sm font-bold text-alquimia-black">
                                    Cargando templates...
                                </div>
                            ) : null}

                            {!isLoading && filteredDisplayTypes.length === 0 ? (
                                <div className="rounded-2xl border border-alquimia-border bg-alquimia-cream/25 px-4 py-6 text-sm font-bold text-alquimia-black">
                                    No hay templates configurados para esta categoría.
                                </div>
                            ) : null}

                            <div className="space-y-3 pb-20">
                                {filteredDisplayTypes.map((displayType) => {
                                    const isSelected =
                                        selectedDisplayType?.id === displayType.id
                                    const TemplateIcon = getTemplateIcon(displayType)

                                    return (
                                        <button
                                            key={displayType.id}
                                            type="button"
                                            onClick={() =>
                                                setSelectedDisplayTypeId(displayType.id)
                                            }
                                            className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-4 text-left transition ${
                                                isSelected
                                                    ? "border-alquimia-black bg-alquimia-cream/25"
                                                    : "border-alquimia-border bg-alquimia-white hover:bg-alquimia-cream/25"
                                            }`}
                                        >
                                            <div
                                                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                                    isSelected
                                                        ? "bg-alquimia-black text-alquimia-white"
                                                        : "bg-alquimia-cream/50 text-alquimia-black"
                                                }`}
                                            >
                                                {isSelected ? (
                                                    <Check className="h-4 w-4" />
                                                ) : (
                                                    <TemplateIcon className="h-4 w-4" />
                                                )}
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold text-alquimia-black">
                                                    {getDisplayTypeLabel(displayType)}
                                                </h3>

                                                <p className="mt-1 text-xs font-semibold leading-5 text-alquimia-black">
                                                    Código: {displayType.code}
                                                </p>

                                                <p className="mt-1 text-xs font-semibold leading-5 text-alquimia-muted">
                                                    {displayType.description ||
                                                        "Sin descripción"}
                                                </p>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    </section>

                    <section className="min-h-0">
                        <div className="border-b border-alquimia-border px-5 py-4">
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-black">
                                Vista previa
                            </p>
                        </div>

                        <div className="h-full min-h-0 overflow-y-auto px-5 py-4">
                            <div className="pb-20">
                                {selectedDisplayType ? (
                                    <TemplatePreview displayType={selectedDisplayType} />
                                ) : (
                                    <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-cream/25 text-center text-alquimia-black">
                                        <LayoutTemplate className="h-8 w-8" />

                                        <p className="mt-3 text-sm font-bold">
                                            Selecciona un template para ver el preview.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </div>

                <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-alquimia-border px-6 py-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        disabled={!selectedDisplayType}
                        onClick={() => {
                            if (!selectedDisplayType) {
                                return
                            }

                            onSelectDisplayType(selectedDisplayType)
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