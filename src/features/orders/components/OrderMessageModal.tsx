import { CheckCircle2, XCircle } from "lucide-react"
import { useEffect } from "react"

interface OrderMessageModalProps {
    isOpen: boolean
    type: "success" | "error"
    title: string
    message: string
    onClose: () => void
}

export function OrderMessageModal({
    isOpen,
    type,
    title,
    message,
    onClose,
}: OrderMessageModalProps) {
    useEffect(() => {
        if (!isOpen) return

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
            }
        }

        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [isOpen, onClose])

    if (!isOpen) return null

    const isSuccess = type === "success"

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-alquimia-black/35 px-4">
            <section
                aria-label={title}
                className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl"
            >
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
                    {isSuccess
                        ? "Acción completada"
                        : "No se pudo completar"}
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    {message}
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </section>
        </div>
    )
}
