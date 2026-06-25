import { Power, Search, Trash2 } from "lucide-react"
import type { IamPerson, IamUser } from "../types/user.types"
import {
    formatDateTime,
    getPersonFullName,
} from "../utils/usersApiHelpers"
import { UserStatusBadge } from "./UserStatusBadge"

interface UsersTableProps {
    users: IamUser[]
    personsById: Map<string, IamPerson>
    search: string
    isLoading?: boolean
    onSearchChange: (value: string) => void
    onToggleActive: (user: IamUser) => void
    onDelete: (user: IamUser) => void
}

export function UsersTable({
    users,
    personsById,
    search,
    isLoading = false,
    onSearchChange,
    onToggleActive,
    onDelete,
}: UsersTableProps) {
    return (
        <>
            <div className="flex flex-col gap-3 border-b border-alquimia-border bg-alquimia-white px-5 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-base font-bold text-alquimia-black">
                        Usuarios de acceso
                    </h2>

                    <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                        Revisa credenciales, estado y persona vinculada.
                    </p>
                </div>

                <label className="relative block w-full md:max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                    <input
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Buscar por usuario, persona o correo"
                        className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                    />
                </label>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-245 border-collapse text-left">
                    <thead>
                        <tr className="border-b border-alquimia-border bg-alquimia-cream/25">
                            <th className="px-5 py-4 text-xs font-bold text-alquimia-black">
                                Nombre de usuario
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Persona
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Estado
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Verificación
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Último ingreso
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Creado por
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
                                    Cargando usuarios...
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading && users.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-5 py-10 text-center text-sm font-bold text-alquimia-black"
                                >
                                    No hay usuarios para mostrar.
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading
                            ? users.map((user) => {
                                const person = personsById.get(user.personId)

                                return (
                                    <tr
                                        key={user.id}
                                        className="border-b border-alquimia-border/70 transition hover:bg-alquimia-cream/25"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="text-sm font-bold text-alquimia-black">
                                                {user.username || "Sin nombre de usuario"}
                                            </p>

                                            <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                                Creado:{" "}
                                                {formatDateTime(user.createdAt)}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4">
                                            <p className="text-sm font-bold text-alquimia-black">
                                                {getPersonFullName(person)}
                                            </p>

                                            <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                                {person?.email || "Sin correo"}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4">
                                            <UserStatusBadge
                                                active={user.isActive}
                                            />
                                        </td>

                                        <td className="px-4 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${user.isVerified
                                                        ? "bg-alquimia-success/10 text-alquimia-success"
                                                        : "bg-alquimia-cream text-alquimia-black"
                                                    }`}
                                            >
                                                {user.isVerified
                                                    ? "Verificado"
                                                    : "No verificado"}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                            {formatDateTime(user.lastLogin)}
                                        </td>

                                        <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                            {user.createdBy || "Sin registro"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onToggleActive(user)
                                                    }
                                                    className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-black transition hover:text-alquimia-gold"
                                                >
                                                    <Power className="h-3.5 w-3.5" />
                                                    {user.isActive
                                                        ? "Desactivar"
                                                        : "Activar"}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => onDelete(user)}
                                                    className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-danger transition hover:brightness-90"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                    Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })
                            : null}
                    </tbody>
                </table>
            </div>
        </>
    )
}
