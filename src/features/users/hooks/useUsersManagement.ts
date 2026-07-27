import { useCallback, useEffect, useMemo, useState } from "react"
import {
    createCmsUser,
    createEmptyUserFormValues,
    deleteCmsUser,
    getAllCmsRoles,
    getCmsUserById,
    getCmsUsers,
    mapUserToFormValues,
    updateCmsUser,
    updateCmsUserPassword,
    updateCmsUserStatus,
} from "../services/usersService"
import type {
    CmsAccessUser,
    CmsRoleOption,
    NoticeMessage,
    UserFormValues,
    UsersFilters,
} from "../types/user.types"
import { getErrorMessage } from "../utils/usersApiHelpers"

const INITIAL_FILTERS: UsersFilters = {
    search: "",
    isActive: "all",
}

export function useUsersManagement() {
    const [users, setUsers] = useState<CmsAccessUser[]>([])
    const [roles, setRoles] = useState<CmsRoleOption[]>([])
    const [filters, setFilters] = useState<UsersFilters>(INITIAL_FILTERS)
    const [searchInput, setSearchInput] = useState("")
    const [page, setPage] = useState(0)
    const [pageSize, setPageSize] = useState(10)
    const [totalElements, setTotalElements] = useState(0)
    const [totalPages, setTotalPages] = useState(1)
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [notice, setNotice] = useState<NoticeMessage | null>(null)

    const [viewMode, setViewMode] = useState<"list" | "create" | "edit">("list")
    const [selectedUser, setSelectedUser] = useState<CmsAccessUser | null>(null)
    const [formValues, setFormValues] = useState<UserFormValues>(createEmptyUserFormValues())
    const [formError, setFormError] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmNewPassword, setConfirmNewPassword] = useState("")

    const [statusUser, setStatusUser] = useState<CmsAccessUser | null>(null)
    const [deleteUser, setDeleteUser] = useState<CmsAccessUser | null>(null)

    const loadUsers = useCallback(async () => {
        try {
            setIsLoading(true)
            const result = await getCmsUsers({
                ...(filters.search ? { search: filters.search } : {}),
                ...(filters.isActive !== "all"
                    ? { isActive: filters.isActive === "true" }
                    : {}),
                page,
                size: pageSize,
                sortBy: "createdAt",
                sortDir: "desc",
            })

            setUsers(result.items)
            setTotalElements(result.totalElements)
            setTotalPages(result.totalPages)

            if (page > result.totalPages - 1) {
                setPage(Math.max(0, result.totalPages - 1))
            }
        } catch (error) {
            setNotice({
                type: "error",
                message: getErrorMessage(error, "No se pudo cargar el listado de usuarios."),
            })
        } finally {
            setIsLoading(false)
        }
    }, [filters, page, pageSize])

    useEffect(() => {
        void loadUsers()
    }, [loadUsers])

    useEffect(() => {
        void getAllCmsRoles()
            .then(setRoles)
            .catch((error) => {
                setNotice({
                    type: "error",
                    message: getErrorMessage(error, "No se pudieron cargar los roles disponibles."),
                })
            })
    }, [])

    const currentPage = page + 1
    const firstResult = totalElements === 0 ? 0 : page * pageSize + 1
    const lastResult = Math.min((page + 1) * pageSize, totalElements)

    function applySearch() {
        setFilters((current) => ({ ...current, search: searchInput.trim() }))
        setPage(0)
    }

    function changeStatusFilter(value: UsersFilters["isActive"]) {
        setFilters((current) => ({ ...current, isActive: value }))
        setPage(0)
    }

    function clearFilters() {
        setSearchInput("")
        setFilters(INITIAL_FILTERS)
        setPage(0)
    }

    function changePageSize(value: number) {
        setPageSize(value)
        setPage(0)
    }

    function resetFormState() {
        setSelectedUser(null)
        setFormValues(createEmptyUserFormValues())
        setFormError("")
        setConfirmPassword("")
        setNewPassword("")
        setConfirmNewPassword("")
    }

    function openCreatePage() {
        resetFormState()
        setViewMode("create")
    }

    async function openEditPage(user: CmsAccessUser) {
        try {
            setIsSubmitting(true)
            setFormError("")
            const detail = await getCmsUserById(user.id)
            setSelectedUser(detail)
            setFormValues(mapUserToFormValues(detail))
            setConfirmPassword("")
            setNewPassword("")
            setConfirmNewPassword("")
            setViewMode("edit")
        } catch (error) {
            setNotice({
                type: "error",
                message: getErrorMessage(error, "No se pudo cargar el detalle del usuario."),
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    function returnToList() {
        if (isSubmitting) return
        resetFormState()
        setViewMode("list")
    }

    function validateForm() {
        if (!formValues.firstName.trim()) return "Completa el nombre."
        if (!formValues.email.trim()) return "Completa el correo electrónico."
        if (!/^\S+@\S+\.\S+$/.test(formValues.email.trim())) {
            return "Ingresa un correo electrónico válido."
        }
        if (!formValues.username.trim()) return "Completa el nombre de usuario."
        if (formValues.roleIds.length === 0) {
            return "Selecciona al menos un rol para el usuario."
        }

        if (viewMode === "create") {
            if (formValues.password.length < 8) {
                return "La contraseña debe tener al menos 8 caracteres."
            }
            if (formValues.password !== confirmPassword) {
                return "Las contraseñas no coinciden."
            }
        }

        if (viewMode === "edit" && (newPassword || confirmNewPassword)) {
            if (newPassword.length < 8) {
                return "La nueva contraseña debe tener al menos 8 caracteres."
            }
            if (newPassword !== confirmNewPassword) {
                return "Las nuevas contraseñas no coinciden."
            }
        }

        return ""
    }

    async function submitForm() {
        const validationMessage = validateForm()
        if (validationMessage) {
            setFormError(validationMessage)
            return
        }

        try {
            setIsSubmitting(true)
            setFormError("")

            if (viewMode === "create") {
                await createCmsUser(formValues)
                await loadUsers()
                resetFormState()
                setViewMode("list")
                setNotice({ type: "success", message: "Usuario creado correctamente." })
                return
            }

            if (viewMode === "edit" && selectedUser) {
                await updateCmsUser(selectedUser.id, formValues)

                if (newPassword) {
                    await updateCmsUserPassword(selectedUser.id, newPassword)
                }

                await loadUsers()
                resetFormState()
                setViewMode("list")
                setNotice({
                    type: "success",
                    message: newPassword
                        ? "Usuario y contraseña actualizados correctamente."
                        : "Usuario actualizado correctamente.",
                })
            }
        } catch (error) {
            setFormError(getErrorMessage(error, "No se pudo guardar el usuario."))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function confirmStatusChange() {
        if (!statusUser) return
        const nextActive = !statusUser.isActive

        try {
            setIsSubmitting(true)
            await updateCmsUserStatus(statusUser.id, nextActive)
            setStatusUser(null)
            await loadUsers()
            setNotice({
                type: "success",
                message: nextActive
                    ? "Usuario activado correctamente."
                    : "Usuario desactivado correctamente.",
            })
        } catch (error) {
            setNotice({
                type: "error",
                message: getErrorMessage(error, "No se pudo cambiar el estado del usuario."),
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    async function confirmDelete() {
        if (!deleteUser) return

        try {
            setIsSubmitting(true)
            await deleteCmsUser(deleteUser.id)
            setDeleteUser(null)
            await loadUsers()
            setNotice({ type: "success", message: "Usuario eliminado correctamente." })
        } catch (error) {
            setNotice({
                type: "error",
                message: getErrorMessage(error, "No se pudo eliminar el usuario."),
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    return useMemo(
        () => ({
            users,
            roles,
            filters,
            searchInput,
            setSearchInput,
            page,
            setPage,
            pageSize,
            totalElements,
            totalPages,
            currentPage,
            firstResult,
            lastResult,
            isLoading,
            isSubmitting,
            notice,
            setNotice,
            viewMode,
            formValues,
            setFormValues,
            formError,
            confirmPassword,
            setConfirmPassword,
            newPassword,
            setNewPassword,
            confirmNewPassword,
            setConfirmNewPassword,
            statusUser,
            setStatusUser,
            deleteUser,
            setDeleteUser,
            applySearch,
            changeStatusFilter,
            clearFilters,
            changePageSize,
            openCreatePage,
            openEditPage,
            returnToList,
            submitForm,
            confirmStatusChange,
            confirmDelete,
        }),
        [
            users,
            roles,
            filters,
            searchInput,
            page,
            pageSize,
            totalElements,
            totalPages,
            currentPage,
            firstResult,
            lastResult,
            isLoading,
            isSubmitting,
            notice,
            viewMode,
            formValues,
            formError,
            confirmPassword,
            newPassword,
            confirmNewPassword,
            statusUser,
            deleteUser,
        ],
    )
}
