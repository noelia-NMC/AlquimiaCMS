import { AlertTriangle, X } from "lucide-react"

interface TypeGroupsDeleteModalProps {
    isOpen: boolean
    title: string
    description: string
    confirmLabel?: string
    cancelLabel?: string
    isDeleting?: boolean
    onConfirm: () => void
    onCancel: () => void
}

export function TypeGroupsDeleteModal({
    isOpen,
    title,
    description,
    confirmLabel = "Eliminar",
    cancelLabel = "Cancelar",
    isDeleting = false,
    onConfirm,
    onCancel,
}: TypeGroupsDeleteModalProps) {
    if (!isOpen) {
        return null
    }

    return (
        <div className="fixed inset-0 z-90 flex items-center justify-center bg-alquimia-black/45 px-4">
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <div className="flex items-start justify-between gap-4 border-b border-alquimia-border px-6 py-5">
                    <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-alquimia-danger/10 text-alquimia-danger">
                            <AlertTriangle className="h-5 w-5" />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-alquimia-black">
                                {title}
                            </h2>

                            <p className="mt-1 text-sm font-semibold leading-6 text-alquimia-black">
                                {description}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-alquimia-black transition hover:bg-alquimia-cream/50 disabled:cursor-not-allowed disabled:opacity-60"
                        aria-label="Cerrar modal"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="flex flex-col-reverse gap-3 px-6 py-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {cancelLabel}
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-danger px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isDeleting ? "Eliminando..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}