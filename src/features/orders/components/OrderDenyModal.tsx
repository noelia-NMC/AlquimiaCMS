import { X } from "lucide-react"
import { useEffect, useState } from "react"
import type { OrderRecord } from "../types/order.types"

interface OrderDenyModalProps {
    isOpen: boolean
    order: OrderRecord | null
    onClose: () => void
    onConfirm: (reason: string) => void
}

export function OrderDenyModal({
    isOpen,
    order,
    onClose,
    onConfirm,
}: OrderDenyModalProps) {
    const [reason, setReason] = useState("")
    const [error, setError] = useState("")

    useEffect(() => {
        if (!isOpen) return

        setReason("")
        setError("")

        const previousOverflow = document.body.style.overflow

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
            }
        }

        document.body.style.overflow = "hidden"
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [isOpen, onClose])

    if (!isOpen || !order) return null

    function handleConfirm() {
        const cleanReason = reason.trim()

        if (cleanReason.length < 5) {
            setError("Explica brevemente por qué se rechazará el pedido.")
            return
        }

        onConfirm(cleanReason)
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/40 px-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <section className="w-full max-w-lg overflow-hidden rounded-2xl bg-alquimia-white shadow-xl">
                <header className="flex items-start justify-between gap-4 border-b border-alquimia-border p-6">
                    <div>
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-alquimia-black">
                            Pedido {order.id}
                        </p>

                        <h2 className="text-2xl font-semibold text-alquimia-black">
                            Denegar pedido
                        </h2>

                        <p className="mt-2 text-sm text-alquimia-gray">
                            El motivo podrá mostrarse al cliente en la aplicación.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="rounded-xl p-2 text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="p-6">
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
                            rows={4}
                            placeholder="Ejemplo: uno de los productos está agotado."
                            className={`w-full resize-none rounded-xl border bg-alquimia-white px-4 py-3 text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray ${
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
                        className="h-11 rounded-xl border border-alquimia-border px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        className="h-11 rounded-xl bg-alquimia-danger px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-danger/90"
                    >
                        Denegar pedido
                    </button>
                </footer>
            </section>
        </div>
    )
}