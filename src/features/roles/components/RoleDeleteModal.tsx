import { AlertTriangle } from "lucide-react"
import type { CmsRole } from "../types/role.types"

interface RoleDeleteModalProps {
    role: CmsRole | null
    isSubmitting: boolean
    onCancel: () => void
    onConfirm: () => void
}

export function RoleDeleteModal({
    role,
    isSubmitting,
    onCancel,
    onConfirm,
}: RoleDeleteModalProps) {
    if (!role) {
        return null
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/45 px-4">
            <section className="w-full max-w-md overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <div className="flex items-start gap-4 border-b border-alquimia-border px-6 py-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-alquimia-danger/10 text-alquimia-danger">
                        <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-alquimia-black">
                            Eliminar rol
                        </h2>
                        <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                            ¿Seguro que deseas eliminar el rol “{role.name}”? Esta acción no se puede deshacer.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col-reverse gap-3 px-6 py-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:opacity-60"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSubmitting}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-danger px-5 text-sm font-bold text-alquimia-white transition hover:brightness-95 disabled:opacity-60"
                    >
                        {isSubmitting ? "Eliminando..." : "Eliminar rol"}
                    </button>
                </div>
            </section>
        </div>
    )
}
