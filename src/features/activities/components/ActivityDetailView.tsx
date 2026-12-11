import { useState } from "react"
import {
    Archive,
    ArrowLeft,
    ChevronDown,
    Clock3,
    ExternalLink,
    Globe2,
    Save,
    Send,
    Star,
    Trash2,
} from "lucide-react"
import type { ActivitiesController } from "../hooks/useActivitiesManagement"
import type { ActivityDraft, ActivityStatus } from "../types/activity.types"
import {
    formatActivityDate,
    getActivityLanguageLabel,
    getActivitySingularLabel,
    getActivityTypeLabel,
    hasActivityTranslation,
} from "../utils/activityHelpers"
import {
    ActivityConfirmModal,
    ActivityImageDropzone,
    ActivityLanguageSelector,
    ActivityNoticeModal,
    ActivityStatusBadge,
} from "./ActivityUi"

const inputClass =
    "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"

const textareaClass =
    "mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"

function TextField({
    label,
    value,
    onChange,
    required,
    placeholder,
    maxLength,
    type = "text",
}: {
    label: string
    value: string
    onChange: (value: string) => void
    required?: boolean
    placeholder?: string
    maxLength?: number
    type?: string
}) {
    return (
        <label className="block min-w-0">
            <span className="text-[13px] font-medium text-alquimia-black">
                {label}{required ? "*" : ""}
            </span>
            <input
                type={type}
                value={value}
                maxLength={maxLength}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                className={inputClass}
            />
        </label>
    )
}

function TextAreaField({
    label,
    value,
    onChange,
    rows,
    maxLength,
    required,
    placeholder,
}: {
    label: string
    value: string
    onChange: (value: string) => void
    rows: number
    maxLength?: number
    required?: boolean
    placeholder?: string
}) {
    return (
        <label className="block min-w-0">
            <span className="text-[13px] font-medium text-alquimia-black">
                {label}{required ? "*" : ""}
            </span>
            <textarea
                value={value}
                rows={rows}
                maxLength={maxLength}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                className={textareaClass}
            />
        </label>
    )
}

function ToggleField({
    label,
    description,
    checked,
    onChange,
}: {
    label: string
    description: string
    checked: boolean
    onChange: (checked: boolean) => void
}) {
    return (
        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3">
            <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-alquimia-black">
                    {label}
                </span>
                <span className="mt-1 block text-[11px] leading-4 text-alquimia-muted">
                    {description}
                </span>
            </span>
            <span
                className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${
                    checked ? "bg-alquimia-black" : "bg-alquimia-cream"
                }`}
            >
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => onChange(event.target.checked)}
                    className="sr-only"
                />
                <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-alquimia-white shadow transition ${
                        checked ? "left-6" : "left-1"
                    }`}
                />
            </span>
        </label>
    )
}

