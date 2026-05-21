import { ArrowLeft, ChevronDown, Trash2 } from "lucide-react"
import type { CoffeeLanguage, CoffeePayload, CoffeeStatus } from "../../types/coffee.types"
import { CoffeeChipSelect } from "./CoffeeChipSelect"
import { CoffeeDropzone } from "./CoffeeDropzone"
import { CoffeeLanguageSelector } from "./CoffeeLanguageSelector"
import { CoffeeScoreInput } from "./CoffeeScoreInput"
import { CoffeeStatusBadge } from "./CoffeeStatusBadge"

interface CoffeeDetailViewProps {
    draft: CoffeePayload
    language: CoffeeLanguage
    isCreating: boolean
    isSaving: boolean
    isActionsOpen: boolean
    isLanguageOpen: boolean
    error: string
    onBack: () => void
    onDraftChange: (field: keyof CoffeePayload, value: CoffeePayload[keyof CoffeePayload]) => void
    onLocalizedChange: (field: "name" | "slug" | "notes", value: string) => void
    onNameChange: (value: string) => void
    onSave: () => void
    onDelete: () => void
    onSetStatus: (status: CoffeeStatus) => void
    onToggleActions: () => void
    onLanguageToggle: () => void
    onLanguageSelect: (language: CoffeeLanguage) => void
    onImageChange: (file: File | null) => void
    onSensoryImageChange: (file: File | null) => void
}

const producerOptions = ["Carmelo Yujra", "Finca Alquimia", "Alejandra Schamisseddine"]
const varietyOptions = ["Geisha", "Caturra", "Typica", "Bourbon"]
const processOptions = ["Lavado", "Natural", "Honey"]
const grindOptions = ["En grano", "Molido"]
const equipmentOptions = ["Equipamiento 1", "Equipamiento 2", "Equipamiento 3", "Equipamiento 4"]
const productOptions = ["Producto 1", "Producto 2", "Producto 3", "Producto 4"]

