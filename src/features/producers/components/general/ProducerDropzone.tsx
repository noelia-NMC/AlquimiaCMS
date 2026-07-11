import { useState } from "react"
import { Eye, ImageIcon, Play, X } from "lucide-react"
import type { ProducerImage } from "../../types/producer.types"

interface ProducerDropzoneProps {
    label: string
    image: ProducerImage | null
    accept?: string
    helperText?: string
    onChange: (file: File | null) => void
}

export function ProducerDropzone({
    label,
    image,
    accept = "image/*",
    helperText = "o haz clic para buscar un archivo",
    onChange,
}: ProducerDropzoneProps) {
    const [isPreviewOpen, setIsPreviewOpen] = useState(false)

    const isVideo =
        image?.mediaType === "VIDEO" ||
        image?.file?.type.startsWith("video/") ||
        image?.url?.toLowerCase().endsWith(".mp4") ||
        image?.url?.toLowerCase().endsWith(".webm")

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
                        {isVideo ? (
                            <video
                                src={image.url}
                                muted
                                playsInline
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                        ) : (
                            <img
                                src={image.url}
                                alt={image.name}
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                        )}

                        <div className="absolute inset-0 bg-alquimia-black/25" />

                        {isVideo && (
                            <div className="absolute left-1/2 top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-alquimia-white/90 shadow-lg">
                                <Play
                                    size={22}
                                    className="ml-1 text-alquimia-black"
                                    fill="currentColor"
                                />
                            </div>
                        )}
                    </>
                ) : (
                    <ImageIcon
                        size={22}
                        className="relative z-10 text-alquimia-black"
                    />
                )}

                <div className="relative z-10 rounded-md bg-alquimia-white/90 px-3 py-2 shadow-sm">
                    <span className="block text-[13px] font-medium text-alquimia-black">
                        {image ? image.name : "Arrastra un archivo aquí"}
                    </span>

                    <span className="mt-1 block text-[12px] text-alquimia-muted">
                        {image ? `${image.dimensions} | ${image.size}` : helperText}
                    </span>
                </div>

                <input
                    type="file"
                    accept={accept}
                    className="hidden"
                    onChange={(event) =>
                        onChange(event.target.files?.[0] ?? null)
                    }
                />
            </label>

            {isPreviewOpen && image?.url && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/70 px-4">
                    <div className="relative w-full max-w-5xl rounded-2xl bg-alquimia-white p-4 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setIsPreviewOpen(false)}
                            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                        >
                            <X size={18} />
                        </button>

                        {isVideo ? (
                            <video
                                src={image.url}
                                controls
                                autoPlay
                                className="max-h-[80vh] w-full rounded-xl object-contain"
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