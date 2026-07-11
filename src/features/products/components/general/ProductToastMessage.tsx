import { CheckCircle2, X, XCircle } from "lucide-react"

interface ProductToastMessageProps {
    type: "success" | "error"
    message: string
    onClose?: () => void
}

export function ProductToastMessage({
    type,
    message,
    onClose,
}: ProductToastMessageProps) {
    if (!message) {
        return null
    }

    const isSuccess = type === "success"

    return (
        <div className="fixed right-5 top-5 z-50 w-[min(380px,calc(100vw-40px))] rounded-2xl border border-alquimia-border bg-alquimia-white p-4 shadow-2xl">
            <div className="flex items-start gap-3">
                <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        isSuccess
                            ? "bg-alquimia-success/10 text-alquimia-success"
                            : "bg-alquimia-danger/10 text-alquimia-danger"
                    }`}
                >
                    {isSuccess ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-alquimia-black">
                        {isSuccess ? "Acción completada" : "Revisa esta acción"}
                    </p>

                    <p className="mt-1 text-[13px] leading-5 text-alquimia-muted">
                        {message}
                    </p>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-alquimia-muted transition hover:bg-alquimia-cream hover:text-alquimia-black"
                    >
                        <X size={15} />
                    </button>
                )}
            </div>
        </div>
    )
}