import { Pencil, Search, Trash2 } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import type { CmsPage } from "../types/page.types"
import { DeleteConfirmationModal } from "./DeleteConfirmationModal"
import { PageStatusBadge } from "./PageStatusBadge"

interface PagesListViewProps {
    pages: CmsPage[]
    search: string
    isLoading?: boolean
    onSearchChange: (value: string) => void
    onDelete: (pageId: string) => void
}

function getEditPath(pageId: string) {
    return APP_ROUTES.pagesEdit.replace(":id", pageId)
}

export function PagesListView({
    pages,
    search,
    isLoading = false,
    onSearchChange,
    onDelete,
}: PagesListViewProps) {
    const navigate = useNavigate()
    const [pageToDelete, setPageToDelete] = useState<CmsPage | null>(null)

    function handleConfirmDelete() {
        if (!pageToDelete) {
            return
        }

        onDelete(pageToDelete.id)
        setPageToDelete(null)
    }

    return (
        <>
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

            <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left">
                    <thead>
                        <tr className="border-b border-alquimia-border bg-alquimia-cream/25">
                            <th className="px-5 py-4 text-xs font-bold text-alquimia-black">
                                Name
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Path
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Description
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
                                    colSpan={5}
                                    className="px-5 py-10 text-center text-sm font-bold text-alquimia-black"
                                >
                                    Cargando páginas...
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading && pages.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-10 text-center text-sm font-bold text-alquimia-black"
                                >
                                    No hay páginas para mostrar.
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading
                            ? pages.map((page) => (
                                <tr
                                    key={page.id}
                                    className="border-b border-alquimia-border/70 transition hover:bg-alquimia-cream/25"
                                >
                                    <td className="px-5 py-4">
                                        <p className="text-sm font-bold text-alquimia-black">
                                            {page.name}
                                        </p>
                                        <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                            {page.title}
                                        </p>
                                    </td>

                                    <td className="px-4 py-4 text-sm font-bold text-alquimia-black">
                                        {page.path}
                                    </td>

                                    <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                        {page.description}
                                    </td>

                                    <td className="px-4 py-4">
                                        <PageStatusBadge status={page.status} />
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-4">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigate(getEditPath(page.id))
                                                }
                                                className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-black transition hover:text-alquimia-gold"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setPageToDelete(page)}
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
                isOpen={Boolean(pageToDelete)}
                title="Eliminar página"
                description={`Esta acción eliminará la página "${pageToDelete?.name ?? ""}". El backend la manejará como eliminación lógica.`}
                confirmLabel="Eliminar página"
                cancelLabel="Cancelar"
                onConfirm={handleConfirmDelete}
                onCancel={() => setPageToDelete(null)}
            />
        </>
    )
}