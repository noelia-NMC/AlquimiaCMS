import { useState } from "react"
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    ChevronDown,
    Save,
    Trash2,
} from "lucide-react"
import type { ProducerNotice } from "../../hooks/useProducersManagement"
import type {
    ProducerLanguage,
    ProducerPayload,
    ProducerStatus,
} from "../../types/producer.types"
import { ProducerDropzone } from "./ProducerDropzone"
import { ProducerGalleryEditor } from "./ProducerGalleryEditor"
import { ProducerLanguageSelector } from "./ProducerLanguageSelector"
import { ProducerProductsSection } from "./ProducerProductsSection"
import { ProducerStatusBadge } from "./ProducerStatusBadge"

interface ProducerDetailViewProps {
    producerId: string | null
    draft: ProducerPayload
    language: ProducerLanguage
    isCreating: boolean
    isSaving: boolean
    isActionsOpen: boolean
    isLanguageOpen: boolean
    error: string
    notice: ProducerNotice | null
    onNotice: (notice: ProducerNotice) => void
    onNoticeClose: () => void
    onBack: () => void
    onDraftChange: (
        field: keyof ProducerPayload,
        value: ProducerPayload[keyof ProducerPayload],
    ) => void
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
    onMediaChange: (
        field:
            | "mainImage"
            | "profileImage"
            | "bannerImage"
            | "farmImage"
            | "storyVideo",
        file: File | null,
    ) => void
    onGalleryImagesAdd: (files: File[]) => void
    onGalleryImageRemove: (index: number) => void
}

function ProducerNoticeModal({
    notice,
    onClose,
}: {
    notice: ProducerNotice | null
    onClose: () => void
}) {
    if (!notice) {
        return null
    }

    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/25 px-4">
            <div className="w-full max-w-[360px] rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-5 text-center shadow-2xl">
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

                <p className="mt-4 text-[14px] font-semibold text-alquimia-black">
                    {notice.message}
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </div>
        </div>
    )
}

