import { useCallback, useEffect, useMemo, useState } from "react"
import { getVisibleCmsMenus } from "../../../config/accessMenuVisibility"
import {
    assignMenusToRole,
    createEmptyRoleFormValues,
    createRole,
    deleteRole,
    getActiveMenusEnsuringRoles,
    getRoleById,
    getRoles,
    mapRoleToFormValues,
    updateRole,
} from "../services/rolesService"
import type {
    CmsMenu,
    CmsRole,
    RoleFilters,
    RoleFormValues,
} from "../types/role.types"
import { getRolesErrorMessage } from "../utils/rolesApiHelpers"

interface Notice {
    type: "success" | "error"
    message: string
}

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

export function useRolesManagement() {
    const [roles, setRoles] = useState<CmsRole[]>([])
    const [menus, setMenus] = useState<CmsMenu[]>([])
    const [selectedRole, setSelectedRole] = useState<CmsRole | null>(null)
    const [selectedMenuIds, setSelectedMenuIds] = useState<string[]>([])

    const [filters, setFilters] = useState<RoleFilters>({
        search: "",
        isSystem: "all",
    })
    const [searchInput, setSearchInput] = useState("")
    const [page, setPage] = useState(0)
    const [pageSize, setPageSize] = useState(10)
    const [totalElements, setTotalElements] = useState(0)
    const [totalPages, setTotalPages] = useState(1)

    const [isLoading, setIsLoading] = useState(true)
    const [isDetailLoading, setIsDetailLoading] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSavingMenus, setIsSavingMenus] = useState(false)

    const [formMode, setFormMode] = useState<"create" | "edit">("create")
    const [formValues, setFormValues] = useState<RoleFormValues>(
        createEmptyRoleFormValues(),
    )
    const [roleToEdit, setRoleToEdit] = useState<CmsRole | null>(null)
    const [roleToDelete, setRoleToDelete] = useState<CmsRole | null>(null)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [formError, setFormError] = useState("")
    const [detailError, setDetailError] = useState("")
    const [notice, setNotice] = useState<Notice | null>(null)

    const loadRoles = useCallback(async () => {
        try {
            setIsLoading(true)
            setDetailError("")

            const data = await getRoles({
                search: filters.search || undefined,
                isSystem:
                    filters.isSystem === "all"
                        ? undefined
                        : filters.isSystem === "true",
                page,
                size: pageSize,
                sortBy: "name",
                sortDir: "asc",
            })

            setRoles(data.items)
            setTotalElements(data.totalElements)
            setTotalPages(data.totalPages)

            if (page >= data.totalPages && page > 0) {
                setPage(Math.max(0, data.totalPages - 1))
            }
        } catch (error) {
            setRoles([])
            setTotalElements(0)
            setTotalPages(1)
            setNotice({
                type: "error",
                message: getRolesErrorMessage(
                    error,
                    "No se pudo cargar la lista de roles.",
                ),
            })
        } finally {
            setIsLoading(false)
        }
    }, [filters, page, pageSize])

    useEffect(() => {
        void loadRoles()
    }, [loadRoles])

    useEffect(() => {
        if (!notice) {
            return
        }

        const timeoutId = window.setTimeout(() => setNotice(null), 4000)
        return () => window.clearTimeout(timeoutId)
    }, [notice])

    const currentPage = page + 1
    const firstResult = totalElements === 0 ? 0 : page * pageSize + 1
    const lastResult = Math.min((page + 1) * pageSize, totalElements)

    const sections = useMemo(
        () => Array.from(new Set(menus.map((menu) => menu.section || "Otros"))),
        [menus],
    )

    function applySearch() {
        setFilters((current) => ({ ...current, search: searchInput.trim() }))
        setPage(0)
    }

    function clearFilters() {
        setSearchInput("")
        setFilters({ search: "", isSystem: "all" })
        setPage(0)
    }

    function changeSystemFilter(value: RoleFilters["isSystem"]) {
        setFilters((current) => ({ ...current, isSystem: value }))
        setPage(0)
    }

    function changePageSize(value: number) {
        setPageSize(value)
        setPage(0)
    }

    function openCreateForm() {
        setFormMode("create")
        setRoleToEdit(null)
        setFormValues(createEmptyRoleFormValues())
        setFormError("")
        setIsFormOpen(true)
    }

    function openEditForm(role: CmsRole) {
        if (isProtectedRole(role)) {
            setNotice({
                type: "error",
                message: "Los roles del sistema no se pueden editar.",
            })
            return
        }

        setFormMode("edit")
        setRoleToEdit(role)
        setFormValues(mapRoleToFormValues(role))
        setFormError("")
        setIsFormOpen(true)
    }

    function closeForm() {
        if (isSubmitting) {
            return
        }

        setIsFormOpen(false)
        setRoleToEdit(null)
        setFormValues(createEmptyRoleFormValues())
        setFormError("")
    }

    async function submitForm() {
        if (!formValues.name.trim()) {
            setFormError("Completa el nombre del rol.")
            return
        }

        const normalizedValues: RoleFormValues = {
            ...formValues,
            code:
                formMode === "create"
                    ? normalizeRoleCode(formValues.name)
                    : formValues.code.trim(),
        }

        if (!normalizedValues.code) {
            setFormError("No se pudo generar el código del rol.")
            return
        }

        try {
            setIsSubmitting(true)
            setFormError("")

            if (formMode === "edit" && roleToEdit) {
                await updateRole(roleToEdit.id, normalizedValues)
                setNotice({
                    type: "success",
                    message: "Rol actualizado correctamente.",
                })
            } else {
                await createRole(normalizedValues)
                setNotice({
                    type: "success",
                    message: "Rol creado correctamente.",
                })
            }

            setIsFormOpen(false)
            setRoleToEdit(null)
            setFormValues(createEmptyRoleFormValues())
            setFormError("")
            await loadRoles()
        } catch (error) {
            setFormError(
                getRolesErrorMessage(error, "No se pudo guardar el rol."),
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    async function confirmDelete() {
        if (!roleToDelete) {
            return
        }

        if (isProtectedRole(roleToDelete)) {
            setRoleToDelete(null)
            setNotice({
                type: "error",
                message: "Los roles del sistema no se pueden eliminar.",
            })
            return
        }

        try {
            setIsSubmitting(true)
            await deleteRole(roleToDelete.id)
            setRoleToDelete(null)
            setNotice({
                type: "success",
                message: "Rol eliminado correctamente.",
            })
            await loadRoles()
        } catch (error) {
            setNotice({
                type: "error",
                message: getRolesErrorMessage(
                    error,
                    "No se pudo eliminar el rol.",
                ),
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    async function openRoleMenus(role: CmsRole) {
        try {
            setSelectedRole(role)
            setIsDetailLoading(true)
            setDetailError("")

            const [roleDetail, availableMenus] = await Promise.all([
                getRoleById(role.id),
                getActiveMenusEnsuringRoles(),
            ])

            const visibleMenus = getVisibleCmsMenus(availableMenus)
            const visibleMenuIds = new Set(visibleMenus.map((menu) => menu.id))

            setSelectedRole(roleDetail)
            setMenus(visibleMenus)
            setSelectedMenuIds(
                roleDetail.menus
                    .filter((menu) => visibleMenuIds.has(menu.id))
                    .map((menu) => menu.id),
            )
        } catch (error) {
            setDetailError(
                getRolesErrorMessage(
                    error,
                    "No se pudieron cargar los accesos del rol.",
                ),
            )
        } finally {
            setIsDetailLoading(false)
        }
    }

    function closeRoleMenus() {
        setSelectedRole(null)
        setMenus([])
        setSelectedMenuIds([])
        setDetailError("")
    }

    function toggleMenu(menuId: string) {
        setSelectedMenuIds((current) =>
            current.includes(menuId)
                ? current.filter((id) => id !== menuId)
                : [...current, menuId],
        )
    }

    function toggleSection(section: string) {
        const sectionMenuIds = menus
            .filter((menu) => (menu.section || "Otros") === section)
            .map((menu) => menu.id)
        const allSelected = sectionMenuIds.every((id) =>
            selectedMenuIds.includes(id),
        )

        setSelectedMenuIds((current) => {
            if (allSelected) {
                return current.filter((id) => !sectionMenuIds.includes(id))
            }

            return Array.from(new Set([...current, ...sectionMenuIds]))
        })
    }

    async function saveRoleMenus() {
        if (!selectedRole) {
            return
        }

        try {
            setIsSavingMenus(true)
            setDetailError("")
            const updatedRole = await assignMenusToRole(
                selectedRole.id,
                selectedMenuIds,
            )
            const visibleUpdatedMenus = getVisibleCmsMenus(updatedRole.menus)
            const visibleUpdatedMenuIds = new Set(
                visibleUpdatedMenus.map((menu) => menu.id),
            )

            setSelectedRole({
                ...updatedRole,
                menus: visibleUpdatedMenus,
            })
            setSelectedMenuIds(
                updatedRole.menus
                    .filter((menu) => visibleUpdatedMenuIds.has(menu.id))
                    .map((menu) => menu.id),
            )
            await loadRoles()
            closeRoleMenus()
            setNotice({
                type: "success",
                message: "Accesos del rol guardados correctamente.",
            })
        } catch (error) {
            setDetailError(
                getRolesErrorMessage(
                    error,
                    "No se pudieron guardar los accesos del rol.",
                ),
            )
        } finally {
            setIsSavingMenus(false)
        }
    }

    return {
        roles,
        menus,
        selectedRole,
        selectedMenuIds,
        filters,
        searchInput,
        page,
        pageSize,
        totalElements,
        totalPages,
        currentPage,
        firstResult,
        lastResult,
        sections,
        isLoading,
        isDetailLoading,
        isSubmitting,
        isSavingMenus,
        formMode,
        formValues,
        roleToEdit,
        roleToDelete,
        isFormOpen,
        formError,
        detailError,
        notice,
        setSearchInput,
        setPage,
        setFormValues,
        setRoleToDelete,
        setNotice,
        applySearch,
        clearFilters,
        changeSystemFilter,
        changePageSize,
        openCreateForm,
        openEditForm,
        closeForm,
        submitForm,
        confirmDelete,
        openRoleMenus,
        closeRoleMenus,
        toggleMenu,
        toggleSection,
        saveRoleMenus,
    }
}