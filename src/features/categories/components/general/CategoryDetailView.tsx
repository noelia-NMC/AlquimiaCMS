import { useState } from "react"
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    Save,
    Trash2,
    XCircle,
} from "lucide-react"
import type { CategoryNotice } from "../../hooks/useCategoriesManagement"
import type {
    CategoryLanguage,
    CategoryPayload,
    CategoryRecord,
} from "../../types/category.types"
import { CategoryDropzone } from "./CategoryDropzone"
import { CategoryLanguageSelector } from "./CategoryLanguageSelector"
import { CategoryStatusBadge } from "./CategoryStatusBadge"

interface CategoryDetailViewProps {
    draft: CategoryPayload
    parentCategoryOptions: CategoryRecord[]
    language: CategoryLanguage
    isCreating: boolean
    isSaving: boolean
    isLanguageOpen: boolean
    error: string
    notice: CategoryNotice | null
    onCloseNotice: () => void
    onBack: () => void
    onDraftChange: (
        field: keyof CategoryPayload,
        value: CategoryPayload[keyof CategoryPayload],
    ) => void
    onLocalizedChange: (
        field: "name" | "slug" | "description",
        value: string,
    ) => void
    onNameChange: (value: string) => void
    onSave: () => void
    onDelete: () => void
    onLanguageToggle: () => void
    onLanguageSelect: (language: CategoryLanguage) => void
    onMainImageChange: (file: File | null) => void
}