export function ProducerDetailView({
    producerId,
    draft,
    language,
    isCreating,
    isSaving,
    isActionsOpen,
    isLanguageOpen,
    error,
    notice,
    onNotice,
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
    onMediaChange,
    onGalleryImagesAdd,
    onGalleryImageRemove,
}: ProducerDetailViewProps) {
    const languageLabel = language === "es" ? "Español" : "Inglés base"
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)
    const [isAdditionalMediaOpen, setIsAdditionalMediaOpen] = useState(false)

    return (
        <section className="relative space-y-5 font-alquimia-sans">
            <ProducerNoticeModal notice={notice} onClose={onNoticeClose} />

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
                    <ProducerStatusBadge
                        status={draft.status}
                        isActive={draft.isActive}
                    />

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
                            disabled={isSaving}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-r-md border-l border-alquimia-white/20 bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                            aria-label="Abrir acciones"
                        >
                            <ChevronDown size={15} />
                        </button>

                        {isActionsOpen && (
                            <div className="absolute right-0 top-11 z-20 w-44 rounded-md border border-alquimia-border bg-alquimia-white p-2 shadow-xl">
                                <button
                                    type="button"
                                    onClick={onSave}
                                    disabled={isSaving}
                                    className="flex h-9 w-full items-center rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    Guardar cambios
                                </button>

                                {!isCreating && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onSetStatus(
                                                    draft.status === "published"
                                                        ? "draft"
                                                        : "published",
                                                )
                                            }
                                            disabled={isSaving}
                                            className="flex h-9 w-full items-center rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {draft.status === "published"
                                                ? "Despublicar"
                                                : "Publicar"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                const shouldDelete = window.confirm(
                                                    "¿Seguro que deseas eliminar este productor?",
                                                )

                                                if (shouldDelete) {
                                                    onDelete()
                                                }
                                            }}
                                            disabled={isSaving}
                                            className="mt-2 flex h-9 w-full items-center gap-2 rounded-md bg-alquimia-danger px-3 text-left text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-danger/90 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Trash2 size={14} />
                                            Eliminar
                                        </button>
                                    </>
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
                            Completa el contenido en inglés base y luego agrega la traducción en español.
                        </p>

                        <div className="mt-4 space-y-4">
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Nombre{language === "en" ? "*" : ""}
                                </span>

                                <input
                                    type="text"
                                    maxLength={150}
                                    value={draft.name[language]}
                                    onChange={(event) => onNameChange(event.target.value)}
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            {isAdvancedOpen && (
                            <label className="block rounded-lg border border-alquimia-border bg-alquimia-soft/50 p-4">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Dirección web del productor
                                </span>

                                <input
                                    type="text"
                                    maxLength={150}
                                    value={draft.slug[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("slug", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />

                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    Se crea desde el nombre. Cámbiala solo si necesitas una dirección diferente.
                                </p>
                            </label>
                            )}

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Resumen para tarjetas
                                </span>

                                <textarea
                                    maxLength={500}
                                    value={draft.shortDescription[language]}
                                    onChange={(event) =>
                                        onLocalizedChange(
                                            "shortDescription",
                                            event.target.value,
                                        )
                                    }
                                    rows={3}
                                    className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Descripción
                                </span>

                                <textarea
                                    value={draft.description[language]}
                                    onChange={(event) =>
                                        onLocalizedChange(
                                            "description",
                                            event.target.value,
                                        )
                                    }
                                    rows={4}
                                    className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            {isAdvancedOpen && (
                            <label className="block rounded-lg border border-alquimia-border bg-alquimia-soft/50 p-4">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Historia del productor
                                </span>

                                <textarea
                                    value={draft.story[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("story", event.target.value)
                                    }
                                    rows={5}
                                    className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>
                            )}
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Finca y procedencia
                        </h2>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Registra la ubicación y la información de origen del productor.
                        </p>

                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Nombre de finca
                                </span>

                                <input
                                    type="text"
                                    maxLength={150}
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
                                    maxLength={150}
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
                                    maxLength={150}
                                    value={draft.department[language]}
                                    onChange={(event) =>
                                        onLocalizedChange(
                                            "department",
                                            event.target.value,
                                        )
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
                                    maxLength={150}
                                    value={draft.city[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("city", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    País
                                </span>

                                <input
                                    type="text"
                                    maxLength={100}
                                    value={draft.country[language]}
                                    onChange={(event) =>
                                        onLocalizedChange("country", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Altura de la finca (msnm)
                                </span>

                                <input
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={draft.altitudeMasl}
                                    onChange={(event) =>
                                        onDraftChange(
                                            "altitudeMasl",
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Ej. 1750"
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            {isAdvancedOpen && (
                                <>
                                    <label className="block rounded-lg border border-alquimia-border bg-alquimia-soft/50 p-4">
                                        <span className="text-[13px] font-medium text-alquimia-black">
                                            Latitud
                                        </span>

                                        <input
                                            type="number"
                                            min={-90}
                                            max={90}
                                            step="any"
                                            value={draft.latitude}
                                            onChange={(event) =>
                                                onDraftChange(
                                                    "latitude",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Ej. -15.906575"
                                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                        />
                                    </label>

                                    <label className="block rounded-lg border border-alquimia-border bg-alquimia-soft/50 p-4">
                                        <span className="text-[13px] font-medium text-alquimia-black">
                                            Longitud
                                        </span>

                                        <input
                                            type="number"
                                            min={-180}
                                            max={180}
                                            step="any"
                                            value={draft.longitude}
                                            onChange={(event) =>
                                                onDraftChange(
                                                    "longitude",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Ej. -67.379844"
                                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                        />
                                    </label>
                                </>
                            )}
                        </div>
                    </div>

                    {isAdvancedOpen && (
                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Presencia digital
                        </h2>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Estos enlaces son generales y no cambian según el idioma.
                        </p>

                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Sitio web
                                </span>

                                <input
                                    type="url"
                                    maxLength={500}
                                    value={draft.websiteUrl}
                                    onChange={(event) =>
                                        onDraftChange("websiteUrl", event.target.value)
                                    }
                                    placeholder="https://"
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Instagram
                                </span>

                                <input
                                    type="url"
                                    maxLength={500}
                                    value={draft.instagramUrl}
                                    onChange={(event) =>
                                        onDraftChange("instagramUrl", event.target.value)
                                    }
                                    placeholder="https://www.instagram.com/"
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>
                        </div>
                    </div>
                    )}

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Imágenes del productor
                        </h2>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Agrega la portada y el retrato que se utilizarán en la web.
                        </p>

                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <ProducerDropzone
                                label="Imagen principal"
                                image={draft.mainImage}
                                onChange={(file) =>
                                    onMediaChange("mainImage", file)
                                }
                            />

                            <ProducerDropzone
                                label="Imagen de perfil"
                                image={draft.profileImage}
                                onChange={(file) =>
                                    onMediaChange("profileImage", file)
                                }
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setIsAdditionalMediaOpen((current) => !current)
                            }
                            className="mt-4 flex w-full items-center justify-between rounded-md border border-alquimia-border bg-alquimia-soft/50 px-4 py-3 text-left text-[13px] font-semibold text-alquimia-black transition hover:border-alquimia-black"
                        >
                            <span>
                                Banner, finca, galería y video de historia
                            </span>
                            <ChevronDown
                                size={16}
                                className={`transition ${
                                    isAdditionalMediaOpen ? "rotate-180" : ""
                                }`}
                            />
                        </button>

                        {isAdditionalMediaOpen && (
                            <div className="mt-4 space-y-5 border-t border-alquimia-border pt-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <ProducerDropzone
                                        label="Banner"
                                        image={draft.bannerImage}
                                        onChange={(file) =>
                                            onMediaChange("bannerImage", file)
                                        }
                                    />

                                    <ProducerDropzone
                                        label="Imagen de la finca"
                                        image={draft.farmImage}
                                        onChange={(file) =>
                                            onMediaChange("farmImage", file)
                                        }
                                    />
                                </div>

                                <ProducerGalleryEditor
                                    images={draft.galleryImages}
                                    onAdd={onGalleryImagesAdd}
                                    onRemove={onGalleryImageRemove}
                                />

                                <ProducerDropzone
                                    label="Video de historia"
                                    image={draft.storyVideo}
                                    mediaType="video"
                                    onChange={(file) =>
                                        onMediaChange("storyVideo", file)
                                    }
                                />
                            </div>
                        )}
                    </div>

                    <ProducerProductsSection
                        producerId={producerId}
                        producerName={draft.name.en || draft.name.es}
                        onNotice={onNotice}
                    />
                </div>

                <aside className="space-y-5">
                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Configuración
                        </h2>

                        <div className="mt-4 space-y-4">
                            {isAdvancedOpen && (
                            <label className="block rounded-lg border border-alquimia-border bg-alquimia-soft/50 p-3">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Posición en el listado
                                </span>

                                <input
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={draft.displayOrder}
                                    onChange={(event) =>
                                        onDraftChange(
                                            "displayOrder",
                                            event.target.value,
                                        )
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />

                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    Mientras más bajo el número, más arriba aparece.
                                </p>
                            </label>
                            )}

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
                                        Un productor inactivo no se muestra públicamente aunque esté publicado.
                                    </span>
                                </span>
                            </label>

                            <button
                                type="button"
                                onClick={() => setIsAdvancedOpen((current) => !current)}
                                className="w-full rounded-lg border border-alquimia-border px-3 py-2 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black"
                            >
                                {isAdvancedOpen
                                    ? "Ocultar opciones avanzadas"
                                    : "Mostrar opciones avanzadas"}
                            </button>

                            {isCreating && (
                                <div className="rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-4 text-[12px] leading-5 text-alquimia-muted">
                                    Guarda primero el productor. Después podrás publicarlo.
                                </div>
                            )}
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    )
}
