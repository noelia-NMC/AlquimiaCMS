import { LockKeyhole, Save, ShieldCheck, X } from "lucide-react"
import type { CmsRole, RoleFormValues } from "../types/role.types"

interface RoleFormModalProps {
    isOpen: boolean
    mode: "create" | "edit"
    values: RoleFormValues
    currentRole?: CmsRole | null
    isSubmitting: boolean
    errorMessage: string
    onChange: (values: RoleFormValues) => void
    onClose: () => void
    onSubmit: () => void
}

export function RoleFormModal({
    isOpen,
    mode,
    values,
    currentRole,
    isSubmitting,
    errorMessage,
    onChange,
    onClose,
    onSubmit,
}: RoleFormModalProps) {
    if (!isOpen) {
        return null
    }

    const isSystemRole = Boolean(currentRole?.isSystem)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/45 px-4 py-6">
            <section className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <header className="flex items-start justify-between gap-4 border-b border-alquimia-border px-6 py-5">
                    <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-alquimia-cream text-alquimia-black">
                            <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-alquimia-black">
                                {mode === "create" ? "Crear rol" : "Editar datos del rol"}
                            </h2>
                            <p className="mt-1 text-sm text-alquimia-muted">
                                Define el nombre y la descripción del rol. El código se administra automáticamente.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-50"
                        aria-label="Cerrar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="space-y-5 px-6 py-6">
                    {errorMessage ? (
                        <div className="rounded-xl border border-alquimia-danger/25 bg-alquimia-danger/5 px-4 py-3 text-sm font-semibold text-alquimia-danger">
                            {errorMessage}
                        </div>
                    ) : null}

                    {mode === "edit" ? (
                        <div className="rounded-xl border border-alquimia-border bg-alquimia-soft px-4 py-3.5">
                            <div className="flex items-start gap-3">
                                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-alquimia-white text-alquimia-black">
                                    {isSystemRole ? (
                                        <LockKeyhole size={15} />
                                    ) : (
                                        <ShieldCheck size={15} />
                                    )}
                                </span>
                                <div>
                                    <p className="text-[13px] font-semibold text-alquimia-black">
                                        Tipo: {isSystemRole ? "Rol del sistema" : "Rol personalizado"}
                                    </p>
                                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                                        {isSystemRole
                                            ? "Este rol está protegido y no puede eliminarse."
                                            : "Este rol puede editarse o eliminarse."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    <label className="block">
                        <span className="mb-2 block text-sm font-bold text-alquimia-black">
                            Nombre del rol
                        </span>
                        <input
                            value={values.name}
                            onChange={(event) => {
                                const name = event.target.value
                                const generatedCode =
                                    mode === "create"
                                        ? name
                                              .normalize("NFD")
                                              .replace(/[\u0300-\u036f]/g, "")
                                              .trim()
                                              .toUpperCase()
                                              .replace(/[^A-Z0-9]+/g, "_")
                                              .replace(/^_+|_+$/g, "")
                                        : values.code

                                onChange({
                                    ...values,
                                    name,
                                    code: generatedCode,
                                })
                            }}
                            placeholder="Ej. Encargado de pedidos"
                            maxLength={50}
                            className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        />
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-sm font-bold text-alquimia-black">
                            Código
                        </span>
                        <input
                            value={values.code}
                            readOnly
                            aria-readonly="true"
                            placeholder="ENCARGADO_DE_PEDIDOS"
                            maxLength={50}
                            className="h-11 w-full cursor-not-allowed rounded-xl border border-alquimia-border bg-alquimia-soft px-4 font-mono text-sm uppercase text-alquimia-black outline-none"
                        />
                        <span className="mt-2 block text-xs leading-5 text-alquimia-muted">
                            {mode === "create"
                                ? "El código se genera automáticamente a partir del nombre."
                                : "El código del rol no puede modificarse."}
                        </span>
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-sm font-bold text-alquimia-black">
                            Descripción
                        </span>
                        <textarea
                            value={values.description}
                            onChange={(event) =>
                                onChange({
                                    ...values,
                                    description: event.target.value,
                                })
                            }
                            placeholder="Describe qué tareas tendrá este rol."
                            maxLength={255}
                            rows={4}
                            className="w-full resize-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3 text-sm leading-6 text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        />
                        <span className="mt-1 block text-right text-xs text-alquimia-muted">
                            {values.description.length}/255
                        </span>
                    </label>
                </div>

                <footer className="flex flex-col-reverse gap-3 border-t border-alquimia-border px-6 py-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={onSubmit}
                        disabled={isSubmitting}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Save className="h-4 w-4" />
                        {isSubmitting
                            ? "Guardando..."
                            : mode === "create"
                              ? "Crear rol"
                              : "Guardar cambios"}
                    </button>
                </footer>
            </section>
        </div>
    )
}