import { X } from "lucide-react"
import {
    useEffect,
    useRef,
    useState,
} from "react"
import type { OrderRecord } from "../types/order.types"

interface OrderDenyModalProps {
    isOpen: boolean
    order: OrderRecord | null
    onClose: () => void
    onConfirm: (reason: string) => Promise<void>
}

export function OrderDenyModal({
    isOpen,
    order,
    onClose,
    onConfirm,
}: OrderDenyModalProps) {
    const isSubmittingRef = useRef(false)

    const [reason, setReason] = useState("")
    const [error, setError] = useState("")
    const [isSubmitting, setIsSubmitting] =
        useState(false)

    useEffect(() => {
        if (!isOpen) return

        setReason("")
        setError("")
        setIsSubmitting(false)
        isSubmittingRef.current = false

        const previousOverflow =
            document.body.style.overflow

        function handleKeyDown(event: KeyboardEvent) {
            if (
                event.key === "Escape" &&
                !isSubmittingRef.current
            ) {
                onClose()
            }
        }

        document.body.style.overflow = "hidden"
        document.addEventListener(
            "keydown",
            handleKeyDown,
        )

        return () => {
            document.body.style.overflow =
                previousOverflow

            document.removeEventListener(
                "keydown",
                handleKeyDown,
            )
        }
    }, [isOpen, onClose])

    if (!isOpen || !order) return null

    async function handleConfirm() {
        const cleanReason = reason.trim()

        if (!cleanReason) {
            setError(
                "Ingresa el motivo por el que se denegará el pedido.",
            )
            return
        }

        if (isSubmittingRef.current) {
            return
        }

        try {
            isSubmittingRef.current = true
            setIsSubmitting(true)
            setError("")

            await onConfirm(cleanReason)
        } catch {
            setError(
                "No se pudo denegar el pedido. Inténtalo nuevamente.",
            )
        } finally {
            isSubmittingRef.current = false
            setIsSubmitting(false)
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/40 px-4 py-6"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !isSubmitting
                ) {
                    onClose()
                }
            }}
        >
            <section className="flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-alquimia-white shadow-xl">
                <header className="flex items-start justify-between gap-4 border-b border-alquimia-border p-6">
                    <div>
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-alquimia-black">
                            Pedido {order.orderNumber}
                        </p>

                        <h2 className="text-2xl font-semibold text-alquimia-black">
                            Denegar pedido
                        </h2>

                        <p className="mt-2 text-sm text-alquimia-gray">
                            El motivo podrá mostrarse al
                            cliente desde la aplicación o el
                            sitio web.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Cerrar"
                        className="rounded-xl p-2 text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="overflow-y-auto p-6">
                    <label className="block">
                        <span className="mb-2 block text-sm font-medium text-alquimia-black">
                            Motivo del rechazo*
                        </span>

                        <textarea
                            value={reason}
                            onChange={(event) => {
                                setReason(event.target.value)
                                setError("")
                            }}
                            disabled={isSubmitting}
                            rows={4}
                            placeholder="Ejemplo: uno de los productos está agotado."
                            className={`w-full resize-none rounded-xl border bg-alquimia-white px-4 py-3 text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray disabled:cursor-not-allowed disabled:opacity-60 ${
                                error
                                    ? "border-alquimia-danger"
                                    : "border-alquimia-border"
                            }`}
                        />

                        {error ? (
                            <span className="mt-2 block text-xs text-alquimia-danger">
                                {error}
                            </span>
                        ) : null}
                    </label>
                </div>

                <footer className="flex flex-col-reverse gap-3 border-t border-alquimia-border p-6 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="h-11 rounded-xl border border-alquimia-border px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            void handleConfirm()
                        }
                        disabled={isSubmitting}
                        className="h-11 rounded-xl bg-alquimia-danger px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-danger/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting
                            ? "Denegando..."
                            : "Denegar pedido"}
                    </button>
                </footer>
            </section>
        </div>
    )
}