export function ActivityDetailView({
    controller,
}: {
    controller: ActivitiesController
}) {
    const [isTechnicalOpen, setIsTechnicalOpen] = useState(false)
    const currentContent = controller.draft.contentByLanguage[controller.language]
    const moduleName = getActivityTypeLabel(controller.type)
    const singular = getActivitySingularLabel(controller.type)
    const languageLabel = getActivityLanguageLabel(controller.language)

    function setDraft<K extends keyof ActivityDraft>(field: K, value: ActivityDraft[K]) {
        controller.handleDraftChange(field, value)
    }

    function handleStatus(status: ActivityStatus) {
        void controller.handleStatusChange(status)
    }

    return (
        <section className="relative space-y-5 font-alquimia-sans">
            <ActivityNoticeModal
                notice={controller.notice}
                onClose={() => controller.setNotice(null)}
            />

            {controller.isDeleteDetailRequested && (
                <ActivityConfirmModal
                    title={`Eliminar ${singular}`}
                    description={`¿Seguro que deseas eliminar “${controller.draft.contentByLanguage.es.title}”? Dejará de aparecer en el CMS activo y en la página web.`}
                    confirmLabel="Eliminar"
                    isSaving={controller.isSaving}
                    onCancel={() => controller.setIsDeleteDetailRequested(false)}
                    onConfirm={() => void controller.handleDeleteFromDetail()}
                />
            )}

            {controller.isTranslationDeleteRequested && (
                <ActivityConfirmModal
                    title="Eliminar traducción"
                    description="Se eliminará la traducción en inglés. El contenido principal en español no será modificado."
                    confirmLabel="Eliminar traducción"
                    isSaving={controller.isSaving}
                    onCancel={() => controller.setIsTranslationDeleteRequested(false)}
                    onConfirm={() => void controller.handleDeleteTranslation()}
                />
            )}

            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={controller.handleBack}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream"
                        aria-label={`Volver a ${moduleName}`}
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-alquimia-muted">
                            {moduleName} / {controller.isCreating ? "Crear" : "Editar"}
                        </p>
                        <h1 className="mt-1 truncate text-[28px] font-medium leading-tight tracking-[-0.04em] text-alquimia-black">
                            {controller.draft.contentByLanguage.es.title || `Nuevo ${singular}`}
                        </h1>
                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Editando contenido en {languageLabel}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                    <ActivityStatusBadge status={controller.draft.status} />

                    <ActivityLanguageSelector
                        language={controller.language}
                        isOpen={controller.isLanguageOpen}
                        onToggle={() =>
                            controller.setIsLanguageOpen(!controller.isLanguageOpen)
                        }
                        onSelect={(language) => {
                            controller.setLanguage(language)
                            controller.setIsLanguageOpen(false)
                        }}
                    />

                    <div className="relative flex">
                        <button
                            type="button"
                            onClick={() => void controller.handleSave()}
                            disabled={controller.isSaving}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-l-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-wait disabled:opacity-60"
                        >
                            <Save size={14} />
                            {controller.isSaving ? "Guardando..." : "Guardar"}
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                controller.setIsActionsOpen(!controller.isActionsOpen)
                            }
                            disabled={controller.isSaving}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-r-md border-l border-alquimia-white/20 bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90 disabled:opacity-60"
                            aria-label="Abrir acciones"
                        >
                            <ChevronDown size={15} />
                        </button>

                        {controller.isActionsOpen && (
                            <div className="absolute right-0 top-11 z-30 w-52 rounded-xl border border-alquimia-border bg-alquimia-white p-2 shadow-xl">
                                <button
                                    type="button"
                                    onClick={() => void controller.handleSave()}
                                    className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                                >
                                    <Save size={14} />
                                    Guardar cambios
                                </button>

                                {!controller.isCreating && (
                                    <>
                                        {controller.draft.status !== "PUBLISHED" && (
                                            <button
                                                type="button"
                                                onClick={() => handleStatus("PUBLISHED")}
                                                className="mt-1 flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                                            >
                                                <Send size={14} />
                                                Publicar
                                            </button>
                                        )}

                                        {controller.draft.status !== "DRAFT" && (
                                            <button
                                                type="button"
                                                onClick={() => handleStatus("DRAFT")}
                                                className="mt-1 flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                                            >
                                                <Clock3 size={14} />
                                                Volver a borrador
                                            </button>
                                        )}

                                        {controller.draft.status !== "ARCHIVED" && (
                                            <button
                                                type="button"
                                                onClick={() => handleStatus("ARCHIVED")}
                                                className="mt-1 flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                                            >
                                                <Archive size={14} />
                                                Archivar
                                            </button>
                                        )}

                                        {controller.language === "en" &&
                                            hasActivityTranslation(controller.draft) && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        controller.setIsActionsOpen(false)
                                                        controller.setIsTranslationDeleteRequested(true)
                                                    }}
                                                    className="mt-1 flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium text-alquimia-danger transition hover:bg-alquimia-danger/5"
                                                >
                                                    <Globe2 size={14} />
                                                    Eliminar traducción
                                                </button>
                                            )}

                                        <button
                                            type="button"
                                            onClick={() => {
                                                controller.setIsActionsOpen(false)
                                                controller.setIsDeleteDetailRequested(true)
                                            }}
                                            className="mt-2 flex h-9 w-full items-center gap-2 rounded-lg bg-alquimia-danger px-3 text-left text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-danger/90"
                                        >
                                            <Trash2 size={14} />
                                            Eliminar {singular}
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {controller.formError && (
                <div className="rounded-xl border border-alquimia-danger/20 bg-alquimia-danger/5 px-4 py-3 text-[13px] font-medium text-alquimia-danger">
                    {controller.formError}
                </div>
            )}

            {controller.language === "en" && (
                <div className="rounded-xl border border-alquimia-gold bg-alquimia-white px-4 py-3 text-[12px] leading-5 text-alquimia-muted">
                    Estás completando la traducción en inglés. Las fechas, el precio, los enlaces y la imagen se comparten con el contenido base en español.
                </div>
            )}

            <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
                <div className="min-w-0 space-y-5">
                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Contenido principal
                        </h2>
                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Información que se mostrará en el listado y detalle público.
                        </p>

                        <div className="mt-4 space-y-4">
                            <TextField
                                label="Título"
                                value={currentContent.title}
                                required={controller.language === "es"}
                                maxLength={200}
                                placeholder={
                                    controller.type === "ACADEMY"
                                        ? "Introducción al café de especialidad"
                                        : "Festival de Café Boliviano"
                                }
                                onChange={controller.handleTitleChange}
                            />

                            {controller.language === "es" && (
                                <div className="rounded-xl border border-alquimia-border bg-alquimia-soft/50 p-4">
                                    <TextField
                                        label="Dirección web"
                                        value={controller.draft.slug}
                                        required
                                        maxLength={180}
                                        placeholder="nombre-de-la-actividad"
                                        onChange={(value) => setDraft("slug", value)}
                                    />
                                    <p className="mt-2 text-[11px] leading-4 text-alquimia-muted">
                                        Se crea desde el título. Modifícala solo si necesitas otra dirección.
                                    </p>
                                </div>
                            )}

                            <TextAreaField
                                label="Resumen para tarjetas"
                                value={currentContent.shortDescription}
                                rows={3}
                                maxLength={500}
                                placeholder="Resumen breve para el listado público"
                                onChange={(value) =>
                                    controller.handleLocalizedChange("shortDescription", value)
                                }
                            />

                            <TextAreaField
                                label="Descripción"
                                value={currentContent.description}
                                rows={4}
                                maxLength={10000}
                                placeholder="Descripción general de la actividad"
                                onChange={(value) =>
                                    controller.handleLocalizedChange("description", value)
                                }
                            />

                            <TextAreaField
                                label="Contenido completo"
                                value={currentContent.content}
                                rows={8}
                                maxLength={100000}
                                placeholder="Programa, temas, dinámica y demás información"
                                onChange={(value) =>
                                    controller.handleLocalizedChange("content", value)
                                }
                            />
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Fecha y ubicación
                        </h2>
                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Horario y lugar donde se realizará la actividad.
                        </p>

                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <TextField
                                label="Inicio"
                                type="datetime-local"
                                value={controller.draft.startAt}
                                required
                                onChange={(value) => setDraft("startAt", value)}
                            />
                            <TextField
                                label="Finalización"
                                type="datetime-local"
                                value={controller.draft.endAt}
                                required
                                onChange={(value) => setDraft("endAt", value)}
                            />
                            <TextField
                                label="Nombre de la ubicación"
                                value={currentContent.locationName}
                                required={controller.language === "es"}
                                maxLength={200}
                                placeholder="Alquimia Coffee Lab"
                                onChange={(value) =>
                                    controller.handleLocalizedChange("locationName", value)
                                }
                            />
                            <TextField
                                label="Zona horaria"
                                value={controller.draft.timezone}
                                required
                                maxLength={60}
                                onChange={(value) => setDraft("timezone", value)}
                            />
                        </div>

                        <div className="mt-4 space-y-4">
                            <TextAreaField
                                label="Dirección"
                                value={currentContent.locationAddress}
                                required={controller.language === "es"}
                                rows={3}
                                maxLength={500}
                                placeholder="Av. San Martín, Santa Cruz de la Sierra"
                                onChange={(value) =>
                                    controller.handleLocalizedChange("locationAddress", value)
                                }
                            />

                            <TextField
                                label="Enlace del mapa"
                                type="url"
                                value={controller.draft.mapsUrl}
                                maxLength={1000}
                                placeholder="https://maps.google.com/..."
                                onChange={(value) => setDraft("mapsUrl", value)}
                            />

                            {controller.draft.mapsUrl && (
                                <a
                                    href={controller.draft.mapsUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 text-[12px] font-semibold text-alquimia-black hover:underline"
                                >
                                    <ExternalLink size={14} />
                                    Comprobar enlace del mapa
                                </a>
                            )}
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Precio e inscripción
                        </h2>
                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Define el costo, cupos disponibles y el acceso al registro.
                        </p>

                        <div className="mt-4 grid gap-4 md:grid-cols-3">
                            <TextField
                                label="Precio"
                                type="number"
                                value={controller.draft.price}
                                required
                                onChange={(value) => setDraft("price", value)}
                            />
                            <TextField
                                label="Moneda"
                                value={controller.draft.currencyCode}
                                required
                                maxLength={3}
                                onChange={(value) =>
                                    setDraft("currencyCode", value.toUpperCase())
                                }
                            />
                            <TextField
                                label="Capacidad"
                                type="number"
                                value={controller.draft.capacity}
                                onChange={(value) => setDraft("capacity", value)}
                            />
                        </div>

                        <div className="mt-4">
                            <ToggleField
                                label="Habilitar inscripción"
                                description="Muestra un botón de registro en el detalle público."
                                checked={controller.draft.registrationEnabled}
                                onChange={(checked) =>
                                    setDraft("registrationEnabled", checked)
                                }
                            />
                        </div>

                        {controller.draft.registrationEnabled && (
                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                                <TextField
                                    label="Texto del botón"
                                    value={currentContent.registrationLabel}
                                    required={controller.language === "es"}
                                    maxLength={100}
                                    placeholder="INSCRIBIRSE"
                                    onChange={(value) =>
                                        controller.handleLocalizedChange(
                                            "registrationLabel",
                                            value,
                                        )
                                    }
                                />
                                <TextField
                                    label="Enlace de inscripción"
                                    type="url"
                                    value={controller.draft.registrationUrl}
                                    required
                                    maxLength={1000}
                                    placeholder="https://..."
                                    onChange={(value) =>
                                        setDraft("registrationUrl", value)
                                    }
                                />
                            </div>
                        )}
                    </div>
                </div>

                <aside className="min-w-0 space-y-5">
                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Imagen principal
                        </h2>
                        <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                            Es obligatoria para publicar la actividad.
                        </p>
                        <div className="mt-4">
                            <ActivityImageDropzone
                                draft={controller.draft}
                                onChange={controller.handleImageChange}
                            />
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-[15px] font-semibold text-alquimia-black">
                                Publicación
                            </h2>
                            <ActivityStatusBadge status={controller.draft.status} />
                        </div>

                        <div className="mt-4 space-y-3">
                            <ToggleField
                                label="Actividad destacada"
                                description="Aparecerá con prioridad en la página pública."
                                checked={controller.draft.isFeatured}
                                onChange={(checked) => setDraft("isFeatured", checked)}
                            />

                            <label className="block rounded-xl border border-alquimia-border px-4 py-3">
                                <span className="flex items-center gap-2 text-[13px] font-semibold text-alquimia-black">
                                    <Star size={14} />
                                    Orden de visualización
                                </span>
                                <input
                                    type="number"
                                    value={controller.draft.displayOrder}
                                    onChange={(event) =>
                                        setDraft("displayOrder", event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <button
                            type="button"
                            onClick={() => setIsTechnicalOpen((current) => !current)}
                            className="flex w-full items-center justify-between gap-3 text-left"
                        >
                            <span>
                                <span className="block text-[15px] font-semibold text-alquimia-black">
                                    Información técnica
                                </span>
                                <span className="mt-1 block text-[11px] text-alquimia-muted">
                                    Datos de control del registro
                                </span>
                            </span>
                            <ChevronDown
                                size={16}
                                className={`shrink-0 transition ${
                                    isTechnicalOpen ? "rotate-180" : ""
                                }`}
                            />
                        </button>

                        {isTechnicalOpen && (
                            <dl className="mt-4 space-y-3 border-t border-alquimia-border pt-4">
                                <div>
                                    <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-alquimia-muted">
                                        Identificador
                                    </dt>
                                    <dd className="mt-1 break-all text-[11px] text-alquimia-black">
                                        {controller.draft.id || "Se generará al guardar"}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-alquimia-muted">
                                        Creación
                                    </dt>
                                    <dd className="mt-1 text-[11px] text-alquimia-black">
                                        {formatActivityDate(controller.draft.createdAt)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-alquimia-muted">
                                        Última actualización
                                    </dt>
                                    <dd className="mt-1 text-[11px] text-alquimia-black">
                                        {formatActivityDate(controller.draft.updatedAt)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-alquimia-muted">
                                        Publicación
                                    </dt>
                                    <dd className="mt-1 text-[11px] text-alquimia-black">
                                        {formatActivityDate(controller.draft.publishedAt)}
                                    </dd>
                                </div>
                            </dl>
                        )}
                    </div>
                </aside>
            </div>
        </section>
    )
}
