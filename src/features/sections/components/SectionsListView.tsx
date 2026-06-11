import { Eye, EyeOff, Pencil, Search, Trash2 } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import type { BuilderSection } from "../types/section.types"
import { DeleteConfirmationModal } from "./DeleteConfirmationModal"

interface SectionsListViewProps {
    sections: BuilderSection[]
    search: string
    isLoading?: boolean
    onSearchChange: (value: string) => void
    onDelete: (sectionId: string) => void
}

function getEditPath(sectionId: string) {
    return APP_ROUTES.sectionsEdit.replace(":id", sectionId)
}

export function SectionsListView({
    sections,
    search,
    isLoading = false,
    onSearchChange,
    onDelete,
}: SectionsListViewProps) {
    const navigate = useNavigate()
    const [sectionToDelete, setSectionToDelete] = useState<BuilderSection | null>(
        null,
    )

    function handleConfirmDelete() {
        if (!sectionToDelete) {
            return
        }

        onDelete(sectionToDelete.id)
        setSectionToDelete(null)
    }

    return (
        <>
            <div className="flex border-b border-alquimia-border bg-alquimia-white px-5 py-4">
                <label className="relative block w-full sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                    <input
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Buscar sección"
                        className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                    />
                </label>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-245 border-collapse text-left">
                    <thead>
                        <tr className="border-b border-alquimia-border bg-alquimia-cream/25">
                            <th className="px-5 py-4 text-xs font-bold text-alquimia-black">
                                Sección
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Tipo visual
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Orden
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Render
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
                        {isLoading ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-5 py-10 text-center text-sm font-bold text-alquimia-black"
                                >
                                    Cargando secciones...
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading && sections.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-5 py-10 text-center text-sm font-bold text-alquimia-black"
                                >
                                    No hay secciones para mostrar.
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading
                            ? sections.map((section) => (
                                <tr
                                    key={section.id}
                                    className="border-b border-alquimia-border/70 transition hover:bg-alquimia-cream/25"
                                >
                                    <td className="px-5 py-4">
                                        <p className="text-sm font-bold text-alquimia-black">
                                            {section.name}
                                        </p>

                                        <p className="mt-1 max-w-xs truncate text-xs font-semibold text-alquimia-muted">
                                            {section.id}
                                        </p>
                                    </td>

                                    <td className="px-4 py-4 text-sm font-bold text-alquimia-black">
                                        {section.displayType || "Sin tipo"}
                                    </td>

                                    <td className="px-4 py-4 text-sm font-bold text-alquimia-black">
                                        {section.displayOrder}
                                    </td>

                                    <td className="px-4 py-4 text-sm font-bold text-alquimia-black">
                                        {section.typeLevel}
                                    </td>

                                    <td className="px-4 py-4">
                                        <div className="flex flex-wrap gap-2 text-xs font-bold text-alquimia-black">
                                            <span className="rounded-full bg-alquimia-cream px-3 py-1">
                                                {section.cards.length} cards
                                            </span>

                                            <span className="rounded-full bg-alquimia-cream px-3 py-1">
                                                {section.images.length} media
                                            </span>

                                            <span className="rounded-full bg-alquimia-cream px-3 py-1">
                                                {section.actions.length} actions
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4">
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${section.isVisible
                                                    ? "bg-alquimia-success/10 text-alquimia-success"
                                                    : "bg-alquimia-danger/10 text-alquimia-danger"
                                                }`}
                                        >
                                            {section.isVisible ? (
                                                <Eye className="h-3.5 w-3.5" />
                                            ) : (
                                                <EyeOff className="h-3.5 w-3.5" />
                                            )}
                                            {section.isVisible ? "Visible" : "Oculta"}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-4">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigate(getEditPath(section.id))
                                                }
                                                className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-black transition hover:text-alquimia-gold"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSectionToDelete(section)
                                                }
                                                className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-danger transition hover:brightness-90"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                Eliminar
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                            : null}
                    </tbody>
                </table>
            </div>

            <DeleteConfirmationModal
                isOpen={Boolean(sectionToDelete)}
                title="Eliminar sección"
                description={`Esta acción eliminará la sección "${sectionToDelete?.name ?? ""}".`}
                confirmLabel="Eliminar sección"
                cancelLabel="Cancelar"
                onConfirm={handleConfirmDelete}
                onCancel={() => setSectionToDelete(null)}
            />
        </>
    )
}