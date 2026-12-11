import {
    ArrowLeft,
    ChevronDown,
    Eye,
    EyeOff,
    Globe2,
    Save,
    Smartphone,
    Trash2,
} from "lucide-react"
import type { OnboardingController } from "../hooks/useOnboardingManagement"
import type { OnboardingActionType } from "../types/onboarding.types"
import {
    formatOnboardingDate,
    getOnboardingActionLabel,
    hasOnboardingTranslation,
    ONBOARDING_ACTION_OPTIONS,
} from "../utils/onboardingHelpers"
import {
    OnboardingConfirmModal,
    OnboardingImageDropzone,
    OnboardingLanguageSelector,
    OnboardingNoticeModal,
    OnboardingStatusBadge,
} from "./OnboardingUi"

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
    disabled,
}: {
    label: string
    value: string
    onChange: (value: string) => void
    required?: boolean
    placeholder?: string
    maxLength?: number
    type?: string
    disabled?: boolean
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
                disabled={disabled}
                onChange={(event) => onChange(event.target.value)}
                className={`${inputClass} disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted`}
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
            {maxLength && (
                <span className="mt-1 block text-right text-[10px] text-alquimia-muted">
                    {value.length}/{maxLength}
                </span>
            )}
        </label>
    )
}

function ActionTypeSelect({
    label,
    value,
    onChange,
    allowEmpty,
}: {
    label: string
    value: OnboardingActionType | null
    onChange: (value: OnboardingActionType | null) => void
    allowEmpty?: boolean
}) {
    return (
        <label className="block min-w-0">
            <span className="text-[13px] font-medium text-alquimia-black">
                {label}
            </span>
            <select
                value={value || "NONE"}
                onChange={(event) =>
                    onChange(
                        event.target.value === "NONE"
                            ? null
                            : (event.target.value as OnboardingActionType),
                    )
                }
                className={inputClass}
            >
                {allowEmpty && <option value="NONE">Sin acción secundaria</option>}
                {ONBOARDING_ACTION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <p className="mt-2 text-[11px] leading-4 text-alquimia-muted">
                {ONBOARDING_ACTION_OPTIONS.find((option) => option.value === value)
                    ?.description || "No se mostrará un segundo botón."}
            </p>
        </label>
    )
}

export function OnboardingDetailView({
    controller,
}: {
    controller: OnboardingController
}) {
    const currentContent = controller.draft.contentByLanguage[controller.language]
    const previewContent = {
        title:
            currentContent.title || controller.draft.contentByLanguage.es.title,
        description:
            currentContent.description ||
            controller.draft.contentByLanguage.es.description,
        primaryActionLabel:
            currentContent.primaryActionLabel ||
            controller.draft.contentByLanguage.es.primaryActionLabel,
        secondaryActionLabel:
            currentContent.secondaryActionLabel ||
            controller.draft.contentByLanguage.es.secondaryActionLabel,
    }

    return (
        <section className="relative space-y-5 font-alquimia-sans">
            <OnboardingNoticeModal
                notice={controller.notice}
                onClose={() => controller.setNotice(null)}
            />

            {controller.isDeleteDetailRequested && (
                <OnboardingConfirmModal
                    title="Eliminar slide"
                    description={`¿Seguro que deseas eliminar “${controller.draft.contentByLanguage.es.title}”? Se desactivará y dejará de aparecer en la APP.`}
                    confirmLabel="Eliminar"
                    isSaving={controller.isSaving}
                    onCancel={() => controller.setIsDeleteDetailRequested(false)}
                    onConfirm={() => void controller.handleDeleteFromDetail()}
                />
            )}

            {controller.isTranslationDeleteRequested && (
                <OnboardingConfirmModal
                    title="Eliminar traducción"
                    description="Se eliminará la traducción en inglés. La APP volverá a usar el contenido base en español como respaldo."
                    confirmLabel="Eliminar traducción"
                    isSaving={controller.isSaving}
                    onCancel={() =>
                        controller.setIsTranslationDeleteRequested(false)
                    }
                    onConfirm={() => void controller.handleDeleteTranslation()}
                />
            )}

            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={controller.handleBack}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream"
                        aria-label="Volver a Onboarding APP"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-alquimia-muted">
                            Onboarding APP / {controller.isCreating ? "Crear" : "Editar"}
                        </p>
                        <h1 className="mt-1 truncate text-[28px] font-medium leading-tight tracking-[-0.04em] text-alquimia-black">
                            {controller.draft.contentByLanguage.es.title || "Nuevo slide"}
                        </h1>
                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Editando contenido en {controller.language === "es" ? "español" : "inglés"}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                    <OnboardingStatusBadge isActive={controller.draft.isActive} />

                    <OnboardingLanguageSelector
                        language={controller.language}
                        isOpen={controller.isLanguageOpen}
                        onToggle={() => {
                            controller.setIsLanguageOpen(!controller.isLanguageOpen)
                            controller.setIsActionsOpen(false)
                        }}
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
                            onClick={() => {
                                controller.setIsActionsOpen(!controller.isActionsOpen)
                                controller.setIsLanguageOpen(false)
                            }}
                            disabled={controller.isSaving}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-r-md border-l border-alquimia-white/20 bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90 disabled:opacity-60"
                            aria-label="Abrir acciones"
                        >
                            <ChevronDown size={15} />
                        </button>

                        {controller.isActionsOpen && (
                            <div className="absolute right-0 top-11 z-30 w-56 rounded-xl border border-alquimia-border bg-alquimia-white p-2 shadow-xl">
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
                                        {controller.draft.isActive ? (
                                            <button
                                                type="button"
                                                onClick={() => void controller.handleDeactivate()}
                                                className="mt-1 flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                                            >
                                                <EyeOff size={14} />
                                                Desactivar en la APP
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => void controller.handleActivate()}
                                                className="mt-1 flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                                            >
                                                <Eye size={14} />
                                                Activar en la APP
                                            </button>
                                        )}

                                        {controller.language === "en" &&
                                            hasOnboardingTranslation(controller.draft) && (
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
                                            Eliminar slide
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
                    Estás completando la traducción en inglés. La imagen, el código, el orden y los tipos de acción se comparten con el contenido base en español.
                </div>
            )}

            <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                <div className="min-w-0 space-y-5">
                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Contenido principal
                        </h2>
                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Textos que verá el cliente al abrir la aplicación.
                        </p>

                        <div className="mt-4 space-y-4">
                            <TextField
                                label="Título"
                                value={currentContent.title}
                                required={controller.language === "es"}
                                maxLength={200}
                                placeholder={
                                    controller.language === "es"
                                        ? "DESCUBRE LO QUE HACE ÚNICO A TU CAFÉ"
                                        : "DISCOVER WHAT MAKES YOUR COFFEE UNIQUE"
                                }
                                onChange={(value) =>
                                    controller.handleLocalizedChange("title", value)
                                }
                            />

                            <TextAreaField
                                label="Descripción"
                                value={currentContent.description}
                                required={controller.language === "es"}
                                rows={6}
                                maxLength={700}
                                placeholder="Describe el beneficio o función que presenta esta pantalla"
                                onChange={(value) =>
                                    controller.handleLocalizedChange(
                                        "description",
                                        value,
                                    )
                                }
                            />
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Acciones de la APP
                        </h2>
                        <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                            Los tipos indican qué debe hacer la aplicación. No son enlaces ni rutas internas.
                        </p>

                        <div className="mt-4 grid gap-5 lg:grid-cols-2">
                            <div className="space-y-4 rounded-xl border border-alquimia-border bg-alquimia-soft/35 p-4">
                                {controller.language === "es" && (
                                    <ActionTypeSelect
                                        label="Acción principal*"
                                        value={controller.draft.primaryActionType}
                                        onChange={(value) => {
                                            if (value) {
                                                controller.handleDraftChange(
                                                    "primaryActionType",
                                                    value,
                                                )
                                            }
                                        }}
                                    />
                                )}

                                <TextField
                                    label="Etiqueta del botón principal"
                                    value={currentContent.primaryActionLabel}
                                    required={controller.language === "es"}
                                    maxLength={100}
                                    placeholder="SIGUIENTE"
                                    onChange={(value) =>
                                        controller.handleLocalizedChange(
                                            "primaryActionLabel",
                                            value,
                                        )
                                    }
                                />

                                {controller.language === "en" && (
                                    <p className="text-[11px] leading-4 text-alquimia-muted">
                                        Tipo compartido: {getOnboardingActionLabel(controller.draft.primaryActionType)}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-4 rounded-xl border border-alquimia-border bg-alquimia-soft/35 p-4">
                                {controller.language === "es" && (
                                    <ActionTypeSelect
                                        label="Acción secundaria"
                                        value={controller.draft.secondaryActionType}
                                        allowEmpty
                                        onChange={(value) => {
                                            controller.handleDraftChange(
                                                "secondaryActionType",
                                                value,
                                            )

                                            if (!value) {
                                                controller.handleLocalizedChange(
                                                    "secondaryActionLabel",
                                                    "",
                                                )
                                            }
                                        }}
                                    />
                                )}

                                <TextField
                                    label="Etiqueta del botón secundario"
                                    value={currentContent.secondaryActionLabel}
                                    required={
                                        controller.language === "es" &&
                                        Boolean(controller.draft.secondaryActionType)
                                    }
                                    disabled={!controller.draft.secondaryActionType}
                                    maxLength={100}
                                    placeholder="INICIAR SESIÓN"
                                    onChange={(value) =>
                                        controller.handleLocalizedChange(
                                            "secondaryActionLabel",
                                            value,
                                        )
                                    }
                                />

                                {controller.language === "en" && (
                                    <p className="text-[11px] leading-4 text-alquimia-muted">
                                        Tipo compartido: {getOnboardingActionLabel(controller.draft.secondaryActionType)}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {controller.language === "es" && (
                        <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                            <h2 className="text-[15px] font-semibold text-alquimia-black">
                                Configuración del slide
                            </h2>
                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                Identificador técnico y posición dentro del onboarding.
                            </p>

                            <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                                <TextField
                                    label="Código único"
                                    value={controller.draft.code}
                                    required
                                    maxLength={80}
                                    placeholder="COFFEE_DISCOVERY"
                                    onChange={controller.handleCodeChange}
                                />

                                <TextField
                                    label="Orden de visualización"
                                    value={controller.draft.displayOrder}
                                    required
                                    type="number"
                                    onChange={(value) =>
                                        controller.handleDraftChange(
                                            "displayOrder",
                                            value,
                                        )
                                    }
                                />
                            </div>

                            <p className="mt-3 text-[11px] leading-4 text-alquimia-muted">
                                La APP muestra los slides activos de menor a mayor orden.
                            </p>
                        </div>
                    )}
                </div>

                <aside className="min-w-0 space-y-5">
                    <div className="border border-alquimia-border bg-alquimia-white p-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Imagen principal
                        </h2>
                        <p className="mt-1 text-[11px] leading-4 text-alquimia-muted">
                            Debe ser pública y estar activa para mostrar el slide en la APP.
                        </p>

                        <div className="mt-4">
                            <OnboardingImageDropzone
                                draft={controller.draft}
                                onChange={controller.handleImageChange}
                            />
                        </div>
                    </div>

                    <div className="overflow-hidden border border-alquimia-border bg-alquimia-white">
                        <div className="flex items-center justify-between border-b border-alquimia-border px-4 py-3">
                            <div className="flex items-center gap-2">
                                <Smartphone size={16} />
                                <h2 className="text-[13px] font-semibold text-alquimia-black">
                                    Vista previa
                                </h2>
                            </div>
                            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-alquimia-muted">
                                Contenido
                            </span>
                        </div>

                        <div className="bg-alquimia-black p-5 text-center text-alquimia-white">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-alquimia-gold">
                                {controller.draft.code || "NUEVO_SLIDE"}
                            </p>
                            <h3 className="mt-4 text-[18px] font-semibold leading-6 tracking-[-0.03em]">
                                {previewContent.title || "Título del slide"}
                            </h3>
                            <p className="mt-3 text-[11px] leading-5 text-alquimia-white/70">
                                {previewContent.description ||
                                    "La descripción del onboarding aparecerá en este espacio."}
                            </p>

                            <div className="mt-5 space-y-2">
                                <div className="flex h-9 items-center justify-center rounded-lg bg-alquimia-white px-3 text-[11px] font-semibold text-alquimia-black">
                                    {previewContent.primaryActionLabel ||
                                        getOnboardingActionLabel(
                                            controller.draft.primaryActionType,
                                        )}
                                </div>

                                {controller.draft.secondaryActionType && (
                                    <div className="flex h-9 items-center justify-center rounded-lg border border-alquimia-white/35 px-3 text-[11px] font-semibold text-alquimia-white">
                                        {previewContent.secondaryActionLabel ||
                                            getOnboardingActionLabel(
                                                controller.draft.secondaryActionType,
                                            )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {!controller.isCreating && (
                        <div className="border border-alquimia-border bg-alquimia-white p-5">
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-[12px] font-semibold text-alquimia-black">
                                    Visibilidad actual
                                </span>
                                <OnboardingStatusBadge
                                    isActive={controller.draft.isActive}
                                />
                            </div>
                            <dl className="mt-4 space-y-3 border-t border-alquimia-border pt-4 text-[11px]">
                                <div>
                                    <dt className="font-semibold text-alquimia-muted">
                                        Creado
                                    </dt>
                                    <dd className="mt-1 text-alquimia-black">
                                        {formatOnboardingDate(
                                            controller.draft.createdAt,
                                        )}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="font-semibold text-alquimia-muted">
                                        Última edición
                                    </dt>
                                    <dd className="mt-1 text-alquimia-black">
                                        {formatOnboardingDate(
                                            controller.draft.updatedAt,
                                        )}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    )}
                </aside>
            </div>
        </section>
    )
}
