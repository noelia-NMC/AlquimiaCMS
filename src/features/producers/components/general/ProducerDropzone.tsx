import { useState } from "react"
import { Eye, ImageIcon, Video, X } from "lucide-react"
import type { ProducerImage } from "../../types/producer.types"

interface ProducerDropzoneProps {
    label: string
    image: ProducerImage | null
    onChange: (file: File | null) => void
    mediaType?: "image" | "video"
    helperText?: string
}

export function ProducerDropzone({
    label,
    image,
    onChange,
    mediaType = "image",
    helperText,
}: ProducerDropzoneProps) {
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
                {image?.url && mediaType === "image" ? (
                    <>
                        <img
                            src={image.url}
                            alt={image.name}
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-alquimia-black/25" />
                    </>
                ) : mediaType === "video" ? (
                    <Video
                        size={22}
                        className="relative z-10 text-alquimia-black"
                    />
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
                    accept={
                        mediaType === "video"
                            ? "video/mp4,video/webm"
                            : "image/jpeg,image/jpg,image/png,image/webp,image/gif,image/svg+xml"
                    }
                    className="hidden"
                    onChange={(event) => {
                        onChange(event.target.files?.[0] ?? null)
                        event.currentTarget.value = ""
                    }}
                />
            </label>

            <p className="mt-2 text-[12px] text-alquimia-muted">
                {helperText ||
                    (mediaType === "video"
                        ? "Video MP4 o WEBM. Máximo 200 MB."
                        : "Imagen JPG, PNG, WEBP, GIF o SVG. Máximo 20 MB.")}
            </p>

            {isPreviewOpen && image?.url && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/70 px-4"
                    onClick={() => setIsPreviewOpen(false)}
                >
                    <div
                        className="relative w-full max-w-5xl rounded-2xl bg-alquimia-white p-4 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setIsPreviewOpen(false)}
                            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                            aria-label="Cerrar vista previa"
                        >
                            <X size={18} />
                        </button>

                        {mediaType === "video" ? (
                            <video
                                src={image.url}
                                poster={image.posterUrl}
                                controls
                                className="max-h-[80vh] w-full rounded-xl bg-alquimia-black object-contain"
                            />
                        ) : (
                            <img
                                src={image.url}
                                alt={image.name}
                                className="max-h-[80vh] w-full rounded-xl object-contain"
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
