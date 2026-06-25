import { Check, ChevronDown, Search, X } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import type { CommonTypeOption, PageSection } from "../types/page.types"

interface AssignSectionModalProps {
    isOpen: boolean
    sections: PageSection[]
    displayTypes: CommonTypeOption[]
    assignedSectionIds: string[]
    search: string
    isLoading?: boolean
    onSearchChange: (value: string) => void
    onAssign: (section: PageSection) => void
    onClose: () => void
}

function normalizeValue(value?: string | null) {
    return String(value ?? "").trim().toUpperCase()
}

function getDisplayTypeLabel(displayType: CommonTypeOption) {
    return displayType.description?.trim() || displayType.code
}

function sectionMatchesDisplayType(
    section: PageSection,
    displayType: CommonTypeOption,
) {
    const sectionDisplayTypeId = normalizeValue(section.displayTypeId)
    const sectionDisplayTypeCode = normalizeValue(
        section.displayTypeCode ?? section.template,
    )

    const displayTypeId = normalizeValue(displayType.id)
    const displayTypeCode = normalizeValue(displayType.code)
    const displayTypeDescription = normalizeValue(displayType.description)

    return (
        sectionDisplayTypeId === displayTypeId ||
        sectionDisplayTypeCode === displayTypeCode ||
        sectionDisplayTypeCode === displayTypeDescription
    )
}

