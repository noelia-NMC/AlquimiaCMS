import { Plus, UserPlus } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { DeleteConfirmationModal } from "../components/DeleteConfirmationModal"
import { PersonModal } from "../components/PersonModal"
import { PersonsTable } from "../components/PersonsTable"
import { UserCredentialsModal } from "../components/UserCredentialsModal"
import { UsersPagination } from "../components/UsersPagination"
import { UsersTable } from "../components/UsersTable"
import {
    createEmptyPersonFormValues,
    createEmptyUserFormValues,
    createPerson,
    createUser,
    deletePerson,
    deleteUser,
    getPersons,
    getUsers,
    mapPersonToFormValues,
    toggleUserActive,
    updatePerson,
} from "../services/usersService"
import type {
    IamPerson,
    IamUser,
    PersonFormValues,
    UserFilter,
    UserFormValues,
    UsersTab,
} from "../types/user.types"
import { getErrorMessage, getPersonFullName } from "../utils/usersApiHelpers"

interface DeleteTarget {
    type: "user" | "person"
    id: string
    name: string
}

interface ToastMessage {
    type: "success" | "error"
    message: string
}

export function UsersPage() {
    const [activeTab, setActiveTab] = useState<UsersTab>("users")

    const [users, setUsers] = useState<IamUser[]>([])
    const [persons, setPersons] = useState<IamPerson[]>([])

    const [userFilter, setUserFilter] = useState<UserFilter>("active")
    const [userSearch, setUserSearch] = useState("")
    const [personSearch, setPersonSearch] = useState("")

    const [userCurrentPage, setUserCurrentPage] = useState(1)
    const [personCurrentPage, setPersonCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)

    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [toast, setToast] = useState<ToastMessage | null>(null)

    const [isUserModalOpen, setIsUserModalOpen] = useState(false)
    const [userValues, setUserValues] = useState<UserFormValues>(
        createEmptyUserFormValues(),
    )

    const [isPersonModalOpen, setIsPersonModalOpen] = useState(false)
    const [personModalMode, setPersonModalMode] = useState<"create" | "edit">(
        "create",
    )
    const [personContext, setPersonContext] = useState<"users" | "persons">(
        "persons",
    )
    const [personToEdit, setPersonToEdit] = useState<IamPerson | null>(null)
    const [personValues, setPersonValues] = useState<PersonFormValues>(
        createEmptyPersonFormValues(),
    )

    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

    useEffect(() => {
        loadInitialData()
    }, [])

    useEffect(() => {
        if (!toast) {
            return
        }

        const timeoutId = window.setTimeout(() => {
            setToast(null)
        }, 2800)

        return () => window.clearTimeout(timeoutId)
    }, [toast])

    async function loadInitialData() {
        try {
            setIsLoading(true)
            setErrorMessage("")

            const [usersResponse, personsResponse] = await Promise.all([
                getUsers(),
                getPersons(),
            ])

            setUsers(usersResponse)
            setPersons(personsResponse)
        } catch (error) {
            setErrorMessage(
                getErrorMessage(error, "No se pudo cargar la información de usuarios."),
            )
        } finally {
            setIsLoading(false)
        }
    }

    function showToast(type: ToastMessage["type"], message: string) {
        setToast({
            type,
            message,
        })
    }

    const personsById = useMemo(() => {
        const nextPersonsById = new Map<string, IamPerson>()

        persons.forEach((person) => {
            nextPersonsById.set(person.id, person)
        })

        return nextPersonsById
    }, [persons])

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const matchesFilter =
                userFilter === "all" ||
                (userFilter === "active" && user.isActive) ||
                (userFilter === "inactive" && !user.isActive)

            const searchValue = userSearch.trim().toLowerCase()
            const person = personsById.get(user.personId)
            const personName = getPersonFullName(person).toLowerCase()

            const matchesSearch =
                !searchValue ||
                user.username.toLowerCase().includes(searchValue) ||
                user.createdBy.toLowerCase().includes(searchValue) ||
                personName.includes(searchValue) ||
                person?.email.toLowerCase().includes(searchValue) ||
                person?.phone.toLowerCase().includes(searchValue)

            return matchesFilter && matchesSearch
        })
    }, [personsById, userFilter, userSearch, users])

    const filteredPersons = useMemo(() => {
        return persons.filter((person) => {
            const searchValue = personSearch.trim().toLowerCase()
            const personName = getPersonFullName(person).toLowerCase()

            return (
                !searchValue ||
                personName.includes(searchValue) ||
                person.email.toLowerCase().includes(searchValue) ||
                person.phone.toLowerCase().includes(searchValue) ||
                person.createdBy.toLowerCase().includes(searchValue)
            )
        })
    }, [personSearch, persons])

    const userTotalResults = filteredUsers.length
    const userTotalPages = Math.max(1, Math.ceil(userTotalResults / pageSize))
    const safeUserCurrentPage = Math.min(userCurrentPage, userTotalPages)
    const userStartIndex = (safeUserCurrentPage - 1) * pageSize
    const userEndIndex = userStartIndex + pageSize
    const paginatedUsers = filteredUsers.slice(userStartIndex, userEndIndex)
    const userFirstResult = userTotalResults === 0 ? 0 : userStartIndex + 1
    const userLastResult = Math.min(userEndIndex, userTotalResults)

    const personTotalResults = filteredPersons.length
    const personTotalPages = Math.max(1, Math.ceil(personTotalResults / pageSize))
    const safePersonCurrentPage = Math.min(personCurrentPage, personTotalPages)
    const personStartIndex = (safePersonCurrentPage - 1) * pageSize
    const personEndIndex = personStartIndex + pageSize
    const paginatedPersons = filteredPersons.slice(
        personStartIndex,
        personEndIndex,
    )
    const personFirstResult = personTotalResults === 0 ? 0 : personStartIndex + 1
    const personLastResult = Math.min(personEndIndex, personTotalResults)

    function handlePageSizeChange(value: number) {
        setPageSize(value)
        setUserCurrentPage(1)
        setPersonCurrentPage(1)
    }

    function openCreateUserModal() {
        setUserValues(createEmptyUserFormValues())
        setIsUserModalOpen(true)
    }

    function closeCreateUserModal() {
        if (isSubmitting) {
            return
        }

        setIsUserModalOpen(false)
        setUserValues(createEmptyUserFormValues())
    }

    function openCreatePersonModal(context: "users" | "persons") {
        setPersonContext(context)
        setPersonModalMode("create")
        setPersonToEdit(null)
        setPersonValues(createEmptyPersonFormValues())
        setIsPersonModalOpen(true)
    }

    function openEditPersonModal(person: IamPerson) {
        setPersonContext("persons")
        setPersonModalMode("edit")
        setPersonToEdit(person)
        setPersonValues(mapPersonToFormValues(person))
        setIsPersonModalOpen(true)
    }

    function closePersonModal() {
        if (isSubmitting) {
            return
        }

        setIsPersonModalOpen(false)
        setPersonToEdit(null)
        setPersonValues(createEmptyPersonFormValues())
    }

    async function handleCreateUser() {
        if (!userValues.personId.trim()) {
            setErrorMessage("Selecciona una persona para crear el usuario.")
            return
        }

        if (!userValues.username.trim()) {
            setErrorMessage("Completa el nombre de usuario.")
            return
        }

        if (!userValues.password.trim()) {
            setErrorMessage("Completa la contraseña.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            const newUser = await createUser(userValues)

            setUsers((currentUsers) =>
                [...currentUsers, newUser].sort((firstUser, secondUser) =>
                    firstUser.username.localeCompare(secondUser.username),
                ),
            )

            setIsUserModalOpen(false)
            setUserValues(createEmptyUserFormValues())
            setUserCurrentPage(1)
            showToast("success", "Usuario creado correctamente.")
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo crear el usuario."))
            showToast("error", getErrorMessage(error, "No se pudo crear el usuario."))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleSavePerson() {
        if (!personValues.firstName.trim()) {
            setErrorMessage("Completa el nombre de la persona.")
            return
        }

        if (!personValues.lastName.trim()) {
            setErrorMessage("Completa el apellido de la persona.")
            return
        }

        if (!personValues.email.trim()) {
            setErrorMessage("Completa el correo electrónico de la persona.")
            return
        }

        if (!personValues.phone.trim()) {
            setErrorMessage("Completa el teléfono de la persona.")
            return
        }

        if (!personValues.birthDate.trim()) {
            setErrorMessage("Completa la fecha de nacimiento.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            if (personModalMode === "edit" && personToEdit) {
                const updatedPerson = await updatePerson(
                    personToEdit.id,
                    personValues,
                )

                setPersons((currentPersons) =>
                    currentPersons.map((person) =>
                        person.id === updatedPerson.id ? updatedPerson : person,
                    ),
                )

                showToast("success", "Persona actualizada correctamente.")
            } else {
                const newPerson = await createPerson(personValues)

                setPersons((currentPersons) =>
                    [...currentPersons, newPerson].sort((firstPerson, secondPerson) =>
                        getPersonFullName(firstPerson).localeCompare(
                            getPersonFullName(secondPerson),
                        ),
                    ),
                )

                if (personContext === "users") {
                    setUserValues((currentValues) => ({
                        ...currentValues,
                        personId: newPerson.id,
                    }))
                }

                setPersonCurrentPage(1)
                showToast("success", "Persona creada correctamente.")
            }

            setIsPersonModalOpen(false)
            setPersonToEdit(null)
            setPersonValues(createEmptyPersonFormValues())
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo guardar la persona."))
            showToast("error", getErrorMessage(error, "No se pudo guardar la persona."))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleToggleUserActive(user: IamUser) {
        try {
            setErrorMessage("")

            const updatedUser = await toggleUserActive(user.id)

            setUsers((currentUsers) =>
                currentUsers.map((currentUser) =>
                    currentUser.id === updatedUser.id ? updatedUser : currentUser,
                ),
            )

            showToast(
                "success",
                updatedUser.isActive
                    ? "Usuario activado correctamente."
                    : "Usuario desactivado correctamente.",
            )
        } catch (error) {
            setErrorMessage(
                getErrorMessage(error, "No se pudo actualizar el estado del usuario."),
            )
            showToast(
                "error",
                getErrorMessage(error, "No se pudo actualizar el estado del usuario."),
            )
        }
    }

    async function handleConfirmDelete() {
        if (!deleteTarget) {
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            if (deleteTarget.type === "user") {
                await deleteUser(deleteTarget.id)

                setUsers((currentUsers) =>
                    currentUsers.filter((user) => user.id !== deleteTarget.id),
                )

                setUserCurrentPage(1)
                showToast("success", "Usuario eliminado correctamente.")
            }

            if (deleteTarget.type === "person") {
                await deletePerson(deleteTarget.id)

                setPersons((currentPersons) =>
                    currentPersons.filter(
                        (person) => person.id !== deleteTarget.id,
                    ),
                )

                setPersonCurrentPage(1)
                showToast("success", "Persona eliminada correctamente.")
            }

            setDeleteTarget(null)
        } catch (error) {
            const fallback =
                deleteTarget.type === "user"
                    ? "No se pudo eliminar el usuario."
                    : "No se pudo eliminar la persona."

            setErrorMessage(getErrorMessage(error, fallback))
            showToast("error", getErrorMessage(error, fallback))
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="space-y-8">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                        <span>Administración</span>
                        <span>/</span>
                        <span>Usuarios</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        Usuarios
                    </h1>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        Gestiona personas y accesos del CMS. Crea primero la persona
                        y luego asígnale sus credenciales de acceso.
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => openCreatePersonModal("persons")}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black shadow-sm transition hover:bg-alquimia-cream/25"
                    >
                        <UserPlus className="mr-2 h-4 w-4" />
                        Nueva persona
                    </button>

                    <button
                        type="button"
                        onClick={openCreateUserModal}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Nuevo usuario
                    </button>
                </div>
            </section>

            <section className="flex justify-center">
                <div className="inline-flex rounded-2xl border border-alquimia-border bg-alquimia-white p-1 shadow-sm">
                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab("users")
                            setUserCurrentPage(1)
                        }}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            activeTab === "users"
                                ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                : "text-alquimia-black hover:bg-alquimia-cream/25"
                        }`}
                    >
                        Usuarios ({users.length})
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab("persons")
                            setPersonCurrentPage(1)
                        }}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            activeTab === "persons"
                                ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                : "text-alquimia-black hover:bg-alquimia-cream/25"
                        }`}
                    >
                        Personas ({persons.length})
                    </button>
                </div>
            </section>

            {activeTab === "users" ? (
                <section className="flex justify-center">
                    <div className="inline-flex rounded-2xl border border-alquimia-border bg-alquimia-white p-1 shadow-sm">
                        <button
                            type="button"
                            onClick={() => {
                                setUserFilter("active")
                                setUserCurrentPage(1)
                            }}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                userFilter === "active"
                                    ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                    : "text-alquimia-black hover:bg-alquimia-cream/25"
                            }`}
                        >
                            Activos
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setUserFilter("inactive")
                                setUserCurrentPage(1)
                            }}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                userFilter === "inactive"
                                    ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                    : "text-alquimia-black hover:bg-alquimia-cream/25"
                            }`}
                        >
                            Inactivos
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setUserFilter("all")
                                setUserCurrentPage(1)
                            }}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                userFilter === "all"
                                    ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                    : "text-alquimia-black hover:bg-alquimia-cream/25"
                            }`}
                        >
                            Todos
                        </button>
                    </div>
                </section>
            ) : null}

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                {activeTab === "users" ? (
                    <>
                        <UsersTable
                            users={paginatedUsers}
                            personsById={personsById}
                            search={userSearch}
                            isLoading={isLoading}
                            onSearchChange={(value) => {
                                setUserSearch(value)
                                setUserCurrentPage(1)
                            }}
                            onToggleActive={handleToggleUserActive}
                            onDelete={(user) =>
                                setDeleteTarget({
                                    type: "user",
                                    id: user.id,
                                    name: user.username,
                                })
                            }
                        />

                        <UsersPagination
                            label="usuarios"
                            firstResult={userFirstResult}
                            lastResult={userLastResult}
                            totalResults={userTotalResults}
                            currentPage={safeUserCurrentPage}
                            totalPages={userTotalPages}
                            pageSize={pageSize}
                            onPageSizeChange={handlePageSizeChange}
                            onPreviousPage={() =>
                                setUserCurrentPage((page) =>
                                    Math.max(1, page - 1),
                                )
                            }
                            onNextPage={() =>
                                setUserCurrentPage((page) =>
                                    Math.min(userTotalPages, page + 1),
                                )
                            }
                        />
                    </>
                ) : (
                    <>
                        <PersonsTable
                            persons={paginatedPersons}
                            search={personSearch}
                            isLoading={isLoading}
                            onSearchChange={(value) => {
                                setPersonSearch(value)
                                setPersonCurrentPage(1)
                            }}
                            onEdit={openEditPersonModal}
                            onDelete={(person) =>
                                setDeleteTarget({
                                    type: "person",
                                    id: person.id,
                                    name: getPersonFullName(person),
                                })
                            }
                        />

                        <UsersPagination
                            label="personas"
                            firstResult={personFirstResult}
                            lastResult={personLastResult}
                            totalResults={personTotalResults}
                            currentPage={safePersonCurrentPage}
                            totalPages={personTotalPages}
                            pageSize={pageSize}
                            onPageSizeChange={handlePageSizeChange}
                            onPreviousPage={() =>
                                setPersonCurrentPage((page) =>
                                    Math.max(1, page - 1),
                                )
                            }
                            onNextPage={() =>
                                setPersonCurrentPage((page) =>
                                    Math.min(personTotalPages, page + 1),
                                )
                            }
                        />
                    </>
                )}
            </section>

            <UserCredentialsModal
                isOpen={isUserModalOpen}
                values={userValues}
                persons={persons}
                isSubmitting={isSubmitting}
                onChange={setUserValues}
                onSubmit={handleCreateUser}
                onCancel={closeCreateUserModal}
                onCreatePerson={() => openCreatePersonModal("users")}
            />

            <PersonModal
                isOpen={isPersonModalOpen}
                mode={personModalMode}
                values={personValues}
                isSubmitting={isSubmitting}
                onChange={setPersonValues}
                onSubmit={handleSavePerson}
                onCancel={closePersonModal}
            />

            <DeleteConfirmationModal
                isOpen={Boolean(deleteTarget)}
                title={
                    deleteTarget?.type === "person"
                        ? "Eliminar persona"
                        : "Eliminar usuario"
                }
                description={`Esta acción quitará "${deleteTarget?.name ?? ""}" del listado. Puedes confirmar solo si estás seguro.`}
                confirmLabel={
                    deleteTarget?.type === "person"
                        ? "Eliminar persona"
                        : "Eliminar usuario"
                }
                isSubmitting={isSubmitting}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />

            {toast ? (
                <div className="fixed bottom-6 right-6 z-70 max-w-sm rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-4 shadow-2xl">
                    <p
                        className={`text-sm font-bold ${
                            toast.type === "success"
                                ? "text-alquimia-success"
                                : "text-alquimia-danger"
                        }`}
                    >
                        {toast.message}
                    </p>
                </div>
            ) : null}
        </div>
    )
}
