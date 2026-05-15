import {
    ArrowLeft,
    ChevronDown,
    ImageIcon,
    Trash2,
    Upload,
} from "lucide-react"
import type { BaristaPayload, BaristaStatus } from "../../types/barista.types"
import { BaristaStatusBadge } from "./BaristaStatusBadge"

interface BaristaDetailViewProps {
    draft: BaristaPayload
    isCreating: boolean
    isSaving: boolean
    isActionsOpen: boolean
    error: string
    onBack: () => void
    onDraftChange: (field: keyof BaristaPayload, value: BaristaPayload[keyof BaristaPayload]) => void
    onNameChange: (value: string) => void
    onSlugChange: (value: string) => void
    onSave: () => void
    onDelete: () => void
    onSetStatus: (status: BaristaStatus) => void
    onToggleActions: () => void
    onImageChange: (file: File | null) => void
}

export function BaristaDetailView({
    draft,
    isCreating,
    isSaving,
    isActionsOpen,
    error,
    onBack,
    onDraftChange,
    onNameChange,
    onSlugChange,
    onSave,
    onDelete,
    onSetStatus,
    onToggleActions,
    onImageChange,
}: BaristaDetailViewProps) {
    return (
        <section className="space-y-5 font-alquimia-sans">
            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream"
                        aria-label="Volver a baristas"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <h1 className="truncate text-[28px] font-medium leading-tight tracking-[-0.04em] text-alquimia-black">
                        {draft.name || "Nuevo Barista"}
                    </h1>
                </div>

                <div className="flex items-center gap-4 md:justify-end">
                    <BaristaStatusBadge status={draft.status} />

                    <div className="relative flex">
                        <button
                            type="button"
                            onClick={onSave}
                            disabled={isSaving}
                            className="inline-flex h-9 items-center justify-center rounded-l-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSaving ? "Guardando..." : "Guardar"}
                        </button>

                        <button
                            type="button"
                            onClick={onToggleActions}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-r-md border-l border-alquimia-white/20 bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                            aria-label="Abrir acciones"
                        >
                            <ChevronDown size={15} />
                        </button>

                        {isActionsOpen && (
                            <div className="absolute right-0 top-11 z-20 w-44 rounded-md border border-alquimia-border bg-alquimia-white p-2 shadow-xl">
                                <button
                                    type="button"
                                    onClick={onSave}
                                    className="flex h-9 w-full items-center rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                                >
                                    Guardar cambios
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        onSetStatus(
                                            draft.status === "published" ? "draft" : "published",
                                        )
                                    }
                                    className="flex h-9 w-full items-center rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                                >
                                    {draft.status === "published" ? "Despublicar" : "Publicar"}
                                </button>

                                {!isCreating && (
                                    <button
                                        type="button"
                                        onClick={onDelete}
                                        className="mt-2 flex h-9 w-full items-center gap-2 rounded-md bg-alquimia-red px-3 text-left text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-red/95"
                                    >
                                        <Trash2 size={14} />
                                        Eliminar
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                <div className="space-y-4">
                    {error && (
                        <div className="rounded-md border border-alquimia-danger/20 bg-alquimia-danger/5 px-3 py-2 text-[13px] font-medium text-alquimia-danger">
                            {error}
                        </div>
                    )}

                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Nombre
                        </span>

                        <input
                            type="text"
                            value={draft.name}
                            onChange={(event) => onNameChange(event.target.value)}
                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />
                    </label>

                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Slug
                        </span>

                        <input
                            type="text"
                            value={draft.slug}
                            onChange={(event) => onSlugChange(event.target.value)}
                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            www.alquimia.com/{draft.slug || "nuevo-barista"}
                        </p>
                    </label>

                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Reconocimiento
                        </span>

                        <input
                            type="text"
                            value={draft.recognition}
                            onChange={(event) =>
                                onDraftChange("recognition", event.target.value)
                            }
                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />
                    </label>

                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Descripción
                        </span>

                        <textarea
                            value={draft.description}
                            onChange={(event) =>
                                onDraftChange("description", event.target.value)
                            }
                            rows={7}
                            className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />
                    </label>

                    <div>
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Imagen
                        </span>

                        <div className="mt-2 flex w-full max-w-105 items-center gap-4 rounded-md border border-alquimia-border bg-alquimia-white p-3">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-alquimia-cream text-alquimia-muted">
                                <ImageIcon size={24} />
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-[13px] font-medium text-alquimia-black">
                                    {draft.image?.name ?? "Sin imagen seleccionada"}
                                </p>

                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    {draft.image
                                        ? `${draft.image.dimensions} | ${draft.image.size}`
                                        : "Carga una imagen para este barista"}
                                </p>
                            </div>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-2">
                            <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-alquimia-border bg-alquimia-soft px-4 text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-white">
                                <Upload size={14} />
                                Reemplazar

                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(event) =>
                                        onImageChange(event.target.files?.[0] ?? null)
                                    }
                                />
                            </label>

                            <button
                                type="button"
                                onClick={() => onDraftChange("image", null)}
                                className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-alquimia-border bg-alquimia-soft px-4 text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-white"
                            >
                                <Trash2 size={14} />
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}