export function AssignSectionModal({
    isOpen,
    sections,
    displayTypes,
    assignedSectionIds,
    search,
    isLoading = false,
    onSearchChange,
    onAssign,
    onClose,
}: AssignSectionModalProps) {
    const [selectedDisplayTypeId, setSelectedDisplayTypeId] = useState("")

    const assignedIds = useMemo(() => {
        return new Set(assignedSectionIds)
    }, [assignedSectionIds])

    const selectableDisplayTypes = useMemo(() => {
        return displayTypes.filter((displayType) => {
            return sections.some((section) => {
                return (
                    !assignedIds.has(section.id) &&
                    sectionMatchesDisplayType(section, displayType)
                )
            })
        })
    }, [assignedIds, displayTypes, sections])

    useEffect(() => {
        if (!isOpen) {
            return
        }

        if (selectableDisplayTypes.length === 0) {
            setSelectedDisplayTypeId("")
            return
        }

        setSelectedDisplayTypeId((currentValue) => {
            const exists = selectableDisplayTypes.some(
                (displayType) => displayType.id === currentValue,
            )

            return exists ? currentValue : selectableDisplayTypes[0].id
        })
    }, [isOpen, selectableDisplayTypes])

    const selectedDisplayType = useMemo(() => {
        return (
            displayTypes.find(
                (displayType) => displayType.id === selectedDisplayTypeId,
            ) ?? null
        )
    }, [displayTypes, selectedDisplayTypeId])

    const availableSections = useMemo(() => {
        const searchValue = search.trim().toLowerCase()

        return sections.filter((section) => {
            if (assignedIds.has(section.id)) {
                return false
            }

            if (
                selectedDisplayType &&
                !sectionMatchesDisplayType(section, selectedDisplayType)
            ) {
                return false
            }

            if (!searchValue) {
                return true
            }

            return (
                section.name.toLowerCase().includes(searchValue) ||
                section.template.toLowerCase().includes(searchValue) ||
                String(section.displayTypeCode ?? "")
                    .toLowerCase()
                    .includes(searchValue)
            )
        })
    }, [assignedIds, search, sections, selectedDisplayType])

    if (!isOpen) {
        return null
    }

    return (
        <div className="fixed inset-0 z-90 flex items-center justify-center bg-alquimia-black/45 px-4 py-6">
            <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <div className="flex flex-col gap-4 border-b border-alquimia-border px-6 py-5 md:flex-row md:items-start md:justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                            Sections existentes
                        </p>

                        <h2 className="mt-1 text-2xl font-bold text-alquimia-black">
                            Agregar sección a la página
                        </h2>

                        <p className="mt-1 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                            Primero selecciona el tipo visual. Después elige una
                            sección ya creada dentro de esa categoría.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Cerrar modal"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="grid gap-4 border-b border-alquimia-border px-6 py-4 lg:grid-cols-[minmax(260px,360px)_minmax(260px,1fr)] lg:items-end">
                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Tipo visual
                        </span>

                        <span className="relative block">
                            <select
                                value={selectedDisplayTypeId}
                                onChange={(event) => {
                                    setSelectedDisplayTypeId(event.target.value)
                                    onSearchChange("")
                                }}
                                className="h-11 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            >
                                {selectableDisplayTypes.length === 0 ? (
                                    <option value="">
                                        No hay tipos con secciones disponibles
                                    </option>
                                ) : null}

                                {selectableDisplayTypes.map((displayType) => (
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
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Buscar sección
                        </span>

                        <span className="relative block">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                            <input
                                value={search}
                                onChange={(event) =>
                                    onSearchChange(event.target.value)
                                }
                                placeholder="Buscar por nombre o tipo visual"
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                            />
                        </span>
                    </label>
                </div>

                <div className="overflow-y-auto bg-alquimia-cream/20 p-6">
                    {isLoading ? (
                        <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-10 text-center text-sm font-bold text-alquimia-black">
                            Cargando secciones disponibles...
                        </div>
                    ) : null}

                    {!isLoading && selectableDisplayTypes.length === 0 ? (
                        <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-10 text-center">
                            <p className="text-sm font-bold text-alquimia-black">
                                No hay secciones disponibles para asignar.
                            </p>

                            <p className="mt-1 text-sm font-semibold text-alquimia-black">
                                Crea primero las secciones desde el módulo Sections.
                            </p>
                        </div>
                    ) : null}

                    {!isLoading &&
                    selectableDisplayTypes.length > 0 &&
                    availableSections.length === 0 ? (
                        <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-10 text-center">
                            <p className="text-sm font-bold text-alquimia-black">
                                No hay secciones para este tipo visual.
                            </p>

                            <p className="mt-1 text-sm font-semibold text-alquimia-black">
                                Cambia de tipo visual o crea una sección en el módulo
                                Sections.
                            </p>
                        </div>
                    ) : null}

                    {!isLoading && availableSections.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2">
                            {availableSections.map((section) => (
                                <article
                                    key={section.id}
                                    className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm transition hover:border-alquimia-gold/60"
                                >
                                    <div className="flex h-full flex-col gap-5">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                    Orden {section.order}
                                                </span>

                                                <span className="rounded-full bg-alquimia-black px-3 py-1 text-xs font-bold text-alquimia-white">
                                                    {section.typeLevel}
                                                </span>

                                                {section.isVisible ? (
                                                    <span className="rounded-full bg-alquimia-success/10 px-3 py-1 text-xs font-bold text-alquimia-success">
                                                        Visible
                                                    </span>
                                                ) : (
                                                    <span className="rounded-full bg-alquimia-danger/10 px-3 py-1 text-xs font-bold text-alquimia-danger">
                                                        Oculta
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="mt-4 text-base font-bold text-alquimia-black">
                                                {section.name}
                                            </h3>

                                            <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-alquimia-muted">
                                                {section.displayTypeCode ||
                                                    section.template}
                                            </p>

                                            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-bold text-alquimia-black">
                                                <div className="rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-2">
                                                    <p>{section.cards.length}</p>
                                                    <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-alquimia-muted">
                                                        Cards
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-2">
                                                    <p>{section.images.length}</p>
                                                    <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-alquimia-muted">
                                                        Media
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-2">
                                                    <p>{section.actions.length}</p>
                                                    <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-alquimia-muted">
                                                        Actions
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => onAssign(section)}
                                            className="mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-alquimia-black px-4 text-sm font-bold text-alquimia-white transition hover:bg-alquimia-black/90"
                                        >
                                            <Check className="h-4 w-4" />
                                            Asignar sección
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    )
}