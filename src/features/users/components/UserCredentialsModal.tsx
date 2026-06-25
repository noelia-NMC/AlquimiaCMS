import { Plus, X } from "lucide-react"
import { useMemo, useState } from "react"
import type { IamPerson, UserFormValues } from "../types/user.types"
import { getPersonFullName } from "../utils/usersApiHelpers"

interface UserCredentialsModalProps {
    isOpen: boolean
    values: UserFormValues
    persons: IamPerson[]
    isSubmitting?: boolean
    onChange: (values: UserFormValues) => void
    onSubmit: () => void
    onCancel: () => void
    onCreatePerson: () => void
}

export function UserCredentialsModal({
    isOpen,
    values,
    persons,
    isSubmitting = false,
    onChange,
    onSubmit,
    onCancel,
    onCreatePerson,
}: UserCredentialsModalProps) {
    const [personSearch, setPersonSearch] = useState("")

    const filteredPersons = useMemo(() => {
        const searchValue = personSearch.trim().toLowerCase()

        return persons.filter((person) => {
            const fullName = getPersonFullName(person).toLowerCase()

            return (
                !searchValue ||
                fullName.includes(searchValue) ||
                person.email.toLowerCase().includes(searchValue) ||
                person.phone.toLowerCase().includes(searchValue)
            )
        })
    }, [personSearch, persons])

    const selectedPerson = useMemo(() => {
        return persons.find((person) => person.id === values.personId)
    }, [persons, values.personId])

    if (!isOpen) {
        return null
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/45 px-4">
            <section className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <div className="flex items-start justify-between gap-4 border-b border-alquimia-border px-6 py-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.28em] text-alquimia-muted">
                            Acceso al CMS
                        </p>

                        <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                            Crear usuario
                        </h2>

                        <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                            Selecciona la persona y define las credenciales que usará
                            para entrar al CMS.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream/50 disabled:cursor-not-allowed disabled:opacity-60"
                        aria-label="Cerrar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="max-h-[calc(90vh-90px)] overflow-y-auto px-6 py-5">
                    <div className="grid gap-5 lg:grid-cols-2">
                        <div className="rounded-2xl border border-alquimia-border bg-alquimia-cream/15 p-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h3 className="text-sm font-bold text-alquimia-black">
                                        Persona
                                    </h3>

                                    <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                        Busca y selecciona una persona registrada.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={onCreatePerson}
                                    className="inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-4 text-xs font-bold text-alquimia-white transition hover:bg-alquimia-black/90"
                                >
                                    <Plus className="mr-2 h-4 w-4" />
                                    Crear persona
                                </button>
                            </div>

                            <input
                                value={personSearch}
                                onChange={(event) =>
                                    setPersonSearch(event.target.value)
                                }
                                className="mt-4 h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder="Buscar por nombre, correo o teléfono"
                            />

                            <select
                                value={values.personId}
                                onChange={(event) =>
                                    onChange({
                                        ...values,
                                        personId: event.target.value,
                                    })
                                }
                                className="mt-4 h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            >
                                <option value="">Seleccionar persona</option>

                                {filteredPersons.map((person) => (
                                    <option key={person.id} value={person.id}>
                                        {getPersonFullName(person)} - {person.email}
                                    </option>
                                ))}
                            </select>

                            {filteredPersons.length === 0 ? (
                                <p className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-white px-4 py-4 text-center text-sm font-bold text-alquimia-black">
                                    No hay personas disponibles con ese criterio.
                                </p>
                            ) : null}

                            {selectedPerson ? (
                                <div className="mt-4 rounded-xl border border-alquimia-gold/60 bg-alquimia-white px-4 py-3">
                                    <p className="text-xs font-bold text-alquimia-muted">
                                        Persona seleccionada
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-alquimia-black">
                                        {getPersonFullName(selectedPerson)}
                                    </p>

                                    <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                        {selectedPerson.email || "Sin correo"}
                                    </p>
                                </div>
                            ) : null}
                        </div>

                        <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-4">
                            <h3 className="text-sm font-bold text-alquimia-black">
                                Credenciales
                            </h3>

                            <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                El nombre de usuario se usará para iniciar sesión. La
                                contraseña no se mostrará después.
                            </p>

                            <label className="mt-4 block">
                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                    Nombre de usuario<span className="text-alquimia-danger">*</span>
                                </span>

                                <input
                                    value={values.username}
                                    onChange={(event) =>
                                        onChange({
                                            ...values,
                                            username: event.target.value,
                                        })
                                    }
                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                    placeholder="Ej. ana.perez"
                                />
                            </label>

                            <label className="mt-4 block">
                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                    Contraseña<span className="text-alquimia-danger">*</span>
                                </span>

                                <input
                                    type="password"
                                    value={values.password}
                                    onChange={(event) =>
                                        onChange({
                                            ...values,
                                            password: event.target.value,
                                        })
                                    }
                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                    placeholder="Escribe una contraseña segura"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isSubmitting}
                            className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Cancelar
                        </button>

                        <button
                            type="button"
                            onClick={onSubmit}
                            disabled={isSubmitting}
                            className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? "Creando..." : "Crear usuario"}
                        </button>
                    </div>
                </div>
            </section>
        </div>
    )
}
