import {
    ChevronRight,
    Layers,
    Lock,
    Pencil,
    ShieldCheck,
    Sparkles,
    Trash2,
} from "lucide-react"
import { getVisibleCmsMenus } from "../../../config/accessMenuVisibility"
import type { CmsRole } from "../types/role.types"

function normalizeRoleCode(value: string) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
}

function isProtectedRole(role: CmsRole) {
    const roleCode = normalizeRoleCode(
        role.systemCode || role.code || role.name,
    )

    return role.isSystem || roleCode === "SUPER_ADMIN"
}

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
            <table className="w-full min-w-[860px] border-collapse text-left">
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
                    {roles.map((role) => {
                        const menuCount = getVisibleCmsMenus(role.menus).length
                        const isProtected = isProtectedRole(role)

                        return (
                            <tr
                                key={role.id}
                                className="border-b border-alquimia-border transition last:border-b-0 hover:bg-alquimia-cream/40"
                            >
                                <td className="px-5 py-4">
                                    <span className="block text-[14px] font-semibold text-alquimia-black">
                                        {role.name || "Sin nombre"}
                                    </span>
                                    <span className="mt-1 block max-w-sm truncate text-[12px] text-alquimia-muted">
                                        {role.description || "Sin descripción"}
                                    </span>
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
                                                ? "inline-flex items-center gap-1.5 rounded-full bg-alquimia-black px-3 py-1 text-[11px] font-semibold text-alquimia-white"
                                                : "inline-flex items-center gap-1.5 rounded-full border border-alquimia-gold/40 bg-alquimia-gold/10 px-3 py-1 text-[11px] font-semibold text-alquimia-black"
                                        }
                                    >
                                        {role.isSystem ? (
                                            <Lock size={11} />
                                        ) : (
                                            <Sparkles size={11} />
                                        )}
                                        {role.isSystem ? "Sistema" : "Personalizado"}
                                    </span>
                                </td>

                                <td className="px-5 py-4">
                                    <button
                                        type="button"
                                        onClick={() => onView(role)}
                                        title="Gestionar los módulos visibles para este rol"
                                        className="group inline-flex items-center gap-2 rounded-lg border border-alquimia-border bg-alquimia-white px-3 py-1.5 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-gold hover:bg-alquimia-gold/10"
                                    >
                                        <Layers size={13} />
                                        {menuCount} {menuCount === 1 ? "módulo" : "módulos"}
                                        <ChevronRight
                                            size={13}
                                            className="text-alquimia-muted transition group-hover:translate-x-0.5 group-hover:text-alquimia-black"
                                        />
                                    </button>
                                </td>

                                <td className="px-5 py-4">
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => onEdit(role)}
                                            disabled={isProtected}
                                            title={
                                                isProtected
                                                    ? "Los roles del sistema están protegidos y no se pueden editar"
                                                    : "Editar nombre y descripción"
                                            }
                                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream hover:text-alquimia-gold disabled:cursor-not-allowed disabled:text-alquimia-muted disabled:hover:bg-transparent"
                                        >
                                            {isProtected ? (
                                                <Lock size={14} />
                                            ) : (
                                                <Pencil size={14} />
                                            )}
                                            Editar
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => onDelete(role)}
                                            disabled={isProtected}
                                            title={
                                                isProtected
                                                    ? "Los roles del sistema están protegidos y no se pueden eliminar"
                                                    : "Eliminar rol"
                                            }
                                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-alquimia-danger transition hover:bg-alquimia-danger/10 disabled:cursor-not-allowed disabled:text-alquimia-muted disabled:hover:bg-transparent"
                                        >
                                            {isProtected ? (
                                                <Lock size={14} />
                                            ) : (
                                                <Trash2 size={14} />
                                            )}
                                            Eliminar
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}