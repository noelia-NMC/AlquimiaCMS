import { CheckCircle2, FilterX, Plus, Search, XCircle } from "lucide-react"
import { RoleDeleteModal } from "../components/RoleDeleteModal"
import { RoleFormModal } from "../components/RoleFormModal"
import { RoleMenusView } from "../components/RoleMenusView"
import { RolesPagination } from "../components/RolesPagination"
import { RolesTable } from "../components/RolesTable"
import { useRolesManagement } from "../hooks/useRolesManagement"

interface RoleNoticeModalProps {
    notice: { type: "success" | "error"; message: string } | null
    onClose: () => void
}

function RoleNoticeModal({ notice, onClose }: RoleNoticeModalProps) {
    if (!notice) {
        return null
    }

    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                        isSuccess
                            ? "bg-alquimia-success/10 text-alquimia-success"
                            : "bg-alquimia-danger/10 text-alquimia-danger"
                    }`}
                >
                    {isSuccess ? (
                        <CheckCircle2 size={26} />
                    ) : (
                        <XCircle size={26} />
                    )}
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    {isSuccess ? "Acción completada" : "No se pudo completar"}
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    {notice.message}
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </div>
        </div>
    )
}

export function RolesPage() {
    const rolesManagement = useRolesManagement()

    return (
        <>
            <RoleNoticeModal
                notice={rolesManagement.notice}
                onClose={() => rolesManagement.setNotice(null)}
            />

            {rolesManagement.selectedRole ? (
                <RoleMenusView
                    role={rolesManagement.selectedRole}
                    menus={rolesManagement.menus}
                    selectedMenuIds={rolesManagement.selectedMenuIds}
                    isLoading={rolesManagement.isDetailLoading}
                    isSaving={rolesManagement.isSavingMenus}
                    errorMessage={rolesManagement.detailError}
                    onBack={rolesManagement.closeRoleMenus}
                    onToggleMenu={rolesManagement.toggleMenu}
                    onToggleSection={rolesManagement.toggleSection}
                    onSave={() => void rolesManagement.saveRoleMenus()}
                />
            ) : (
                <section className="space-y-7 font-alquimia-sans">
                    <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <p className="text-[13px] font-semibold text-alquimia-black">
                                Roles / Listado
                            </p>
                            <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                                Roles
                            </h1>
                        </div>

                        <button
                            type="button"
                            onClick={rolesManagement.openCreateForm}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90"
                        >
                            <Plus size={16} />
                            Crear rol
                        </button>
                    </header>

                    <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                        <div className="flex flex-col gap-3 border-b border-alquimia-border p-5 xl:flex-row xl:items-end xl:justify-between">
                            <label className="block w-full xl:w-80">
                                <span className="mb-2 block text-[13px] font-semibold text-alquimia-black">
                                    Buscar rol
                                </span>
                                <div className="relative">
                                    <Search
                                        size={17}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-alquimia-black"
                                    />
                                    <input
                                        type="search"
                                        value={rolesManagement.searchInput}
                                        onChange={(event) =>
                                            rolesManagement.setSearchInput(
                                                event.target.value,
                                            )
                                        }
                                        onKeyDown={(event) => {
                                            if (event.key === "Enter") {
                                                rolesManagement.applySearch()
                                            }
                                        }}
                                        placeholder="Buscar por nombre o código"
                                        className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                    />
                                </div>
                            </label>

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                <label className="block w-full sm:w-56">
                                    <span className="mb-2 block text-[13px] font-semibold text-alquimia-black">
                                        Tipo de rol
                                    </span>
                                    <select
                                        value={rolesManagement.filters.isSystem}
                                        onChange={(event) =>
                                            rolesManagement.changeSystemFilter(
                                                event.target.value as
                                                    | "all"
                                                    | "true"
                                                    | "false",
                                            )
                                        }
                                        className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-black"
                                    >
                                        <option value="all">Todos los roles</option>
                                        <option value="false">Personalizados</option>
                                        <option value="true">Del sistema</option>
                                    </select>
                                </label>

                                <button
                                    type="button"
                                    onClick={rolesManagement.clearFilters}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream"
                                >
                                    <FilterX size={15} />
                                    Limpiar filtros
                                </button>
                            </div>
                        </div>

                        <RolesTable
                            roles={rolesManagement.roles}
                            isLoading={rolesManagement.isLoading}
                            onView={(role) =>
                                void rolesManagement.openRoleMenus(role)
                            }
                            onEdit={rolesManagement.openEditForm}
                            onDelete={rolesManagement.setRoleToDelete}
                        />

                        <RolesPagination
                            firstResult={rolesManagement.firstResult}
                            lastResult={rolesManagement.lastResult}
                            totalResults={rolesManagement.totalElements}
                            currentPage={rolesManagement.currentPage}
                            totalPages={rolesManagement.totalPages}
                            pageSize={rolesManagement.pageSize}
                            onPageSizeChange={rolesManagement.changePageSize}
                            onPreviousPage={() =>
                                rolesManagement.setPage((current) =>
                                    Math.max(0, current - 1),
                                )
                            }
                            onNextPage={() =>
                                rolesManagement.setPage((current) =>
                                    Math.min(
                                        rolesManagement.totalPages - 1,
                                        current + 1,
                                    ),
                                )
                            }
                        />
                    </section>

                    <RoleFormModal
                        isOpen={rolesManagement.isFormOpen}
                        mode={rolesManagement.formMode}
                        values={rolesManagement.formValues}
                    currentRole={rolesManagement.roleToEdit}
                        isSubmitting={rolesManagement.isSubmitting}
                        errorMessage={rolesManagement.formError}
                        onChange={rolesManagement.setFormValues}
                        onClose={rolesManagement.closeForm}
                        onSubmit={() => void rolesManagement.submitForm()}
                    />

                    <RoleDeleteModal
                        role={rolesManagement.roleToDelete}
                        isSubmitting={rolesManagement.isSubmitting}
                        onCancel={() =>
                            rolesManagement.setRoleToDelete(null)
                        }
                        onConfirm={() =>
                            void rolesManagement.confirmDelete()
                        }
                    />
                </section>
            )}
        </>
    )
}