function CategoryNoticeModal({
    notice,
    onClose,
}: {
    notice: CategoryNotice | null
    onClose: () => void
}) {
    if (!notice) {
        return null
    }

    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                        isSuccess
                            ? "bg-alquimia-success/10 text-alquimia-success"
                            : "bg-alquimia-danger/10 text-alquimia-danger"
                    }`}
                >
                    {isSuccess ? (
                        <CheckCircle2 size={26} />
                    ) : (
                        <XCircle size={26} />
                    )}
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    {isSuccess ? "Acción completada" : "No se pudo completar"}
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    {notice.message}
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

function DeleteConfirmModal({
    categoryName,
    isSaving,
    onCancel,
    onConfirm,
}: {
    categoryName: string
    isSaving: boolean
    onCancel: () => void
    onConfirm: () => void
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-alquimia-gold/10 text-alquimia-gold">
                    <AlertTriangle size={26} />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    Eliminar categoría
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    ¿Seguro que deseas eliminar{" "}
                    <span className="font-semibold text-alquimia-black">
                        {categoryName || "esta categoría"}
                    </span>
                    ? La categoría dejará de estar disponible.
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-danger px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-danger/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Trash2 size={15} />
                        {isSaving ? "Eliminando..." : "Eliminar"}
                    </button>
                </div>
            </div>
        </div>
    )
}

export function CategoryDetailView({
    draft,
    parentCategoryOptions,
    language,
    isCreating,
    isSaving,
    isLanguageOpen,
    error,
    notice,
    onCloseNotice,
    onBack,
    onDraftChange,
    onLocalizedChange,
    onNameChange,
    onSave,
    onDelete,
    onLanguageToggle,
    onLanguageSelect,
    onMainImageChange,
}: CategoryDetailViewProps) {
    const languageLabel = language === "es" ? "Español" : "Inglés base"
    const isChildCategory = Boolean(draft.parentId)
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)

    return (
        <section className="space-y-5 font-alquimia-sans">
            <CategoryNoticeModal notice={notice} onClose={onCloseNotice} />

            {isDeleteOpen && (
                <DeleteConfirmModal
                    categoryName={draft.name.en || draft.name.es}
                    isSaving={isSaving}
                    onCancel={() => setIsDeleteOpen(false)}
                    onConfirm={() => {
                        setIsDeleteOpen(false)
                        onDelete()
                    }}
                />
            )}

            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream"
                        aria-label="Volver a categorías"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <h1 className="truncate text-[28px] font-medium leading-tight tracking-[-0.04em] text-alquimia-black">
                            {
                                draft.name[language] ||
                                (isChildCategory
                                    ? "Nueva subcategoría"
                                    : "Nueva categoría")
                            }
                        </h1>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Editando contenido en {languageLabel}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 md:justify-end">
                    <CategoryStatusBadge
                        isActive={draft.isActive}
                        isVisible={draft.isVisible}
                    />

                    <CategoryLanguageSelector
                        language={language}
                        isOpen={isLanguageOpen}
                        onToggle={onLanguageToggle}
                        onSelect={onLanguageSelect}
                    />

                    <button
                        type="button"
                        onClick={onSave}
                        disabled={isSaving}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Save size={14} />
                        {isSaving ? "Guardando..." : "Guardar"}
                    </button>

                    {!isCreating && (
                        <button
                            type="button"
                            onClick={() => setIsDeleteOpen(true)}
                            disabled={isSaving}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-danger px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-danger/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Trash2 size={14} />
                            Eliminar
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="rounded-md border border-alquimia-danger/20 bg-alquimia-danger/5 px-3 py-2 text-[13px] font-medium text-alquimia-danger">
                    {error}
                </div>
            )}

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-5">
                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Contenido de la categoría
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
                                    placeholder="Ejemplo: Ground coffee"
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            {isAdvancedOpen && (
                            <label className="block rounded-lg border border-alquimia-border bg-alquimia-soft/50 p-4">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Dirección web de la categoría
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
                                    rows={5}
                                    placeholder="Describe qué productos estarán dentro de esta categoría."
                                    className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Imagen de la categoría
                        </h2>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Selecciona una imagen y revisa la vista previa antes de guardar.
                        </p>

                        <div className="mt-4">
                            <CategoryDropzone
                                label="Imagen principal"
                                image={draft.mainImage}
                                onChange={onMainImageChange}
                            />
                        </div>
                    </div>
                </div>

                <aside className="space-y-5">
                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Organización
                        </h2>

                        <div className="mt-4 space-y-4">
                            <div>
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Tipo de categoría
                                </span>

                                <div className="mt-2 rounded-md border border-alquimia-black bg-alquimia-cream px-3 py-3">
                                    <p className="text-[13px] font-semibold text-alquimia-black">
                                        {isChildCategory
                                            ? "Subcategoría"
                                            : "Categoría principal"}
                                    </p>

                                    <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                                        {isChildCategory
                                            ? "Esta subcategoría pertenece a la categoría indicada debajo."
                                            : "Esta categoría se encuentra en el nivel principal del catálogo."}
                                    </p>
                                </div>
                            </div>

                            {isChildCategory && (
                                <label className="block">
                                    <span className="text-[13px] font-medium text-alquimia-black">
                                        Categoría padre
                                    </span>

                                    <select
                                        value={draft.parentId}
                                        onChange={(event) =>
                                            onDraftChange("parentId", event.target.value)
                                        }
                                        className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                    >
                                        {parentCategoryOptions.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name[language] ||
                                                    category.name.en ||
                                                    category.name.es ||
                                                    "Categoría sin nombre"}
                                            </option>
                                        ))}
                                    </select>

                                    <span className="mt-1 block text-[12px] leading-5 text-alquimia-muted">
                                        Puedes mover esta subcategoría a otra categoría principal sin eliminarla.
                                    </span>
                                </label>
                            )}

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

                            <button
                                type="button"
                                onClick={() => setIsAdvancedOpen((current) => !current)}
                                className="w-full rounded-lg border border-alquimia-border px-3 py-2 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black"
                            >
                                {isAdvancedOpen
                                    ? "Ocultar opciones avanzadas"
                                    : "Mostrar opciones avanzadas"}
                            </button>
                        </div>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                            Estado
                        </h2>

                        <div className="mt-4 space-y-3">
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
                                    Categoría activa
                                    <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                                        Una categoría inactiva no se muestra públicamente.
                                    </span>
                                </span>
                            </label>

                            <label className="flex items-start gap-2">
                                <input
                                    type="checkbox"
                                    checked={draft.isVisible}
                                    onChange={(event) =>
                                        onDraftChange("isVisible", event.target.checked)
                                    }
                                    className="mt-0.5 h-4 w-4 rounded border-alquimia-border"
                                />

                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Visible en la web
                                    <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                                        Puedes ocultarla sin cambiar su estado administrativo.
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
