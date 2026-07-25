import { useState } from "react"
import { Eye, ImageIcon, X } from "lucide-react"
import type { CategoryImage } from "../../types/category.types"

interface CategoryDropzoneProps {
    label: string
    image: CategoryImage | null
    onChange: (file: File | null) => void
}

export function CategoryDropzone({
    label,
    image,
    onChange,
}: CategoryDropzoneProps) {
    const [isPreviewOpen, setIsPreviewOpen] = useState(false)

    return (
        <div>
            <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-alquimia-black">
                    {label}
                </span>

                {image && (
                    <div className="flex items-center gap-3">
                        {image.url && (
                            <button
                                type="button"
                                onClick={() => setIsPreviewOpen(true)}
                                className="inline-flex items-center gap-1 text-[12px] font-semibold text-alquimia-black transition hover:text-alquimia-gold"
                            >
                                <Eye size={14} />
                                Ver
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => onChange(null)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80"
                        >
                            <X size={14} />
                            Quitar
                        </button>
                    </div>
                )}
            </div>

            <label className="group relative flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-md border border-alquimia-border bg-alquimia-cream/25 px-4 py-5 text-center transition hover:bg-alquimia-soft">
                {image?.url ? (
                    <>
                        <img
                            src={image.url}
                            alt={image.name}
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-alquimia-black/25" />
                    </>
                ) : (
                    <ImageIcon
                        size={22}
                        className="relative z-10 text-alquimia-black"
                    />
                )}

                <div className="relative z-10 rounded-md bg-alquimia-white/90 px-3 py-2 shadow-sm">
                    <span className="block text-[13px] font-medium text-alquimia-black">
                        {image ? image.name : "Arrastra una imagen aquí"}
                    </span>

                    <span className="mt-1 block text-[12px] text-alquimia-muted">
                        {image
                            ? `${image.dimensions} | ${image.size}`
                            : "o haz clic para buscar un archivo"}
                    </span>
                </div>

                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                        onChange(event.target.files?.[0] ?? null)
                        event.currentTarget.value = ""
                    }}
                />
            </label>

            <p className="mt-2 text-[12px] text-alquimia-muted">
                Imagen JPG, PNG, WEBP, GIF o SVG. Máximo 20 MB.
            </p>

            {isPreviewOpen && image?.url && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/70 px-4"
                    onClick={() => setIsPreviewOpen(false)}
                >
                    <div
                        className="relative max-h-[86vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-alquimia-white p-3 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setIsPreviewOpen(false)}
                            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                            aria-label="Cerrar vista previa"
                        >
                            <X size={17} />
                        </button>

                        <img
                            src={image.url}
                            alt={image.name}
                            className="max-h-[78vh] w-full rounded-xl object-contain"
                        />
                    </div>
                </div>
            )}
        </div>
    )
}