export function CoffeeDetailView({
    draft,
    language,
    isCreating,
    isSaving,
    isActionsOpen,
    isLanguageOpen,
    error,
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
    onImageChange,
    onSensoryImageChange,
}: CoffeeDetailViewProps) {
    return (
        <section className="space-y-5 font-alquimia-sans">
            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream"
                        aria-label="Volver a cafés"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <h1 className="truncate text-[28px] font-medium leading-tight tracking-[-0.04em] text-alquimia-black">
                        {draft.name[language] || "Nuevo Café"}
                    </h1>
                </div>

                <div className="flex flex-wrap items-center gap-4 md:justify-end">
                    <CoffeeStatusBadge status={draft.status} />

                    <CoffeeLanguageSelector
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

            <div className="space-y-5">
                <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                    <div className="space-y-4">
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
                                Slug*
                            </span>

                            <input
                                type="text"
                                value={draft.slug[language]}
                                onChange={(event) => onLocalizedChange("slug", event.target.value)}
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />

                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                www.alquimia.com/cafes/{draft.slug[language] || "nuevo-cafe"}
                            </p>
                        </label>

                        <CoffeeDropzone
                            label="Imagen*"
                            image={draft.image}
                            onChange={onImageChange}
                        />

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Notas*
                            </span>

                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                Sepáralas por una coma
                            </p>

                            <input
                                type="text"
                                value={draft.notes[language]}
                                onChange={(event) => onLocalizedChange("notes", event.target.value)}
                                className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Productor*
                                </span>

                                <select
                                    value={draft.producer}
                                    onChange={(event) => onDraftChange("producer", event.target.value)}
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                >
                                    <option value="">Seleccionar</option>
                                    {producerOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Precio*
                                </span>

                                <div className="mt-2 flex h-10 items-center rounded-md border border-alquimia-border bg-alquimia-white px-3">
                                    <input
                                        type="text"
                                        value={draft.price}
                                        onChange={(event) => onDraftChange("price", event.target.value)}
                                        className="h-full flex-1 bg-transparent text-[13px] text-alquimia-black outline-none"
                                    />

                                    <span className="text-[12px] text-alquimia-muted">Bs</span>
                                </div>
                            </label>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Variedad*
                                </span>

                                <select
                                    value={draft.variety}
                                    onChange={(event) => onDraftChange("variety", event.target.value)}
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                >
                                    <option value="">Seleccionar</option>
                                    {varietyOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Proceso*
                                </span>

                                <select
                                    value={draft.process}
                                    onChange={(event) => onDraftChange("process", event.target.value)}
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                >
                                    <option value="">Seleccionar</option>
                                    {processOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Molienda*
                                </span>

                                <select
                                    value={draft.grind}
                                    onChange={(event) => onDraftChange("grind", event.target.value)}
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                >
                                    <option value="">Seleccionar</option>
                                    {grindOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-muted">
                                    Altitud según finca seleccionada
                                </span>

                                <input
                                    type="text"
                                    value={draft.altitude}
                                    onChange={(event) => onDraftChange("altitude", event.target.value)}
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-cream/25 px-3 text-[13px] text-alquimia-muted outline-none"
                                />
                            </label>
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 border border-alquimia-border bg-alquimia-white px-5 py-5 md:grid-cols-2">
                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Precio FOB*
                        </span>

                        <input
                            type="text"
                            value={draft.fobPrice}
                            onChange={(event) => onDraftChange("fobPrice", event.target.value)}
                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />
                    </label>

                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Puntaje de cata*
                        </span>

                        <input
                            type="text"
                            value={draft.cuppingScore}
                            onChange={(event) => onDraftChange("cuppingScore", event.target.value)}
                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />
                    </label>

                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            ID del lote*
                        </span>

                        <input
                            type="text"
                            value={draft.lotId}
                            onChange={(event) => onDraftChange("lotId", event.target.value)}
                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />
                    </label>

                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Fecha de compra*
                        </span>

                        <input
                            type="text"
                            value={draft.purchaseDate}
                            onChange={(event) => onDraftChange("purchaseDate", event.target.value)}
                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />
                    </label>
                </div>

                <div className="space-y-4 border border-alquimia-border bg-alquimia-white px-5 py-5">
                    <CoffeeDropzone
                        label="Perfil sensorial*"
                        image={draft.sensoryProfileImage}
                        onChange={onSensoryImageChange}
                    />

                    <div className="grid gap-4 md:grid-cols-4">
                        <CoffeeScoreInput
                            label="Acidez*"
                            value={draft.acidity}
                            onChange={(value) => onDraftChange("acidity", value)}
                        />
                        <CoffeeScoreInput
                            label="Balance*"
                            value={draft.balance}
                            onChange={(value) => onDraftChange("balance", value)}
                        />
                        <CoffeeScoreInput
                            label="Dulzura*"
                            value={draft.sweetness}
                            onChange={(value) => onDraftChange("sweetness", value)}
                        />
                        <CoffeeScoreInput
                            label="Cuerpo*"
                            value={draft.body}
                            onChange={(value) => onDraftChange("body", value)}
                        />
                    </div>
                </div>

                <div className="space-y-4 border border-alquimia-border bg-alquimia-white px-5 py-5">
                    <CoffeeChipSelect
                        label="Equipamiento recomendado"
                        helper="Máximo 4"
                        values={draft.recommendedEquipment}
                        options={equipmentOptions}
                        onChange={(values) => onDraftChange("recommendedEquipment", values)}
                    />

                    <CoffeeChipSelect
                        label="Productos relacionados"
                        helper="Máximo 4"
                        values={draft.relatedProducts}
                        options={productOptions}
                        onChange={(values) => onDraftChange("relatedProducts", values)}
                    />
                </div>
            </div>
        </section>
    )
}