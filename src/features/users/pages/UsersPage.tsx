import { CheckCircle2, FilterX, Plus, Search, XCircle } from "lucide-react"
import { UserConfirmationModal } from "../components/UserConfirmationModal"
import { UserFormView } from "../components/UserFormView"
import { UsersPagination } from "../components/UsersPagination"
import { UsersTable } from "../components/UsersTable"
import { useUsersManagement } from "../hooks/useUsersManagement"
import type { NoticeMessage } from "../types/user.types"

interface UserNoticeModalProps {
    notice: NoticeMessage | null
    onClose: () => void
}

function UserNoticeModal({ notice, onClose }: UserNoticeModalProps) {
    if (!notice) return null
    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-alquimia-black/45 px-4">
            <div className="w-full max-w-sm rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${isSuccess ? "bg-emerald-50 text-emerald-600" : "bg-alquimia-danger/10 text-alquimia-danger"}`}>
                    {isSuccess ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                </div>
                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    {isSuccess ? "Acción completada" : "No se pudo completar"}
                </h2>
                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">{notice.message}</p>
                <button type="button" onClick={onClose} className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90">
                    Aceptar
                </button>
            </div>
        </div>
    )
}

export function UsersPage() {
    const management = useUsersManagement()

    if (management.viewMode !== "list") {
        return (
            <>
                <UserNoticeModal notice={management.notice} onClose={() => management.setNotice(null)} />
                <UserFormView
                    mode={management.viewMode}
                    values={management.formValues}
                    roles={management.roles}
                    confirmPassword={management.confirmPassword}
                    newPassword={management.newPassword}
                    confirmNewPassword={management.confirmNewPassword}
                    isSubmitting={management.isSubmitting}
                    errorMessage={management.formError}
                    onChange={management.setFormValues}
                    onConfirmPasswordChange={management.setConfirmPassword}
                    onNewPasswordChange={management.setNewPassword}
                    onConfirmNewPasswordChange={management.setConfirmNewPassword}
                    onBack={management.returnToList}
                    onSubmit={() => void management.submitForm()}
                />
            </>
        )
    }

    return (
        <>
            <UserNoticeModal notice={management.notice} onClose={() => management.setNotice(null)} />

            <section className="space-y-7 font-alquimia-sans">
                <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                        <p className="text-[13px] font-semibold text-alquimia-black">Usuarios / Listado</p>
                        <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">Usuarios</h1>
                    </div>
                    <button type="button" onClick={management.openCreatePage} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90">
                        <Plus size={16} />
                        Crear usuario
                    </button>
                </header>

                <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-alquimia-border p-5 xl:flex-row xl:items-end xl:justify-between">
                        <label className="block w-full xl:w-80">
                            <span className="mb-2 block text-[13px] font-semibold text-alquimia-black">Buscar usuario</span>
                            <div className="relative">
                                <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-alquimia-black" />
                                <input
                                    type="search"
                                    value={management.searchInput}
                                    onChange={(event) => management.setSearchInput(event.target.value)}
                                    onKeyDown={(event) => {
                                        if (event.key === "Enter") management.applySearch()
                                    }}
                                    placeholder="Buscar por nombre, correo o usuario"
                                    className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                />
                            </div>
                        </label>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                            <label className="block w-full sm:w-56">
                                <span className="mb-2 block text-[13px] font-semibold text-alquimia-black">Estado</span>
                                <select
                                    value={management.filters.isActive}
                                    onChange={(event) => management.changeStatusFilter(event.target.value as "all" | "true" | "false")}
                                    className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-black"
                                >
                                    <option value="all">Todos los usuarios</option>
                                    <option value="true">Activos</option>
                                    <option value="false">Inactivos</option>
                                </select>
                            </label>
                            <button type="button" onClick={management.clearFilters} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream">
                                <FilterX size={15} />
                                Limpiar filtros
                            </button>
                        </div>
                    </div>

                    <UsersTable
                        users={management.users}
                        isLoading={management.isLoading}
                        onEdit={(user) => void management.openEditPage(user)}
                        onStatus={management.setStatusUser}
                        onDelete={management.setDeleteUser}
                    />

                    <UsersPagination
                        firstResult={management.firstResult}
                        lastResult={management.lastResult}
                        totalResults={management.totalElements}
                        currentPage={management.currentPage}
                        totalPages={management.totalPages}
                        pageSize={management.pageSize}
                        onPageSizeChange={management.changePageSize}
                        onPreviousPage={() => management.setPage((current) => Math.max(0, current - 1))}
                        onNextPage={() => management.setPage((current) => Math.min(management.totalPages - 1, current + 1))}
                    />
                </section>
            </section>

            <UserConfirmationModal
                isOpen={Boolean(management.statusUser)}
                title={management.statusUser?.isActive ? "Desactivar usuario" : "Activar usuario"}
                message={management.statusUser?.isActive ? "El usuario ya no podrá ingresar al CMS hasta que vuelva a ser activado." : "El usuario podrá volver a ingresar al CMS con sus roles asignados."}
                confirmLabel={management.statusUser?.isActive ? "Desactivar" : "Activar"}
                isSubmitting={management.isSubmitting}
                tone="warning"
                onClose={() => management.setStatusUser(null)}
                onConfirm={() => void management.confirmStatusChange()}
            />

            <UserConfirmationModal
                isOpen={Boolean(management.deleteUser)}
                title="Eliminar usuario"
                message="Esta acción eliminará el usuario administrativo. Verifica que ya no necesite acceso al CMS."
                confirmLabel="Eliminar"
                isSubmitting={management.isSubmitting}
                tone="danger"
                onClose={() => management.setDeleteUser(null)}
                onConfirm={() => void management.confirmDelete()}
            />
        </>
    )
}
