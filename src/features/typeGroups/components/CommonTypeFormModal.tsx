import { X } from "lucide-react"
import type { CommonTypeFormValues } from "../types/typeGroup.types"
import { normalizeCodeInput } from "../utils/typeGroupApiHelpers"

interface CommonTypeFormModalProps {
    isOpen: boolean
    title: string
    description: string
    submitLabel: string
    values: CommonTypeFormValues
    isSubmitting?: boolean
    onChange: (values: CommonTypeFormValues) => void
    onSubmit: () => void
    onCancel: () => void
}

export function CommonTypeFormModal({
    isOpen,
    title,
    description,
    submitLabel,
    values,
    isSubmitting = false,
    onChange,
    onSubmit,
    onCancel,
}: CommonTypeFormModalProps) {
    if (!isOpen) {
        return null
    }

    return (
        <div className="fixed inset-0 z-90 flex items-center justify-center bg-alquimia-black/45 px-4">
            <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <div className="flex items-start justify-between gap-4 border-b border-alquimia-border px-6 py-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-alquimia-muted">
                            Type Groups
                        </p>

                        <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                            {title}
                        </h2>

                        <p className="mt-1 text-sm font-semibold leading-6 text-alquimia-black">
                            {description}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Cerrar"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <form
                    onSubmit={(event) => {
                        event.preventDefault()
                        onSubmit()
                    }}
                    className="space-y-5 px-6 py-5"
                >
                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Code<span className="text-alquimia-danger">*</span>
                            </span>

                            <input
                                value={values.code}
                                onChange={(event) =>
                                    onChange({
                                        ...values,
                                        code: normalizeCodeInput(
                                            event.target.value,
                                        ),
                                    })
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                placeholder="GRID"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Display order
                            </span>

                            <input
                                type="number"
                                value={values.displayOrder}
                                onChange={(event) =>
                                    onChange({
                                        ...values,
                                        displayOrder: Number(event.target.value),
                                    })
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            />
                        </label>
                    </div>

                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Description<span className="text-alquimia-danger">*</span>
                        </span>

                        <textarea
                            value={values.description}
                            onChange={(event) =>
                                onChange({
                                    ...values,
                                    description: event.target.value,
                                })
                            }
                            rows={4}
                            className="w-full resize-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            placeholder="Contenido de texto"
                        />
                    </label>

                    <label className="flex h-12 items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4">
                        <input
                            type="checkbox"
                            checked={values.isActive}
                            onChange={(event) =>
                                onChange({
                                    ...values,
                                    isActive: event.target.checked,
                                })
                            }
                            className="h-4 w-4 accent-alquimia-black"
                        />

                        <span className="text-sm font-bold text-alquimia-black">
                            Tipo activo
                        </span>
                    </label>

                    <div className="flex flex-col-reverse gap-3 border-t border-alquimia-border pt-5 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isSubmitting}
                            className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? "Guardando..." : submitLabel}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}