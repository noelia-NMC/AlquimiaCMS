import { AlertTriangle } from "lucide-react"

interface DeleteConfirmationModalProps {
    isOpen: boolean
    title: string
    description: string
    confirmLabel: string
    cancelLabel?: string
    isSubmitting?: boolean
    onConfirm: () => void
    onCancel: () => void
}

export function DeleteConfirmationModal({
    isOpen,
    title,
    description,
    confirmLabel,
    cancelLabel = "Cancelar",
    isSubmitting = false,
    onConfirm,
    onCancel,
}: DeleteConfirmationModalProps) {
    if (!isOpen) {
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
                            {title}
                        </h2>

                        <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col-reverse gap-3 px-6 py-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onCancel}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {cancelLabel}
                    </button>

                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onConfirm}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-danger px-5 text-sm font-bold text-alquimia-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? "Eliminando..." : confirmLabel}
                    </button>
                </div>
            </section>
        </div>
    )
}