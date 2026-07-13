import { Eye } from "lucide-react"
import type {
    LoyaltyMember,
    LoyaltyStatus,
} from "../types/loyalty.types"

interface LoyaltyMembersTableProps {
    members: LoyaltyMember[]
    isLoading: boolean
    onView: (member: LoyaltyMember) => void
    onStatusChange: (
        member: LoyaltyMember,
        status: LoyaltyStatus,
    ) => void
}

const statusLabel = {
    active: "Activo",
    inactive: "Inactivo",
    blocked: "Bloqueado",
}

const levelClassName = {
    Bronze: "bg-orange-100 text-orange-700",
    Silver: "bg-zinc-100 text-zinc-700",
    Gold: "bg-yellow-100 text-yellow-700",
}

const statusClassName = {
    active: "bg-emerald-100 text-emerald-700",
    inactive: "bg-zinc-100 text-zinc-700",
    blocked: "bg-red-100 text-red-700",
}

export function LoyaltyMembersTable({
    members,
    isLoading,
    onView,
    onStatusChange,
}: LoyaltyMembersTableProps) {
    if (isLoading) {
        return (
            <div className="p-6 text-sm text-alquimia-gray">
                Cargando clientes...
            </div>
        )
    }

    if (!members.length) {
        return (
            <div className="px-6 py-14 text-center">
                <p className="text-sm font-medium text-alquimia-black">
                    No se encontraron clientes
                </p>

                <p className="mt-2 text-sm text-alquimia-gray">
                    Prueba modificando la búsqueda o los filtros.
                </p>
            </div>
        )
    }

    return (
        <>
            <div className="divide-y divide-alquimia-border lg:hidden">
                {members.map((member) => (
                    <article key={member.id} className="p-5">
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <p className="truncate font-medium text-alquimia-black">
                                    {member.customerName}
                                </p>

                                <p className="mt-1 truncate text-sm text-alquimia-gray">
                                    {member.email}
                                </p>
                            </div>

                            <span
                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${statusClassName[member.status]}`}
                            >
                                {statusLabel[member.status]}
                            </span>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs uppercase tracking-[0.16em] text-alquimia-gray">
                                    Nivel
                                </p>

                                <span
                                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${levelClassName[member.level]}`}
                                >
                                    {member.level}
                                </span>
                            </div>

                            <div>
                                <p className="text-xs uppercase tracking-[0.16em] text-alquimia-gray">
                                    Puntos
                                </p>

                                <p className="mt-2 text-sm font-medium text-alquimia-black">
                                    {member.points.toLocaleString("es-BO")}
                                </p>
                            </div>

                            <div className="col-span-2">
                                <p className="text-xs uppercase tracking-[0.16em] text-alquimia-gray">
                                    Último movimiento
                                </p>

                                <p className="mt-2 text-sm text-alquimia-gray">
                                    {member.lastMovement}
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => onView(member)}
                                className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-alquimia-border px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                            >
                                <Eye className="mr-2 h-4 w-4" />
                                Ver detalle
                            </button>

                            <select
                                value={member.status}
                                onChange={(event) =>
                                    onStatusChange(
                                        member,
                                        event.target.value as LoyaltyStatus,
                                    )
                                }
                                className="h-10 flex-1 rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-sm text-alquimia-black outline-none"
                            >
                                <option value="active">Activo</option>
                                <option value="inactive">Inactivo</option>
                                <option value="blocked">Bloqueado</option>
                            </select>
                        </div>
                    </article>
                ))}
            </div>

            <div className="hidden lg:block">
                <table className="w-full table-fixed">
                    <thead>
                        <tr className="border-b border-alquimia-border bg-alquimia-white text-left text-xs uppercase tracking-[0.14em] text-alquimia-black">
                            <th className="w-[27%] px-5 py-4 font-semibold">
                                Cliente
                            </th>
                            <th className="w-[12%] px-3 py-4 font-semibold">
                                Nivel
                            </th>
                            <th className="w-[12%] px-3 py-4 font-semibold">
                                Puntos
                            </th>
                            <th className="w-[17%] px-3 py-4 font-semibold">
                                Movimiento
                            </th>
                            <th className="w-[13%] px-3 py-4 font-semibold">
                                Estado
                            </th>
                            <th className="w-[19%] px-5 py-4 text-right font-semibold">
                                Acciones
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {members.map((member) => (
                            <tr
                                key={member.id}
                                className="border-b border-alquimia-border last:border-b-0"
                            >
                                <td className="px-5 py-4">
                                    <p className="truncate font-medium text-alquimia-black">
                                        {member.customerName}
                                    </p>

                                    <p className="mt-1 truncate text-sm text-alquimia-gray">
                                        {member.email}
                                    </p>
                                </td>

                                <td className="px-3 py-4">
                                    <span
                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${levelClassName[member.level]}`}
                                    >
                                        {member.level}
                                    </span>
                                </td>

                                <td className="px-3 py-4 text-sm font-medium text-alquimia-black">
                                    {member.points.toLocaleString("es-BO")}
                                </td>

                                <td className="px-3 py-4 text-sm text-alquimia-gray">
                                    {member.lastMovement}
                                </td>

                                <td className="px-3 py-4">
                                    <span
                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusClassName[member.status]}`}
                                    >
                                        {statusLabel[member.status]}
                                    </span>
                                </td>

                                <td className="px-5 py-4">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => onView(member)}
                                            className="inline-flex h-9 items-center justify-center rounded-xl border border-alquimia-border px-3 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                                        >
                                            <Eye className="mr-2 h-4 w-4" />
                                            Ver
                                        </button>

                                        <select
                                            value={member.status}
                                            onChange={(event) =>
                                                onStatusChange(
                                                    member,
                                                    event.target.value as LoyaltyStatus,
                                                )
                                            }
                                            className="h-9 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-2 text-sm text-alquimia-black outline-none"
                                        >
                                            <option value="active">
                                                Activo
                                            </option>
                                            <option value="inactive">
                                                Inactivo
                                            </option>
                                            <option value="blocked">
                                                Bloqueado
                                            </option>
                                        </select>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}