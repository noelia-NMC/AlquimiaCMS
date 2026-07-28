import { Pencil, ShieldCheck, Trash2 } from "lucide-react"
import { getVisibleCmsMenus } from "../../../config/accessMenuVisibility"
import type { CmsRole } from "../types/role.types"

interface RolesTableProps {
    roles: CmsRole[]
    isLoading: boolean
    onView: (role: CmsRole) => void
    onEdit: (role: CmsRole) => void
    onDelete: (role: CmsRole) => void
}

export function RolesTable({
    roles,
    isLoading,
    onView,
    onEdit,
    onDelete,
}: RolesTableProps) {
    if (isLoading) {
        return (
            <div className="flex min-h-72 items-center justify-center bg-alquimia-white px-6 py-14 text-[13px] font-medium text-alquimia-muted">
                Cargando roles...
            </div>
        )
    }

    if (roles.length === 0) {
        return (
            <div className="flex min-h-72 flex-col items-center justify-center bg-alquimia-white px-6 py-14 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-alquimia-cream text-alquimia-black">
                    <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-[17px] font-semibold text-alquimia-black">
                    No se encontraron roles
                </h3>
                <p className="mt-2 max-w-md text-[13px] leading-5 text-alquimia-muted">
                    Prueba con otro filtro o crea un nuevo rol administrativo.
                </p>
            </div>
        )
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                    <tr className="border-b border-alquimia-border bg-alquimia-soft">
                        <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                            Rol
                        </th>
                        <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                            Código
                        </th>
                        <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                            Tipo
                        </th>
                        <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                            Menús
                        </th>
                        <th className="px-5 py-4 text-right text-[12px] font-bold uppercase text-alquimia-black">
                            Acciones
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {roles.map((role) => (
                        <tr
                            key={role.id}
                            className="border-b border-alquimia-border transition last:border-b-0 hover:bg-alquimia-cream/40"
                        >
                            <td className="px-5 py-4">
                                <button
                                    type="button"
                                    onClick={() => onView(role)}
                                    className="block w-full text-left"
                                >
                                    <span className="block text-[14px] font-semibold text-alquimia-black">
                                        {role.name || "Sin nombre"}
                                    </span>
                                    <span className="mt-1 block max-w-sm truncate text-[12px] text-alquimia-muted">
                                        {role.description || "Sin descripción"}
                                    </span>
                                </button>
                            </td>

                            <td className="px-5 py-4">
                                <span className="rounded-lg bg-alquimia-cream px-2.5 py-1 font-mono text-[11px] font-semibold text-alquimia-black">
                                    {role.code || "—"}
                                </span>
                            </td>

                            <td className="px-5 py-4">
                                <span
                                    className={
                                        role.isSystem
                                            ? "inline-flex rounded-full bg-alquimia-black px-3 py-1 text-[11px] font-semibold text-alquimia-white"
                                            : "inline-flex rounded-full border border-alquimia-gold/40 bg-alquimia-gold/10 px-3 py-1 text-[11px] font-semibold text-alquimia-black"
                                    }
                                >
                                    {role.isSystem ? "Sistema" : "Personalizado"}
                                </span>
                            </td>

                            <td className="px-5 py-4 text-[13px] font-medium text-alquimia-black">
                                {getVisibleCmsMenus(role.menus).length}
                            </td>

                            <td className="px-5 py-4">
                                <div className="flex items-center justify-end gap-4">
                                    <button
                                        type="button"
                                        onClick={() => onEdit(role)}
                                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold"
                                    >
                                        <Pencil size={14} />
                                        Editar
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => onDelete(role)}
                                        disabled={role.isSystem}
                                        title={
                                            role.isSystem
                                                ? "Los roles del sistema no se pueden eliminar"
                                                : "Eliminar rol"
                                        }
                                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-35"
                                    >
                                        <Trash2 size={14} />
                                        Eliminar
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
