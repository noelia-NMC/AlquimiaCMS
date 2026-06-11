import { Save, Upload } from "lucide-react"
import type { BuilderImage, CommonTypeOption } from "../types/page.types"
import type { MediaContentFormValues } from "../types/pageContent.types"
import { PageMediaPreview } from "./PageMediaPreview"

interface PageContentMediaFormProps {
    values: MediaContentFormValues
    roleMediaTypes: CommonTypeOption[]
    submitLabel: string
    isSaving?: boolean
    requiresFile?: boolean
    onChange: (
        field: keyof MediaContentFormValues,
        value: string | number | File | null,
    ) => void
    onFileChange: (file: File | null) => void
    onSubmit: () => void
}

function renderTypeOptions(types: CommonTypeOption[], emptyLabel: string) {
    return (
        <>
            <option value="">{emptyLabel}</option>

            {types.map((type) => (
                <option key={type.id} value={type.id}>
                    {type.code}
                </option>
            ))}
        </>
    )
}

export function PageContentMediaForm({
    values,
    roleMediaTypes,
    submitLabel,
    isSaving = false,
    requiresFile = false,
    onChange,
    onFileChange,
    onSubmit,
}: PageContentMediaFormProps) {
    const previewMedia: BuilderImage = {
        id: "preview",
        url: values.url,
        altText: values.altText,
        caption: values.caption,
        imageRole: "",
        imageRoleId: values.imageRoleId,
        displayOrder: values.displayOrder,
        mediaType: values.file?.type.startsWith("video/") ? "VIDEO" : "IMAGE",
    }

    return (
        <div className="mt-5 grid gap-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                <PageMediaPreview
                    media={previewMedia}
                    previewUrl={values.previewUrl}
                    previewMimeType={values.file?.type}
                />

                <label className="block flex-1">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Archivo {requiresFile ? "*" : "opcional para reemplazar"}
                    </span>

                    <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-cream/20 p-4">
                        <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl bg-alquimia-white px-5 py-6 text-center transition hover:bg-alquimia-cream/30">
                            <Upload className="h-6 w-6 text-alquimia-black" />

                            <span className="text-sm font-bold text-alquimia-black">
                                Seleccionar imagen o video
                            </span>

                            <span className="text-xs font-semibold text-alquimia-muted">
                                PNG, JPG, WEBP, SVG, MP4, WEBM, MOV
                            </span>

                            <input
                                type="file"
                                accept="image/*,video/*"
                                className="hidden"
                                onChange={(event) => {
                                    const file = event.target.files?.[0] ?? null

                                    onFileChange(file)

                                    event.target.value = ""
                                }}
                            />
                        </label>

                        {values.file ? (
                            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm font-bold text-alquimia-black">
                                        {values.file.name}
                                    </p>

                                    <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                        Este archivo reemplazará la media actual.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => onFileChange(null)}
                                    className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                >
                                    Quitar selección
                                </button>
                            </div>
                        ) : null}
                    </div>
                </label>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
                {!requiresFile ? (
                    <label className="block md:col-span-2">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            URL actual
                        </span>

                        <input
                            value={values.url}
                            onChange={(event) => onChange("url", event.target.value)}
                            disabled={Boolean(values.file)}
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition disabled:bg-alquimia-cream/40 disabled:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            placeholder="https://..."
                        />
                    </label>
                ) : null}

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Alt text
                    </span>

                    <input
                        value={values.altText}
                        onChange={(event) => onChange("altText", event.target.value)}
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Texto alternativo"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Caption
                    </span>

                    <input
                        value={values.caption}
                        onChange={(event) => onChange("caption", event.target.value)}
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Descripción corta"
                    />
                </label>

                {roleMediaTypes.length > 0 ? (
                    <label className="block">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            Rol de media
                        </span>

                        <select
                            value={values.imageRoleId}
                            onChange={(event) =>
                                onChange("imageRoleId", event.target.value)
                            }
                            className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        >
                            {renderTypeOptions(roleMediaTypes, "Sin asignar")}
                        </select>
                    </label>
                ) : null}

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Orden
                    </span>

                    <input
                        type="number"
                        value={values.displayOrder}
                        onChange={(event) =>
                            onChange("displayOrder", Number(event.target.value))
                        }
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                    />
                </label>
            </div>

            <div className="flex justify-end">
                <button
                    type="button"
                    disabled={isSaving}
                    onClick={onSubmit}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Save className="h-4 w-4" />
                    {isSaving ? "Guardando..." : submitLabel}
                </button>
            </div>
        </div>
    )
}