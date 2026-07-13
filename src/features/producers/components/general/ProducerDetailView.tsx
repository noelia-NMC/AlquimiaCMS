import { ArrowLeft, ChevronDown, Save, Trash2 } from "lucide-react"
import type {
    ProducerLanguage,
    ProducerPayload,
    ProducerStatus,
} from "../../types/producer.types"
import { ProducerDropzone } from "./ProducerDropzone"
import { ProducerLanguageSelector } from "./ProducerLanguageSelector"
import { ProducerStatusBadge } from "./ProducerStatusBadge"
import type { ProducerNotice } from "../../hooks/useProducersManagement"

interface ProducerDetailViewProps {
    draft: ProducerPayload
    language: ProducerLanguage
    isCreating: boolean
    isSaving: boolean
    isActionsOpen: boolean
    isLanguageOpen: boolean
    error: string
    successMessage?: string
    notice?: ProducerNotice | null
    onStoryVideoChange: (file: File | null) => void
    onNoticeClose?: () => void
    onBack: () => void
    onDraftChange: (field: keyof ProducerPayload, value: ProducerPayload[keyof ProducerPayload]) => void
    onLocalizedChange: (
        field:
            | "name"
            | "slug"
            | "shortDescription"
            | "description"
            | "story"
            | "farmName"
            | "region"
            | "department"
            | "city"
            | "country",
        value: string,
    ) => void
    onNameChange: (value: string) => void
    onSave: () => void
    onDelete: () => void
    onSetStatus: (status: ProducerStatus) => void
    onToggleActions: () => void
    onLanguageToggle: () => void
    onLanguageSelect: (language: ProducerLanguage) => void
    onMainImageChange: (file: File | null) => void
    onBannerImageChange: (file: File | null) => void
}

