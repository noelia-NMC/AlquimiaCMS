import { Pencil, Power, Trash2 } from "lucide-react"
import type { CmsAccessUser } from "../types/user.types"
import { formatDateTime, getUserFullName } from "../utils/usersApiHelpers"

interface UsersTableProps {
    users: CmsAccessUser[]
    isLoading: boolean
    onEdit: (user: CmsAccessUser) => void
    onStatus: (user: CmsAccessUser) => void
    onDelete: (user: CmsAccessUser) => void
}

export function UsersTable({
    users,
    isLoading,
    onEdit,
    onStatus,
    onDelete,
}: UsersTableProps) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse">
                <thead className="bg-alquimia-soft">
                    <tr className="border-b border-alquimia-border text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-alquimia-black">
                        <th className="px-5 py-4">Usuario</th>
                        <th className="px-5 py-4">Contacto</th>
                        <th className="px-5 py-4">Roles</th>
                        <th className="px-5 py-4">Estado</th>
                        <th className="px-5 py-4">Último ingreso</th>
                        <th className="px-5 py-4 text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {isLoading ? (
                        <tr>
                            <td colSpan={6} className="px-5 py-14 text-center text-sm text-alquimia-muted">
                                Cargando usuarios...
                            </td>
                        </tr>
                    ) : users.length === 0 ? (
                        <tr>
                            <td colSpan={6} className="px-5 py-14 text-center text-sm text-alquimia-muted">
                                No se encontraron usuarios con los filtros aplicados.
                            </td>
                        </tr>
                    ) : (
                        users.map((user) => (
                            <tr key={user.id} className="border-b border-alquimia-border/80 transition last:border-b-0 hover:bg-alquimia-cream/40">
                                <td className="px-5 py-4 align-top">
                                    <p className="text-[14px] font-semibold text-alquimia-black">
                                        {getUserFullName(user.firstName, user.lastName)}
                                    </p>
                                    <p className="mt-1 text-[12px] text-alquimia-muted">@{user.username}</p>
                                </td>
                                <td className="px-5 py-4 align-top">
                                    <p className="text-[13px] text-alquimia-black">{user.email}</p>
                                    <p className="mt-1 text-[12px] text-alquimia-muted">{user.phone || "Sin teléfono"}</p>
                                </td>
                                <td className="px-5 py-4 align-top">
                                    <div className="flex max-w-xs flex-wrap gap-1.5">
                                        {user.roles.length > 0 ? (
                                            user.roles.map((role) => (
                                                <span key={role.id} className="rounded-full border border-alquimia-border bg-alquimia-white px-2.5 py-1 text-[11px] font-semibold text-alquimia-black">
                                                    {role.name || role.code}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-[12px] text-alquimia-muted">Sin roles asignados</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-5 py-4 align-top">
                                    <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${user.isActive ? "bg-emerald-50 text-emerald-700" : "bg-alquimia-soft text-alquimia-muted"}`}>
                                        {user.isActive ? "Activo" : "Inactivo"}
                                    </span>
                                </td>
                                <td className="px-5 py-4 align-top text-[12px] text-alquimia-muted">
                                    {formatDateTime(user.lastLogin)}
                                </td>
                                <td className="px-5 py-4 align-top">
                                    <div className="flex items-center justify-end gap-4">
                                        <button type="button" onClick={() => onEdit(user)} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-alquimia-black transition hover:text-alquimia-gold">
                                            <Pencil size={14} />
                                            Editar
                                        </button>
                                        <button type="button" onClick={() => onStatus(user)} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-alquimia-black transition hover:text-alquimia-gold">
                                            <Power size={14} />
                                            {user.isActive ? "Desactivar" : "Activar"}
                                        </button>
                                        <button type="button" onClick={() => onDelete(user)} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-alquimia-danger transition hover:brightness-90">
                                            <Trash2 size={14} />
                                            Eliminar
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    )
}
