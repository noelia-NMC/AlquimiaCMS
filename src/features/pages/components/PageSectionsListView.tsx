import { GripVertical, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { useState } from "react"
import type { DragEvent } from "react"
import type { PageSection } from "../types/page.types"
import { DeleteConfirmationModal } from "./DeleteConfirmationModal"
import { PageStatusBadge } from "./PageStatusBadge"

interface PageSectionsListViewProps {
    sections: PageSection[]
    search: string
    onSearchChange: (value: string) => void
    onAdd?: () => void
    onEdit?: (section: PageSection) => void
    onReorder?: (sections: PageSection[]) => void
    onDelete?: (sectionId: string) => void
    showSearch?: boolean
    emptyTitle?: string
    emptyDescription?: string
}

export function PageSectionsListView({
    sections,
    search,
    onSearchChange,
    onAdd,
    onEdit,
    onReorder,
    onDelete,
    showSearch = true,
    emptyTitle = "No hay secciones registradas",
    emptyDescription = "Esta página todavía no tiene secciones asignadas.",
}: PageSectionsListViewProps) {
    const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null)
    const [sectionToDelete, setSectionToDelete] = useState<PageSection | null>(null)

    function handleDragStart(
        event: DragEvent<HTMLTableRowElement>,
        sectionId: string,
    ) {
        if (!onReorder) {
            return
        }

        setDraggedSectionId(sectionId)
        event.dataTransfer.effectAllowed = "move"
    }

    function handleDragOver(event: DragEvent<HTMLTableRowElement>) {
        if (!draggedSectionId || !onReorder) {
            return
        }

        event.preventDefault()
        event.dataTransfer.dropEffect = "move"
    }

    function handleDrop(
        event: DragEvent<HTMLTableRowElement>,
        targetSectionId: string,
    ) {
        event.preventDefault()

        if (!draggedSectionId || draggedSectionId === targetSectionId || !onReorder) {
            setDraggedSectionId(null)
            return
        }

        const draggedIndex = sections.findIndex(
            (section) => section.id === draggedSectionId,
        )
        const targetIndex = sections.findIndex(
            (section) => section.id === targetSectionId,
        )

        if (draggedIndex === -1 || targetIndex === -1) {
            setDraggedSectionId(null)
            return
        }

        const nextSections = [...sections]
        const [draggedSection] = nextSections.splice(draggedIndex, 1)

        nextSections.splice(targetIndex, 0, draggedSection)

        const orderedSections = nextSections.map((section, index) => ({
            ...section,
            order: index + 1,
        }))

        onReorder(orderedSections)
        setDraggedSectionId(null)
    }

    function handleConfirmDelete() {
        if (!sectionToDelete || !onDelete) {
            return
        }

        onDelete(sectionToDelete.id)
        setSectionToDelete(null)
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-5 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-base font-bold text-alquimia-black">
                        Sections
                    </h2>

                    <p className="mt-1 text-sm font-semibold text-alquimia-black">
                        Organiza las secciones asignadas a esta página.
                    </p>
                </div>

                {onAdd ? (
                    <button
                        type="button"
                        onClick={onAdd}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Asignar sección
                    </button>
                ) : null}
            </div>

            {showSearch ? (
                <div className="flex border-b border-alquimia-border bg-alquimia-white px-5 py-4">
                    <label className="relative block w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                        <input
                            value={search}
                            onChange={(event) => onSearchChange(event.target.value)}
                            placeholder="Buscar"
                            className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                        />
                    </label>
                </div>
            ) : null}

            {sections.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[860px] border-collapse text-left">
                        <thead>
                            <tr className="border-b border-alquimia-border bg-alquimia-cream/25">
                                <th className="px-5 py-4 text-xs font-bold text-alquimia-black">
                                    Order
                                </th>

                                <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                    Name
                                </th>

                                <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                    Display type
                                </th>

                                <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                    Contenido
                                </th>

                                <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                    Estado
                                </th>

                                <th className="px-5 py-4 text-right text-xs font-bold text-alquimia-black">
                                    Acciones
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {sections.map((section) => {
                                const isDragging = draggedSectionId === section.id

                                return (
                                    <tr
                                        key={section.id}
                                        draggable={Boolean(onReorder)}
                                        onDragStart={(event) =>
                                            handleDragStart(event, section.id)
                                        }
                                        onDragOver={handleDragOver}
                                        onDrop={(event) => handleDrop(event, section.id)}
                                        onDragEnd={() => setDraggedSectionId(null)}
                                        className={`border-b border-alquimia-border/70 transition hover:bg-alquimia-cream/25 ${
                                            isDragging
                                                ? "bg-alquimia-cream/50 opacity-70"
                                                : ""
                                        } ${
                                            onReorder
                                                ? "cursor-grab active:cursor-grabbing"
                                                : ""
                                        }`}
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3 text-sm font-bold text-alquimia-black">
                                                <GripVertical className="h-4 w-4 text-alquimia-black" />
                                                <span>{section.order}</span>
                                            </div>
                                        </td>

                                        <td className="px-4 py-4">
                                            <p className="text-sm font-bold text-alquimia-black">
                                                {section.name}
                                            </p>

                                            <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                                {section.typeLevel}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                            {section.displayTypeCode || section.template}
                                        </td>

                                        <td className="px-4 py-4 text-sm font-bold text-alquimia-black">
                                            Cards: {section.cards.length} · Media:{" "}
                                            {section.images.length} · Actions:{" "}
                                            {section.actions.length}
                                        </td>

                                        <td className="px-4 py-4">
                                            <PageStatusBadge status={section.status} />
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-4">
                                                {onEdit ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => onEdit(section)}
                                                        className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-black transition hover:text-alquimia-gold"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                        Editar sección
                                                    </button>
                                                ) : null}

                                                {onDelete ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSectionToDelete(section)
                                                        }
                                                        className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-danger transition hover:brightness-90"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        Quitar
                                                    </button>
                                                ) : null}
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="px-5 py-10 text-center">
                    <p className="text-sm font-bold text-alquimia-black">
                        {emptyTitle}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-alquimia-black">
                        {emptyDescription}
                    </p>
                </div>
            )}

            <DeleteConfirmationModal
                isOpen={Boolean(sectionToDelete)}
                title="Quitar sección"
                description={`Esta acción quitará la sección "${sectionToDelete?.name ?? ""}" de esta página. La sección no se eliminará del sistema, solo se desvinculará de la página.`}
                confirmLabel="Quitar sección"
                cancelLabel="Cancelar"
                onConfirm={handleConfirmDelete}
                onCancel={() => setSectionToDelete(null)}
            />
        </section>
    )
}