import {
    Edit3,
    Layers3,
    Plus,
    Search,
    Trash2,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { CommonTypeFormModal } from "../components/CommonTypeFormModal"
import { TypeGroupFormModal } from "../components/TypeGroupFormModal"
import { TypeGroupsDeleteModal } from "../components/TypeGroupsDeleteModal"
import { TypeGroupsToast } from "../components/TypeGroupsToast"
import {
    createEmptyCommonTypeFormValues,
    createEmptyTypeGroupFormValues,
    createTypeGroup,
    createTypeInsideGroup,
    deleteTypeGroup,
    deleteTypeInsideGroup,
    getTypeGroups,
    getTypesByGroupCode,
    mapCommonTypeToFormValues,
    mapTypeGroupToFormValues,
    updateTypeGroup,
    updateTypeInsideGroup,
} from "../services/typeGroupsService"
import type {
    CommonType,
    CommonTypeFormValues,
    ToastMessage,
    TypeGroup,
    TypeGroupFormValues,
} from "../types/typeGroup.types"
import { getErrorMessage } from "../utils/typeGroupApiHelpers"

type DeleteTarget =
    | {
          type: "group"
          group: TypeGroup
      }
    | {
          type: "type"
          group: TypeGroup
          commonType: CommonType
      }

export function TypeGroupsPage() {
    const [groups, setGroups] = useState<TypeGroup[]>([])
    const [selectedGroupId, setSelectedGroupId] = useState("")
    const [types, setTypes] = useState<CommonType[]>([])

    const [groupSearch, setGroupSearch] = useState("")
    const [typeSearch, setTypeSearch] = useState("")

    const [isLoadingGroups, setIsLoadingGroups] = useState(true)
    const [isLoadingTypes, setIsLoadingTypes] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const [errorMessage, setErrorMessage] = useState("")
    const [toast, setToast] = useState<ToastMessage | null>(null)
    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false)
    const [editingGroup, setEditingGroup] = useState<TypeGroup | null>(null)
    const [groupValues, setGroupValues] = useState<TypeGroupFormValues>(
        createEmptyTypeGroupFormValues(),
    )

    const [isTypeModalOpen, setIsTypeModalOpen] = useState(false)
    const [editingType, setEditingType] = useState<CommonType | null>(null)
    const [typeValues, setTypeValues] = useState<CommonTypeFormValues>(
        createEmptyCommonTypeFormValues(),
    )

    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

    const selectedGroup = useMemo(() => {
        return groups.find((group) => group.id === selectedGroupId) ?? null
    }, [groups, selectedGroupId])

    const filteredGroups = useMemo(() => {
        const searchValue = groupSearch.trim().toLowerCase()

        return groups.filter((group) => {
            return (
                !searchValue ||
                group.code.toLowerCase().includes(searchValue) ||
                group.description.toLowerCase().includes(searchValue)
            )
        })
    }, [groups, groupSearch])

    const filteredTypes = useMemo(() => {
        const searchValue = typeSearch.trim().toLowerCase()

        return types.filter((type) => {
            return (
                !searchValue ||
                type.code.toLowerCase().includes(searchValue) ||
                type.description.toLowerCase().includes(searchValue)
            )
        })
    }, [types, typeSearch])

    useEffect(() => {
        loadGroups()
    }, [])

    useEffect(() => {
        if (!selectedGroup) {
            setTypes([])
            return
        }

        loadTypes(selectedGroup.code)
    }, [selectedGroup?.id])

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) {
                clearTimeout(toastTimerRef.current)
            }
        }
    }, [])

    function showToast(type: ToastMessage["type"], message: string) {
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current)
        }

        setToast({
            type,
            message,
        })

        toastTimerRef.current = setTimeout(() => {
            setToast(null)
        }, 3200)
    }

    async function loadGroups(nextSelectedGroupId?: string) {
        try {
            setIsLoadingGroups(true)
            setErrorMessage("")

            const groupsResponse = await getTypeGroups()

            setGroups(groupsResponse)

            if (nextSelectedGroupId) {
                setSelectedGroupId(nextSelectedGroupId)
                return
            }

            setSelectedGroupId((currentSelectedGroupId) => {
                const currentGroupExists = groupsResponse.some(
                    (group) => group.id === currentSelectedGroupId,
                )

                if (currentGroupExists) {
                    return currentSelectedGroupId
                }

                return groupsResponse[0]?.id ?? ""
            })
        } catch (error) {
            setErrorMessage(
                getErrorMessage(error, "No se pudieron cargar los grupos de tipos."),
            )
        } finally {
            setIsLoadingGroups(false)
        }
    }

    async function loadTypes(groupCode: string) {
        try {
            setIsLoadingTypes(true)
            setErrorMessage("")

            const typesResponse = await getTypesByGroupCode(groupCode)

            setTypes(typesResponse)
        } catch (error) {
            setTypes([])
            setErrorMessage(
                getErrorMessage(
                    error,
                    `No se pudieron cargar los tipos del grupo ${groupCode}.`,
                ),
            )
        } finally {
            setIsLoadingTypes(false)
        }
    }

    function openCreateGroupModal() {
        setEditingGroup(null)
        setGroupValues(createEmptyTypeGroupFormValues())
        setIsGroupModalOpen(true)
    }

    function openEditGroupModal(group: TypeGroup) {
        setEditingGroup(group)
        setGroupValues(mapTypeGroupToFormValues(group))
        setIsGroupModalOpen(true)
    }

    function closeGroupModal() {
        if (isSubmitting) {
            return
        }

        setIsGroupModalOpen(false)
        setEditingGroup(null)
        setGroupValues(createEmptyTypeGroupFormValues())
    }

    function openCreateTypeModal() {
        setEditingType(null)
        setTypeValues(createEmptyCommonTypeFormValues())
        setIsTypeModalOpen(true)
    }

    function openEditTypeModal(commonType: CommonType) {
        setEditingType(commonType)
        setTypeValues(mapCommonTypeToFormValues(commonType))
        setIsTypeModalOpen(true)
    }

    function closeTypeModal() {
        if (isSubmitting) {
            return
        }

        setIsTypeModalOpen(false)
        setEditingType(null)
        setTypeValues(createEmptyCommonTypeFormValues())
    }

    async function handleSubmitGroup() {
        if (!groupValues.code.trim()) {
            showToast("error", "Completa el code del grupo.")
            return
        }

        if (!groupValues.description.trim()) {
            showToast("error", "Completa la descripción del grupo.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            if (editingGroup) {
                const updatedGroup = await updateTypeGroup(
                    editingGroup.id,
                    groupValues,
                )

                closeGroupModal()
                await loadGroups(updatedGroup.id)
                showToast("success", "Grupo actualizado correctamente.")
                return
            }

            const newGroup = await createTypeGroup(groupValues)

            closeGroupModal()
            await loadGroups(newGroup.id)
            showToast("success", "Grupo creado correctamente.")
        } catch (error) {
            showToast(
                "error",
                getErrorMessage(error, "No se pudo guardar el grupo."),
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleSubmitType() {
        if (!selectedGroup) {
            showToast("error", "Selecciona un grupo antes de crear un tipo.")
            return
        }

        if (!typeValues.code.trim()) {
            showToast("error", "Completa el code del tipo.")
            return
        }

        if (!typeValues.description.trim()) {
            showToast("error", "Completa la descripción del tipo.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            if (editingType) {
                await updateTypeInsideGroup(
                    selectedGroup.code,
                    editingType.id,
                    typeValues,
                )

                closeTypeModal()
                await loadTypes(selectedGroup.code)
                showToast("success", "Tipo actualizado correctamente.")
                return
            }

            await createTypeInsideGroup(selectedGroup.code, typeValues)

            closeTypeModal()
            await loadTypes(selectedGroup.code)
            showToast("success", "Tipo creado correctamente.")
        } catch (error) {
            showToast(
                "error",
                getErrorMessage(error, "No se pudo guardar el tipo."),
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleConfirmDelete() {
        if (!deleteTarget) {
            return
        }

        try {
            setIsDeleting(true)
            setErrorMessage("")

            if (deleteTarget.type === "group") {
                const deletedGroupId = deleteTarget.group.id

                await deleteTypeGroup(deletedGroupId)

                const remainingGroups = groups.filter(
                    (group) => group.id !== deletedGroupId,
                )

                setDeleteTarget(null)
                setGroups(remainingGroups)
                setSelectedGroupId(remainingGroups[0]?.id ?? "")
                showToast("success", "Grupo eliminado correctamente.")
                return
            }

            await deleteTypeInsideGroup(
                deleteTarget.group.code,
                deleteTarget.commonType.id,
            )

            setDeleteTarget(null)
            await loadTypes(deleteTarget.group.code)
            showToast("success", "Tipo eliminado correctamente.")
        } catch (error) {
            showToast(
                "error",
                getErrorMessage(error, "No se pudo eliminar el registro."),
            )
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <div className="space-y-8">
            <TypeGroupsToast toast={toast} />

            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                        <span>General</span>
                        <span>/</span>
                        <span>Type Groups</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        Type Groups
                    </h1>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        Administra grupos de tipos y sus valores internos. Los tipos se
                        consultan dinámicamente desde el code real del grupo seleccionado.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateGroupModal}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Crear grupo
                </button>
            </section>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <section className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.2fr)]">
                <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-alquimia-muted">
                                Grupos
                            </p>

                            <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                                Grupos de tipos
                            </h2>
                        </div>

                    </div>

                    <div className="border-b border-alquimia-border px-5 py-4">
                        <label className="relative block">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                            <input
                                value={groupSearch}
                                onChange={(event) =>
                                    setGroupSearch(event.target.value)
                                }
                                placeholder="Buscar grupo..."
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                            />
                        </label>
                    </div>

                    <div className="max-h-[620px] overflow-auto">
                        {isLoadingGroups ? (
                            <div className="px-5 py-10 text-center text-sm font-bold text-alquimia-black">
                                Cargando grupos...
                            </div>
                        ) : null}

                        {!isLoadingGroups && filteredGroups.length === 0 ? (
                            <div className="px-5 py-10 text-center text-sm font-bold text-alquimia-black">
                                No hay grupos para mostrar.
                            </div>
                        ) : null}

                        {!isLoadingGroups
                            ? filteredGroups.map((group) => {
                                  const isSelected = group.id === selectedGroupId

                                  return (
                                      <div
                                          key={group.id}
                                          className={`border-b border-alquimia-border/70 px-5 py-4 transition ${
                                              isSelected
                                                  ? "bg-alquimia-cream/40"
                                                  : "bg-alquimia-white hover:bg-alquimia-cream/20"
                                          }`}
                                      >
                                          <div className="flex items-start justify-between gap-4">
                                              <button
                                                  type="button"
                                                  onClick={() =>
                                                      setSelectedGroupId(group.id)
                                                  }
                                                  className="min-w-0 flex-1 text-left"
                                              >
                                                  <p className="text-sm font-bold text-alquimia-black">
                                                      {group.code}
                                                  </p>

                                                  <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-alquimia-muted">
                                                      {group.description ||
                                                          "Sin descripción."}
                                                  </p>
                                              </button>

                                              <div className="flex shrink-0 items-center gap-2">
                                                  <button
                                                      type="button"
                                                      onClick={() =>
                                                          openEditGroupModal(group)
                                                      }
                                                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white text-alquimia-black transition hover:bg-alquimia-cream/25"
                                                      aria-label="Editar grupo"
                                                  >
                                                      <Edit3 className="h-4 w-4" />
                                                  </button>

                                                  <button
                                                      type="button"
                                                      onClick={() =>
                                                          setDeleteTarget({
                                                              type: "group",
                                                              group,
                                                          })
                                                      }
                                                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 text-alquimia-danger transition hover:brightness-95"
                                                      aria-label="Eliminar grupo"
                                                  >
                                                      <Trash2 className="h-4 w-4" />
                                                  </button>
                                              </div>
                                          </div>
                                      </div>
                                  )
                              })
                            : null}
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-5 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.24em] text-alquimia-muted">
                                Tipos
                            </p>

                            <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                                {selectedGroup
                                    ? selectedGroup.code
                                    : "Selecciona un grupo"}
                            </h2>

                            <p className="mt-1 text-sm font-semibold leading-6 text-alquimia-black">
                                {selectedGroup
                                    ? selectedGroup.description ||
                                      "Este grupo no tiene descripción."
                                    : "Selecciona un grupo para ver y administrar sus tipos."}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openCreateTypeModal}
                            disabled={!selectedGroup}
                            className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Crear tipo
                        </button>
                    </div>

                    <div className="border-b border-alquimia-border px-5 py-4">
                        <label className="relative block">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                            <input
                                value={typeSearch}
                                onChange={(event) =>
                                    setTypeSearch(event.target.value)
                                }
                                placeholder="Buscar tipo..."
                                disabled={!selectedGroup}
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white disabled:cursor-not-allowed disabled:opacity-50"
                            />
                        </label>
                    </div>

                    <div className="max-h-[620px] overflow-auto">
                        {!selectedGroup ? (
                            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-alquimia-cream/40 text-alquimia-black">
                                    <Layers3 className="h-6 w-6" />
                                </div>

                                <p className="mt-4 text-sm font-bold text-alquimia-black">
                                    Todavía no seleccionaste un grupo.
                                </p>

                                <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                    Selecciona un grupo de la izquierda para cargar sus tipos.
                                </p>
                            </div>
                        ) : null}

                        {selectedGroup && isLoadingTypes ? (
                            <div className="px-5 py-10 text-center text-sm font-bold text-alquimia-black">
                                Cargando tipos...
                            </div>
                        ) : null}

                        {selectedGroup &&
                        !isLoadingTypes &&
                        filteredTypes.length === 0 ? (
                            <div className="px-5 py-10 text-center text-sm font-bold text-alquimia-black">
                                No hay tipos para mostrar.
                            </div>
                        ) : null}

                        {selectedGroup && !isLoadingTypes
                            ? filteredTypes.map((type) => (
                                  <div
                                      key={type.id}
                                      className="border-b border-alquimia-border/70 px-5 py-4 transition hover:bg-alquimia-cream/20"
                                  >
                                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                          <div className="min-w-0">
                                              <div className="flex flex-wrap items-center gap-2">
                                                  <p className="text-sm font-bold text-alquimia-black">
                                                      {type.code}
                                                  </p>

                                                  <span
                                                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                                                          type.isActive
                                                              ? "bg-alquimia-success/10 text-alquimia-success"
                                                              : "bg-alquimia-danger/10 text-alquimia-danger"
                                                      }`}
                                                  >
                                                      {type.isActive
                                                          ? "Activo"
                                                          : "Inactivo"}
                                                  </span>

                                                  <span className="rounded-full bg-alquimia-cream px-3 py-1 text-[11px] font-bold text-alquimia-muted">
                                                      Orden {type.displayOrder}
                                                  </span>
                                              </div>

                                              <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                                                  {type.description ||
                                                      "Sin descripción."}
                                              </p>
                                          </div>

                                          <div className="flex shrink-0 items-center gap-2">
                                              <button
                                                  type="button"
                                                  onClick={() =>
                                                      openEditTypeModal(type)
                                                  }
                                                  className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                              >
                                                  <Edit3 className="h-4 w-4" />
                                                  Editar
                                              </button>

                                              <button
                                                  type="button"
                                                  onClick={() =>
                                                      setDeleteTarget({
                                                          type: "type",
                                                          group: selectedGroup,
                                                          commonType: type,
                                                      })
                                                  }
                                                  className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-xs font-bold text-alquimia-danger transition hover:brightness-95"
                                              >
                                                  <Trash2 className="h-4 w-4" />
                                                  Eliminar
                                              </button>
                                          </div>
                                      </div>
                                  </div>
                              ))
                            : null}
                    </div>
                </div>
            </section>

            <TypeGroupFormModal
                isOpen={isGroupModalOpen}
                title={editingGroup ? "Editar grupo de tipos" : "Crear grupo de tipos"}
                description={
                    editingGroup
                        ? "Actualiza el código y la descripción del grupo seleccionado."
                        : "Crea un nuevo grupo. Luego podrás agregar tipos dentro de ese grupo."
                }
                submitLabel={editingGroup ? "Guardar grupo" : "Crear grupo"}
                values={groupValues}
                isSubmitting={isSubmitting}
                onChange={setGroupValues}
                onSubmit={handleSubmitGroup}
                onCancel={closeGroupModal}
            />

            <CommonTypeFormModal
                isOpen={isTypeModalOpen}
                title={editingType ? "Editar tipo" : "Crear tipo"}
                description={
                    selectedGroup
                        ? `Este tipo se guardará dentro del grupo ${selectedGroup.code}.`
                        : "Selecciona un grupo antes de crear tipos."
                }
                submitLabel={editingType ? "Guardar tipo" : "Crear tipo"}
                values={typeValues}
                isSubmitting={isSubmitting}
                onChange={setTypeValues}
                onSubmit={handleSubmitType}
                onCancel={closeTypeModal}
            />

            <TypeGroupsDeleteModal
                isOpen={Boolean(deleteTarget)}
                title={
                    deleteTarget?.type === "group"
                        ? "Eliminar grupo"
                        : "Eliminar tipo"
                }
                description={
                    deleteTarget?.type === "group"
                        ? `Esta acción eliminará el grupo "${deleteTarget.group.code}".`
                        : `Esta acción eliminará el tipo "${deleteTarget?.commonType.code ?? ""}" del grupo "${deleteTarget?.group.code ?? ""}".`
                }
                confirmLabel={
                    deleteTarget?.type === "group"
                        ? "Eliminar grupo"
                        : "Eliminar tipo"
                }
                isDeleting={isDeleting}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    )
}