export function ProducerDetailView({
    draft,
    language,
    isCreating,
    isSaving,
    isActionsOpen,
    isLanguageOpen,
    error,
    successMessage,
    notice,
    onStoryVideoChange,
    onNoticeClose,
    onBack,
    onDraftChange,
    onLocalizedChange,
    onNameChange,
    onSave,
    onDelete,
    onSetStatus,
    onToggleActions,
    onLanguageToggle,
    onLanguageSelect,
    onMainImageChange,
    onBannerImageChange,
}: ProducerDetailViewProps) {
    const languageLabel = language === "es" ? "Español" : "Inglés"

    return (
        <section className="relative space-y-5 font-alquimia-sans">
            {successMessage && (
                <div className="fixed right-6 top-6 z-50 rounded-xl border border-alquimia-border bg-alquimia-black px-5 py-3 text-[13px] font-semibold text-alquimia-white shadow-xl">
                    {successMessage}
                </div>
            )}

            {notice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/25 px-4">
                    <div className="w-full max-w-[360px] rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-5 text-center shadow-2xl">
                        <div
                            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full border ${notice.type === "success"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                                : "border-alquimia-danger/20 bg-alquimia-danger/5 text-alquimia-danger"
                                }`}
                        >
                            !
                        </div>

                        <p className="mt-4 text-[14px] font-semibold text-alquimia-black">
                            {notice.message}
                        </p>

                        <button
                            type="button"
                            onClick={onNoticeClose}
                            className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                        >
                            Aceptar
                        </button>
                    </div>
                </div>
            )}
            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream"
                        aria-label="Volver a productores"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <h1 className="truncate text-[28px] font-medium leading-tight tracking-[-0.04em] text-alquimia-black">
                            {draft.name[language] || "Nuevo productor"}
                        </h1>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Editando contenido en {languageLabel}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 md:justify-end">
                    <ProducerStatusBadge status={draft.status} isActive={draft.isActive} />

                    <ProducerLanguageSelector
                        language={language}
                        isOpen={isLanguageOpen}
                        onToggle={onLanguageToggle}
                        onSelect={onLanguageSelect}
                    />

                    <div className="relative flex">
                        <button
                            type="button"
                            onClick={onSave}
                            disabled={isSaving}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-l-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save size={14} />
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
                                        onSetStatus(draft.status === "published" ? "draft" : "published")
                                    }
                                    className="flex h-9 w-full items-center rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                                >
                                    {draft.status === "published" ? "Despublicar" : "Publicar"}
                                </button>

                                {!isCreating && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const shouldDelete = window.confirm(
                                                "¿Seguro que deseas eliminar este productor? Si tiene productos asociados, el sistema no debería permitir eliminarlo.",
                                            )

                                            if (shouldDelete) {
                                                onDelete()
                                            }
                                        }}
                                        className="mt-2 flex h-9 w-full items-center gap-2 rounded-md bg-alquimia-danger px-3 text-left text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-danger/90"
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

            {error && (
                <div className="rounded-md border border-alquimia-danger/20 bg-alquimia-danger/5 px-3 py-2 text-[13px] font-medium text-alquimia-danger">
                    {error}
                </div>
            )}

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
                <div className="space-y-5">
                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Información del productor
                        </h2>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Completa los datos principales del productor. El sistema mantiene separado el contenido en español e inglés.
                        </p>

                        <div className="mt-4 space-y-4">
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Nombre*
                                </span>

                                <input
                                    type="text"
                                    value={draft.name[language]}
                                    onChange={(event) => onNameChange(event.target.value)}
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Enlace del productor*
                                </span>

                                <input
                                    type="text"
                                    value={draft.slug[language]}
                                    onChange={(event) => onLocalizedChange("slug", event.target.value)}
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />

                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    www.alquimia.com/productores/{draft.slug[language] || "nuevo-productor"}
                                </p>
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Resumen para tarjetas
                                </span>

                                <input
                                    type="text"
                                    value={draft.shortDescription[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("shortDescription", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Descripción
                                </span>

                                <textarea
                                    value={draft.description[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("description", event.target.value)
                                    }
                                    rows={4}
                                    className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Historia del productor
                                </span>

                                <textarea
                                    value={draft.story[language]}
                                    onChange={(event) => onLocalizedChange("story", event.target.value)}
                                    rows={5}
                                    className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Finca y procedencia
                        </h2>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Estos datos ayudan a ubicar el origen del café sin pedir información técnica innecesaria.
                        </p>

                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Nombre de finca
                                </span>

                                <input
                                    type="text"
                                    value={draft.farmName[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("farmName", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Región
                                </span>

                                <input
                                    type="text"
                                    value={draft.region[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("region", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Departamento
                                </span>

                                <input
                                    type="text"
                                    value={draft.department[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("department", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Ciudad
                                </span>

                                <input
                                    type="text"
                                    value={draft.city[language]}
                                    onChange={(event) => onLocalizedChange("city", event.target.value)}
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block md:col-span-2">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    País
                                </span>

                                <input
                                    type="text"
                                    value={draft.country[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("country", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Imágenes del productor
                        </h2>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Selecciona las imágenes y revisa la vista previa antes de guardar.
                        </p>

                        <div className="mt-4 grid gap-4 md:grid-cols-3">
                            <ProducerDropzone
                                label="Imagen principal"
                                image={draft.mainImage}
                                onChange={onMainImageChange}
                            />

                            <ProducerDropzone
                                label="Banner"
                                image={draft.bannerImage}
                                onChange={onBannerImageChange}
                            />

                            <ProducerDropzone
                                label="Video corto"
                                image={draft.storyVideo}
                                accept="video/mp4,video/webm"
                                helperText="Sube un video corto en MP4 o WEBM"
                                onChange={onStoryVideoChange}
                            />
                        </div>
                    </div>
                </div>

                <aside className="space-y-5">
                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Configuración
                        </h2>

                        <div className="mt-4 space-y-4">
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Orden visual
                                </span>

                                <input
                                    type="number"
                                    min={0}
                                    value={draft.displayOrder}
                                    onChange={(event) =>
                                        onDraftChange("displayOrder", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />

                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    Mientras más bajo el número, más arriba aparece.
                                </p>
                            </label>

                            <label className="flex items-start gap-2">
                                <input
                                    type="checkbox"
                                    checked={draft.isActive}
                                    onChange={(event) =>
                                        onDraftChange("isActive", event.target.checked)
                                    }
                                    className="mt-0.5 h-4 w-4 rounded border-alquimia-border"
                                />

                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Productor activo
                                    <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                                        Si está inactivo, no debe mostrarse públicamente.
                                    </span>
                                </span>
                            </label>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    )
}