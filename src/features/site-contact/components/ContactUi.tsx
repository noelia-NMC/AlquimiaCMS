import type { ReactNode } from "react"
import {
    AlertTriangle,
    CheckCircle2,
    RefreshCw,
    Trash2,
    X,
} from "lucide-react"
import type {
    ContactDeleteTarget,
    ContactNotice,
} from "../types/siteContact.types"

export const contactInputClass =
    "h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-3.5 text-sm text-alquimia-black outline-none transition placeholder:text-alquimia-gray/70 focus:border-alquimia-black focus:ring-2 focus:ring-alquimia-black/10 disabled:cursor-not-allowed disabled:bg-alquimia-soft"

export const contactTextareaClass =
    "min-h-24 w-full resize-y rounded-xl border border-alquimia-border bg-alquimia-white px-3.5 py-3 text-sm leading-6 text-alquimia-black outline-none transition placeholder:text-alquimia-gray/70 focus:border-alquimia-black focus:ring-2 focus:ring-alquimia-black/10 disabled:cursor-not-allowed disabled:bg-alquimia-soft"

export function ContactField({
    label,
    help,
    required,
    children,
}: {
    label: string
    help?: string
    required?: boolean
    children: ReactNode
}) {
    return (
        <label className="block min-w-0">
            <span className="mb-2 block text-sm font-medium text-alquimia-black">
                {label}
                {required ? " *" : ""}
            </span>
            {children}
            {help ? (
                <span className="mt-2 block text-xs leading-5 text-alquimia-gray">
                    {help}
                </span>
            ) : null}
        </label>
    )
}

export function ContactToggle({
    title,
    description,
    checked,
    disabled,
    onChange,
}: {
    title: string
    description: string
    checked: boolean
    disabled?: boolean
    onChange: (checked: boolean) => void
}) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            disabled={disabled}
            className="flex w-full items-center justify-between gap-4 rounded-xl border border-alquimia-border bg-alquimia-white p-4 text-left transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
            <span className="min-w-0">
                <span className="block text-sm font-medium text-alquimia-black">
                    {title}
                </span>
                <span className="mt-1 block text-xs leading-5 text-alquimia-gray">
                    {description}
                </span>
            </span>
            <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    checked ? "bg-alquimia-black" : "bg-alquimia-border"
                }`}
            >
                <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-alquimia-white shadow-sm transition ${
                        checked ? "left-6" : "left-1"
                    }`}
                />
            </span>
        </button>
    )
}

export function ContactModalShell({
    title,
    description,
    error,
    isSaving,
    saveLabel,
    onClose,
    onSave,
    children,
}: {
    title: string
    description: string
    error: string
    isSaving: boolean
    saveLabel: string
    onClose: () => void
    onSave: () => void
    children: ReactNode
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4 py-5">
            <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-2xl">
                <header className="flex items-start justify-between gap-4 border-b border-alquimia-border px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight text-alquimia-black">
                            {title}
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-alquimia-gray">
                            {description}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-alquimia-gray transition hover:bg-alquimia-soft hover:text-alquimia-black disabled:opacity-50"
                        aria-label="Cerrar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="overflow-y-auto px-5 py-5 sm:px-6">
                    {error ? (
                        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    ) : null}
                    {children}
                </div>

                <footer className="flex flex-col-reverse gap-3 border-t border-alquimia-border px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={onSave}
                        disabled={isSaving}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-wait disabled:opacity-60"
                    >
                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : null}
                        {isSaving ? "Guardando..." : saveLabel}
                    </button>
                </footer>
            </div>
        </div>
    )
}

export function ContactNoticeModal({
    notice,
    onClose,
}: {
    notice: ContactNotice | null
    onClose: () => void
}) {
    if (!notice) {
        return null
    }

    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl border border-alquimia-border bg-alquimia-white p-6 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full border ${
                        isSuccess
                            ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                            : "border-red-200 bg-red-50 text-red-600"
                    }`}
                >
                    {isSuccess ? (
                        <CheckCircle2 className="h-6 w-6" />
                    ) : (
                        <AlertTriangle className="h-6 w-6" />
                    )}
                </div>
                <p className="mt-4 text-sm font-semibold leading-6 text-alquimia-black">
                    {notice.message}
                </p>
                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-6 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </div>
        </div>
    )
}

export function ContactDeleteModal({
    target,
    isSaving,
    onCancel,
    onConfirm,
}: {
    target: ContactDeleteTarget | null
    isSaving: boolean
    onCancel: () => void
    onConfirm: () => void
}) {
    if (!target) {
        return null
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-md rounded-2xl border border-alquimia-border bg-alquimia-white p-6 shadow-2xl">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <Trash2 className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-xl font-semibold text-alquimia-black">
                    Eliminar registro
                </h2>
                <p className="mt-2 text-sm leading-6 text-alquimia-gray">
                    Se eliminará <span className="font-medium text-alquimia-black">{target.label}</span> de Contacto WEB. Esta acción lo ocultará también de la página pública.
                </p>
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
                    >
                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : null}
                        {isSaving ? "Eliminando..." : "Sí, eliminar"}
                    </button>
                </div>
            </div>
        </div>
    )
}
