import { Pencil, Search, Trash2 } from "lucide-react"
import type { IamPerson } from "../types/user.types"
import { formatDate, formatDateTime, getPersonFullName } from "../utils/usersApiHelpers"

interface PersonsTableProps {
    persons: IamPerson[]
    search: string
    isLoading?: boolean
    onSearchChange: (value: string) => void
    onEdit: (person: IamPerson) => void
    onDelete: (person: IamPerson) => void
}

export function PersonsTable({
    persons,
    search,
    isLoading = false,
    onSearchChange,
    onEdit,
    onDelete,
}: PersonsTableProps) {
    return (
        <>
            <div className="flex flex-col gap-3 border-b border-alquimia-border bg-alquimia-white px-5 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-base font-bold text-alquimia-black">
                        Personas registradas
                    </h2>

                    <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                        Datos personales disponibles para crear accesos.
                    </p>
                </div>

                <label className="relative block w-full md:max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                    <input
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Buscar por nombre, correo o teléfono"
                        className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                    />
                </label>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-230 border-collapse text-left">
                    <thead>
                        <tr className="border-b border-alquimia-border bg-alquimia-cream/25">
                            <th className="px-5 py-4 text-xs font-bold text-alquimia-black">
                                Persona
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Correo
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Teléfono
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Fecha de nacimiento
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Creado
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
                                    colSpan={6}
                                    className="px-5 py-10 text-center text-sm font-bold text-alquimia-black"
                                >
                                    Cargando personas...
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading && persons.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-5 py-10 text-center text-sm font-bold text-alquimia-black"
                                >
                                    No hay personas para mostrar.
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading
                            ? persons.map((person) => (
                                <tr
                                    key={person.id}
                                    className="border-b border-alquimia-border/70 transition hover:bg-alquimia-cream/25"
                                >
                                    <td className="px-5 py-4">
                                        <p className="text-sm font-bold text-alquimia-black">
                                            {getPersonFullName(person)}
                                        </p>

                                        <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                            Creado por:{" "}
                                            {person.createdBy || "Sin registro"}
                                        </p>
                                    </td>

                                    <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                        {person.email || "Sin correo"}
                                    </td>

                                    <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                        {person.phone || "Sin teléfono"}
                                    </td>

                                    <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                        {formatDate(person.birthDate)}
                                    </td>

                                    <td className="px-4 py-4 text-sm font-semibold text-alquimia-black">
                                        {formatDateTime(person.createdAt)}
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-4">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(person)}
                                                className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-black transition hover:text-alquimia-gold"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => onDelete(person)}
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
        </>
    )
}
