import { CreditCard, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type {
    OrderPaymentStatus,
    OrderRecord,
} from "../types/order.types"

interface OrderPaymentStatusModalProps {
    isOpen: boolean
    order: OrderRecord | null
    onClose: () => void
    onConfirm: (
        paymentStatus: OrderPaymentStatus,
        internalNotes: string,
    ) => Promise<void>
}

const paymentStatuses: Array<{
    value: OrderPaymentStatus
    label: string
}> = [
    { value: "PENDING", label: "Pendiente" },
    { value: "PAID", label: "Pagado" },
    { value: "FAILED", label: "Fallido" },
    { value: "CANCELLED", label: "Cancelado" },
    { value: "REFUNDED", label: "Reembolsado" },
]

export function OrderPaymentStatusModal({
    isOpen,
    order,
    onClose,
    onConfirm,
}: OrderPaymentStatusModalProps) {
    const isSubmittingRef = useRef(false)
    const [paymentStatus, setPaymentStatus] =
        useState<OrderPaymentStatus>("PENDING")
    const [internalNotes, setInternalNotes] = useState("")
    const [error, setError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (!isOpen || !order) return

        setPaymentStatus(order.paymentStatus)
        setInternalNotes("")
        setError("")
        setIsSubmitting(false)
        isSubmittingRef.current = false

        const previousOverflow = document.body.style.overflow

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape" && !isSubmittingRef.current) {
                onClose()
            }
        }

        document.body.style.overflow = "hidden"
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [isOpen, onClose, order])

    if (!isOpen || !order) return null

    const currentOrder = order

    async function handleConfirm() {
        if (paymentStatus === currentOrder.paymentStatus) {
            setError("Selecciona un estado diferente al actual.")
            return
        }

        if (isSubmittingRef.current) return

        try {
            isSubmittingRef.current = true
            setIsSubmitting(true)
            setError("")
            await onConfirm(paymentStatus, internalNotes.trim())
        } catch {
            setError("No se pudo actualizar el estado del pago.")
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
                    <div className="flex items-start gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                            <CreditCard className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="text-xs uppercase tracking-[0.25em] text-alquimia-gray">
                                Pedido {currentOrder.orderNumber}
                            </p>
                            <h2 className="mt-1 text-2xl font-semibold text-alquimia-black">
                                Estado del pago
                            </h2>
                            <p className="mt-2 text-sm text-alquimia-gray">
                                Registra únicamente el estado confirmado por caja o por el proveedor de pago.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Cerrar"
                        className="rounded-xl p-2 text-alquimia-black transition hover:bg-alquimia-soft disabled:opacity-50"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="space-y-5 overflow-y-auto p-6">
                    <label className="block">
                        <span className="mb-2 block text-sm font-medium text-alquimia-black">
                            Nuevo estado*
                        </span>
                        <select
                            value={paymentStatus}
                            onChange={(event) => {
                                setPaymentStatus(
                                    event.target.value as OrderPaymentStatus,
                                )
                                setError("")
                            }}
                            disabled={isSubmitting}
                            className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none disabled:opacity-60"
                        >
                            {paymentStatuses.map((status) => (
                                <option key={status.value} value={status.value}>
                                    {status.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-sm font-medium text-alquimia-black">
                            Nota interna
                        </span>
                        <textarea
                            value={internalNotes}
                            onChange={(event) =>
                                setInternalNotes(event.target.value)
                            }
                            maxLength={500}
                            rows={3}
                            disabled={isSubmitting}
                            placeholder="Ejemplo: pago verificado en caja."
                            className="w-full resize-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3 text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray disabled:opacity-60"
                        />
                        <span className="mt-1 block text-right text-xs text-alquimia-gray">
                            {internalNotes.length}/500
                        </span>
                    </label>

                    {error ? (
                        <p className="text-sm text-alquimia-danger">{error}</p>
                    ) : null}
                </div>

                <footer className="flex flex-col-reverse gap-3 border-t border-alquimia-border p-6 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="h-11 rounded-xl border border-alquimia-border px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={() => void handleConfirm()}
                        disabled={isSubmitting}
                        className="h-11 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:opacity-60"
                    >
                        {isSubmitting ? "Guardando..." : "Guardar estado"}
                    </button>
                </footer>
            </section>
        </div>
    )
}
