import type { ReactNode } from "react"

import {
    AlertTriangle,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    X,
    XCircle,
} from "lucide-react"

export const inputClass =
    "w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#B08A45] focus:ring-2 focus:ring-[#B08A45]/15"

export function Modal({
    children,
    onClose,
    wide = false,
}: {
    children: ReactNode
    onClose: () => void
    wide?: boolean
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <div
                className={`max-h-[92vh] w-full overflow-y-auto rounded-3xl bg-white shadow-2xl ${
                    wide ? "max-w-5xl" : "max-w-2xl"
                }`}
            >
                <div className="sticky top-0 z-10 flex justify-end bg-white px-5 pt-5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {children}
            </div>
        </div>
    )
}

export function Field({
    label,
    required,
    children,
}: {
    label: string
    required?: boolean
    children: ReactNode
}) {
    return (
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
            <span>
                {label}
                {required ? " *" : ""}
            </span>

            {children}
        </label>
    )
}

export function Pagination({
    page,
    totalPages,
    totalElements,
    pageSize,
    noun,
    onPageChange,
    onPageSizeChange,
}: {
    page: number
    totalPages: number
    totalElements: number
    pageSize: number
    noun: string
    onPageChange: (page: number) => void
    onPageSizeChange: (size: number) => void
}) {
    const from =
        totalElements === 0
            ? 0
            : page * pageSize + 1

    const to = Math.min(
        (page + 1) * pageSize,
        totalElements,
    )

    return (
        <div className="grid items-center gap-4 border-t border-alquimia-border px-5 py-4 text-[13px] text-alquimia-black md:grid-cols-[1fr_auto_1fr]">
            <p>
                Mostrando {from} a {to} de {totalElements} {noun}
            </p>

            <select
                value={pageSize}
                onChange={(e) =>
                    onPageSizeChange(Number(e.target.value))
                }
                className="h-11 rounded-full border border-alquimia-gold/30 bg-alquimia-white px-5 text-[13px] font-semibold outline-none"
            >
                <option value={5}>
                    Mostrar 5 resultados
                </option>

                <option value={10}>
                    Mostrar 10 resultados
                </option>

                <option value={25}>
                    Mostrar 25 resultados
                </option>
            </select>

            <div className="flex items-center justify-end gap-5">
                <button
                    type="button"
                    disabled={page <= 0}
                    onClick={() => onPageChange(page - 1)}
                    className="text-alquimia-muted disabled:opacity-30"
                >
                    <ChevronLeft size={18} />
                </button>

                <span className="font-semibold">
                    Página{" "}
                    {Math.min(
                        page + 1,
                        Math.max(totalPages, 1),
                    )}{" "}
                    de {Math.max(totalPages, 1)}
                </span>

                <button
                    type="button"
                    disabled={page + 1 >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                    className="text-alquimia-muted disabled:opacity-30"
                >
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    )
}

export function ActionNoticeModal({
    message,
    error,
    onClose,
}: {
    message: string
    error: string
    onClose: () => void
}) {
    const text = error || message

    if (!text) {
        return null
    }

    const isError = Boolean(error)

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                        isError
                            ? "bg-alquimia-danger/10 text-alquimia-danger"
                            : "bg-alquimia-success/10 text-alquimia-success"
                    }`}
                >
                    {isError ? (
                        <XCircle size={26} />
                    ) : (
                        <CheckCircle2 size={26} />
                    )}
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    {isError
                        ? "No se pudo completar"
                        : "Acción completada"}
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    {text}
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </div>
        </div>
    )
}

export function ConfirmModal({
    title,
    text,
    onClose,
    onConfirm,
}: {
    title: string
    text: string
    onClose: () => void
    onConfirm: () => void
}) {
    return (
        <Modal onClose={onClose}>
            <div className="px-7 pb-7 text-center">
                <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" />

                <h2 className="mt-4 text-xl font-semibold">
                    {title}
                </h2>

                <p className="mt-2 text-sm text-zinc-500">
                    {text}
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border px-5 py-2.5 text-sm font-semibold"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white"
                    >
                        Eliminar
                    </button>
                </div>
            </div>
        </Modal>
    )
}
