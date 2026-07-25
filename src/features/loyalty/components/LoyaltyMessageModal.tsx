import {
    AlertTriangle,
    Check,
    CircleAlert,
    X,
} from "lucide-react"
import { useEffect } from "react"
import type { LoyaltyMessageType } from "../types/loyalty.types"

interface LoyaltyMessageModalProps {
    isOpen: boolean
    type: LoyaltyMessageType
    title: string
    message: string
    confirmLabel?: string
    onClose: () => void
    onConfirm?: () => void
}

export function LoyaltyMessageModal({
    isOpen,
    type,
    title,
    message,
    confirmLabel = "Confirmar",
    onClose,
    onConfirm,
}: LoyaltyMessageModalProps) {
    useEffect(() => {
        if (!isOpen) return

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
            }
        }

        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.removeEventListener(
                "keydown",
                handleKeyDown,
            )
        }
    }, [isOpen, onClose])

    if (!isOpen) return null

    const Icon =
        type === "success"
            ? Check
            : type === "confirm"
              ? AlertTriangle
              : CircleAlert

    const iconClassName =
        type === "success"
            ? "bg-emerald-100 text-emerald-700"
            : type === "confirm"
              ? "bg-amber-100 text-amber-700"
              : "bg-red-100 text-red-700"

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-alquimia-black/40 px-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="loyalty-message-title"
                className="w-full max-w-md rounded-2xl bg-alquimia-white p-6 shadow-xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconClassName}`}
                    >
                        <Icon className="h-5 w-5" />
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="rounded-xl p-2 text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <h2
                    id="loyalty-message-title"
                    className="mt-5 text-xl font-semibold text-alquimia-black"
                >
                    {title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-alquimia-gray">
                    {message}
                </p>

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    {type === "confirm" ? (
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-11 rounded-xl border border-alquimia-border px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                        >
                            Cancelar
                        </button>
                    ) : null}

                    <button
                        type="button"
                        onClick={
                            type === "confirm"
                                ? onConfirm
                                : onClose
                        }
                        className={`h-11 rounded-xl px-5 text-sm font-medium transition ${
                            type === "confirm"
                                ? "bg-alquimia-danger text-alquimia-white hover:bg-alquimia-danger/90"
                                : "bg-alquimia-black text-alquimia-white hover:bg-alquimia-black/90"
                        }`}
                    >
                        {type === "confirm"
                            ? confirmLabel
                            : "Aceptar"}
                    </button>
                </div>
            </section>
        </div>
    )
}
