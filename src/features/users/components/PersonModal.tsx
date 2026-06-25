import { X } from "lucide-react"
import type { PersonFormValues } from "../types/user.types"

interface PersonModalProps {
    isOpen: boolean
    mode: "create" | "edit"
    values: PersonFormValues
    isSubmitting?: boolean
    onChange: (values: PersonFormValues) => void
    onSubmit: () => void
    onCancel: () => void
}

export function PersonModal({
    isOpen,
    mode,
    values,
    isSubmitting = false,
    onChange,
    onSubmit,
    onCancel,
}: PersonModalProps) {
    if (!isOpen) {
        return null
    }

    const title = mode === "create" ? "Crear persona" : "Editar persona"
    const submitLabel = mode === "create" ? "Crear persona" : "Guardar persona"

    return (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-alquimia-black/45 px-4">
            <section className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <div className="flex items-start justify-between gap-4 border-b border-alquimia-border px-6 py-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.28em] text-alquimia-muted">
                            Datos personales
                        </p>

                        <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                            {title}
                        </h2>

                        <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                            Registra la información de la persona. Después podrás
                            crearle un usuario de acceso al CMS.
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
                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Nombre<span className="text-alquimia-danger">*</span>
                            </span>

                            <input
                                value={values.firstName}
                                onChange={(event) =>
                                    onChange({
                                        ...values,
                                        firstName: event.target.value,
                                    })
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder="Ej. Ana"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Apellido<span className="text-alquimia-danger">*</span>
                            </span>

                            <input
                                value={values.lastName}
                                onChange={(event) =>
                                    onChange({
                                        ...values,
                                        lastName: event.target.value,
                                    })
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder="Ej. Pérez"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Correo electrónico<span className="text-alquimia-danger">*</span>
                            </span>

                            <input
                                type="email"
                                value={values.email}
                                onChange={(event) =>
                                    onChange({
                                        ...values,
                                        email: event.target.value,
                                    })
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder="ana.perez@alquimia.io"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Teléfono<span className="text-alquimia-danger">*</span>
                            </span>

                            <input
                                value={values.phone}
                                onChange={(event) =>
                                    onChange({
                                        ...values,
                                        phone: event.target.value,
                                    })
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder="+591 70000000"
                            />
                        </label>

                        <label className="block md:col-span-2">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Fecha de nacimiento<span className="text-alquimia-danger">*</span>
                            </span>

                            <input
                                type="date"
                                value={values.birthDate}
                                onChange={(event) =>
                                    onChange({
                                        ...values,
                                        birthDate: event.target.value,
                                    })
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            />
                        </label>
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
                            {isSubmitting ? "Guardando..." : submitLabel}
                        </button>
                    </div>
                </div>
            </section>
        </div>
    )
}
