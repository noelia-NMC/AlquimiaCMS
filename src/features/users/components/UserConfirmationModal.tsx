import { AlertTriangle } from "lucide-react"

interface UserConfirmationModalProps {
    isOpen: boolean
    title: string
    message: string
    confirmLabel: string
    isSubmitting: boolean
    tone?: "danger" | "warning"
    onClose: () => void
    onConfirm: () => void
}

export function UserConfirmationModal({
    isOpen,
    title,
    message,
    confirmLabel,
    isSubmitting,
    tone = "warning",
    onClose,
    onConfirm,
}: UserConfirmationModalProps) {
    if (!isOpen) return null

    const isDanger = tone === "danger"

    return (
        <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-alquimia-black/45 px-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-confirmation-title"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isSubmitting) {
                    onClose()
                }
            }}
        >
            <section className="w-full max-w-md overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <div className="flex items-start gap-4 border-b border-alquimia-border px-6 py-5">
                    <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                            isDanger
                                ? "bg-alquimia-danger/10 text-alquimia-danger"
                                : "bg-amber-50 text-amber-700"
                        }`}
                    >
                        <AlertTriangle size={20} />
                    </div>

                    <div>
                        <h2
                            id="user-confirmation-title"
                            className="text-lg font-bold text-alquimia-black"
                        >
                            {title}
                        </h2>
                        <p className="mt-2 text-sm font-medium leading-6 text-alquimia-muted">
                            {message}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col-reverse gap-3 px-6 py-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/30 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSubmitting}
                        className={`inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-bold text-alquimia-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            isDanger
                                ? "bg-alquimia-danger hover:brightness-95"
                                : "bg-alquimia-black hover:bg-alquimia-black/90"
                        }`}
                    >
                        {isSubmitting ? "Procesando..." : confirmLabel}
                    </button>
                </div>
            </section>
        </div>
    )
}