import { CheckCircle2, Search, X } from "lucide-react"
import { useMemo, useState } from "react"
import type { PageSection } from "../types/page.types"

interface SectionPickerModalProps {
    isOpen: boolean
    sections: PageSection[]
    assignedSectionIds: string[]
    isLoading?: boolean
    isSubmitting?: boolean
    onClose: () => void
    onSelectSection: (section: PageSection) => void
}

export function SectionPickerModal({
    isOpen,
    sections,
    assignedSectionIds,
    isLoading = false,
    isSubmitting = false,
    onClose,
    onSelectSection,
}: SectionPickerModalProps) {
    const [search, setSearch] = useState("")

    const assignedIds = useMemo(() => {
        return new Set(assignedSectionIds)
    }, [assignedSectionIds])

    const filteredSections = useMemo(() => {
        const searchValue = search.trim().toLowerCase()

        if (!searchValue) {
            return sections
        }

        return sections.filter((section) => {
            return (
                section.name.toLowerCase().includes(searchValue) ||
                section.template.toLowerCase().includes(searchValue) ||
                String(section.displayTypeCode ?? "")
                    .toLowerCase()
                    .includes(searchValue) ||
                String(section.title ?? "")
                    .toLowerCase()
                    .includes(searchValue) ||
                String(section.description ?? "")
                    .toLowerCase()
                    .includes(searchValue)
            )
        })
    }, [sections, search])

    if (!isOpen) {
        return null
    }

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-alquimia-black/45 px-4 py-6">
            <section className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <header className="flex items-start justify-between gap-4 border-b border-alquimia-border px-6 py-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                            Sections
                        </p>

                        <h2 className="mt-2 text-2xl font-bold tracking-tight text-alquimia-black">
                            Asignar sección existente
                        </h2>

                        <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                            Selecciona una sección existente del builder para asignarla
                            a esta página.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-alquimia-black transition hover:bg-alquimia-cream/50 disabled:cursor-not-allowed disabled:opacity-60"
                        aria-label="Cerrar modal"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="border-b border-alquimia-border px-6 py-4">
                    <label className="relative block w-full">
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-muted" />

                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Buscar sección por nombre, tipo visual o título..."
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-11 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white focus:ring-4 focus:ring-alquimia-gold/20"
                        />
                    </label>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto p-6">
                    {isLoading ? (
                        <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-cream/20 px-5 py-10 text-center text-sm font-bold text-alquimia-black">
                            Cargando secciones...
                        </div>
                    ) : null}

                    {!isLoading && filteredSections.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-cream/20 px-5 py-10 text-center">
                            <p className="text-sm font-bold text-alquimia-black">
                                No hay secciones para mostrar.
                            </p>

                            <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                                Revisa el buscador o crea una sección desde el módulo
                                Sections.
                            </p>
                        </div>
                    ) : null}

                    {!isLoading && filteredSections.length > 0 ? (
                        <div className="grid gap-4">
                            {filteredSections.map((section) => {
                                const isAssigned = assignedIds.has(section.id)

                                return (
                                    <article
                                        key={section.id}
                                        className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm transition hover:border-alquimia-gold/70 hover:shadow-md"
                                    >
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="text-base font-bold text-alquimia-black">
                                                        {section.name}
                                                    </h3>

                                                    {isAssigned ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-alquimia-success/10 px-3 py-1 text-xs font-bold text-alquimia-success">
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                            Asignada
                                                        </span>
                                                    ) : null}
                                                </div>

                                                <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                                                    {section.title ||
                                                        section.description ||
                                                        "Sin contenido base registrado."}
                                                </p>

                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                        {section.displayTypeCode ||
                                                            section.template ||
                                                            "Sin tipo visual"}
                                                    </span>

                                                    <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                        Orden {section.order}
                                                    </span>

                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-bold ${section.isVisible
                                                                ? "bg-alquimia-success/10 text-alquimia-success"
                                                                : "bg-alquimia-danger/10 text-alquimia-danger"
                                                            }`}
                                                    >
                                                        {section.isVisible
                                                            ? "Visible"
                                                            : "Oculta"}
                                                    </span>

                                                    <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                        Cards {section.cards.length}
                                                    </span>

                                                    <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                        Media {section.images.length}
                                                    </span>

                                                    <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                        Actions {section.actions.length}
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => onSelectSection(section)}
                                                disabled={isAssigned || isSubmitting}
                                                className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {isAssigned
                                                    ? "Ya asignada"
                                                    : isSubmitting
                                                        ? "Asignando..."
                                                        : "Asignar"}
                                            </button>
                                        </div>
                                    </article>
                                )
                            })}
                        </div>
                    ) : null}
                </div>
            </section>
        </div>
    )
}