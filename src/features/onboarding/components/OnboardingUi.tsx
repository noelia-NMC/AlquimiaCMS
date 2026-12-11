import { useEffect, useState } from "react"
import {
    AlertTriangle,
    CheckCircle2,
    ChevronDown,
    ImagePlus,
    Trash2,
    Upload,
    X,
} from "lucide-react"
import { OptimizedImage } from "../../../components/common/OptimizedImage"
import type {
    OnboardingLanguage,
    OnboardingNotice,
    OnboardingSlideDraft,
} from "../types/onboarding.types"

export function OnboardingStatusBadge({ isActive }: { isActive: boolean }) {
    return (
        <span
            className={`inline-flex h-7 items-center rounded-full border px-3 text-[11px] font-semibold ${
                isActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-100 text-slate-600"
            }`}
        >
            {isActive ? "Activo" : "Inactivo"}
        </span>
    )
}

export function OnboardingNoticeModal({
    notice,
    onClose,
}: {
    notice: OnboardingNotice | null
    onClose: () => void
}) {
    if (!notice) {
        return null
    }

    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/30 px-4">
            <div className="w-full max-w-[380px] rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full border ${
                        isSuccess
                            ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                            : "border-alquimia-danger/20 bg-alquimia-danger/5 text-alquimia-danger"
                    }`}
                >
                    {isSuccess ? (
                        <CheckCircle2 size={26} />
                    ) : (
                        <AlertTriangle size={26} />
                    )}
                </div>

                <p className="mt-4 text-[14px] font-semibold leading-5 text-alquimia-black">
                    {notice.message}
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-6 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </div>
        </div>
    )
}

export function OnboardingConfirmModal({
    title,
    description,
    confirmLabel,
    isSaving,
    onCancel,
    onConfirm,
}: {
    title: string
    description: string
    confirmLabel: string
    isSaving: boolean
    onCancel: () => void
    onConfirm: () => void
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/30 px-4">
            <div className="w-full max-w-[420px] rounded-2xl border border-alquimia-border bg-alquimia-white p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-alquimia-danger/5 text-alquimia-danger">
                        <Trash2 size={20} />
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSaving}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-alquimia-muted transition hover:bg-alquimia-cream hover:text-alquimia-black disabled:opacity-50"
                        aria-label="Cerrar confirmación"
                    >
                        <X size={18} />
                    </button>
                </div>

                <h2 className="mt-4 text-[19px] font-semibold tracking-[-0.02em] text-alquimia-black">
                    {title}
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    {description}
                </p>

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-50"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-danger px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-danger/90 disabled:cursor-wait disabled:opacity-60"
                    >
                        {isSaving ? "Procesando..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}

export function OnboardingLanguageSelector({
    language,
    isOpen,
    onToggle,
    onSelect,
}: {
    language: OnboardingLanguage
    isOpen: boolean
    onToggle: () => void
    onSelect: (language: OnboardingLanguage) => void
}) {
    return (
        <div className="relative">
            <button
                type="button"
                onClick={onToggle}
                className="inline-flex h-9 min-w-28 items-center justify-between gap-3 rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold text-alquimia-black transition hover:bg-alquimia-soft"
            >
                {language === "es" ? "Español" : "Inglés"}
                <ChevronDown size={14} />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-11 z-30 w-40 rounded-xl border border-alquimia-border bg-alquimia-white p-1.5 shadow-xl">
                    <button
                        type="button"
                        onClick={() => onSelect("es")}
                        className={`flex h-9 w-full items-center rounded-lg px-3 text-left text-[12px] font-semibold transition ${
                            language === "es"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-soft"
                        }`}
                    >
                        Español base
                    </button>
                    <button
                        type="button"
                        onClick={() => onSelect("en")}
                        className={`mt-1 flex h-9 w-full items-center rounded-lg px-3 text-left text-[12px] font-semibold transition ${
                            language === "en"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-soft"
                        }`}
                    >
                        Inglés
                    </button>
                </div>
            )}
        </div>
    )
}

export function OnboardingImageDropzone({
    draft,
    onChange,
}: {
    draft: OnboardingSlideDraft
    onChange: (file: File | null) => void
}) {
    const [localPreview, setLocalPreview] = useState("")

    useEffect(() => {
        if (!draft.imageFile) {
            setLocalPreview("")
            return
        }

        const url = URL.createObjectURL(draft.imageFile)
        setLocalPreview(url)

        return () => URL.revokeObjectURL(url)
    }, [draft.imageFile])

    const preview = localPreview || draft.mainImage?.url || ""

    return (
        <div>
            <div className="overflow-hidden rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft">
                {preview ? (
                    <div className="group relative aspect-[4/5]">
                        <OptimizedImage
                            src={preview}
                            alt={draft.contentByLanguage.es.title || "Imagen del slide"}
                            wrapperClassName="h-full w-full"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                            loading="eager"
                        />

                        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-alquimia-black/0 opacity-0 transition group-hover:bg-alquimia-black/35 group-hover:opacity-100">
                            <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-alquimia-white px-4 text-[12px] font-semibold text-alquimia-black shadow-lg">
                                <Upload size={15} />
                                Cambiar
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(event) => {
                                        const file = event.target.files?.[0]

                                        if (file) {
                                            onChange(file)
                                        }
                                    }}
                                    className="hidden"
                                />
                            </label>

                            <button
                                type="button"
                                onClick={() => onChange(null)}
                                className="inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-danger px-4 text-[12px] font-semibold text-alquimia-white shadow-lg"
                            >
                                Quitar
                            </button>
                        </div>
                    </div>
                ) : (
                    <label className="flex aspect-[4/5] cursor-pointer flex-col items-center justify-center px-5 text-center transition hover:bg-alquimia-cream/55">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-alquimia-white text-alquimia-black shadow-sm">
                            <ImagePlus size={21} />
                        </div>
                        <p className="mt-4 text-[13px] font-semibold text-alquimia-black">
                            Agregar imagen del slide
                        </p>
                        <p className="mt-1 text-[11px] leading-4 text-alquimia-muted">
                            JPG, PNG o WEBP
                        </p>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(event) => {
                                const file = event.target.files?.[0]

                                if (file) {
                                    onChange(file)
                                }
                            }}
                            className="hidden"
                        />
                    </label>
                )}
            </div>

            {draft.imageFile && (
                <p className="mt-2 truncate text-[11px] font-medium text-alquimia-muted">
                    {draft.imageFile.name} · {Math.max(1, Math.round(draft.imageFile.size / 1024))} kB
                </p>
            )}
        </div>
    )
}
