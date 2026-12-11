import { ImagePlus, Trash2 } from "lucide-react"
import type { ProducerImage } from "../../types/producer.types"

interface ProducerGalleryEditorProps {
    images: ProducerImage[]
    onAdd: (files: File[]) => void
    onRemove: (index: number) => void
}

export function ProducerGalleryEditor({
    images,
    onAdd,
    onRemove,
}: ProducerGalleryEditorProps) {
    return (
        <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-[13px] font-medium text-alquimia-black">
                        Galería de la finca y el productor
                    </p>
                    <p className="mt-1 text-[12px] text-alquimia-muted">
                        Puedes agregar varias imágenes y quitar las que ya no correspondan.
                    </p>
                </div>

                <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-alquimia-black px-3 text-[12px] font-semibold text-alquimia-black transition hover:bg-alquimia-black hover:text-alquimia-white">
                    <ImagePlus size={15} />
                    Agregar imágenes
                    <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif,image/svg+xml"
                        className="hidden"
                        onChange={(event) => {
                            onAdd(Array.from(event.target.files || []))
                            event.currentTarget.value = ""
                        }}
                    />
                </label>
            </div>

            {images.length === 0 ? (
                <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-alquimia-border bg-alquimia-cream/25 px-4 py-5 text-center transition hover:bg-alquimia-soft">
                    <ImagePlus size={22} className="text-alquimia-black" />
                    <span className="mt-2 text-[13px] font-medium text-alquimia-black">
                        Selecciona imágenes para la galería
                    </span>
                    <span className="mt-1 text-[12px] text-alquimia-muted">
                        JPG, PNG, WEBP, GIF o SVG. Máximo 20 MB por imagen.
                    </span>
                    <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif,image/svg+xml"
                        className="hidden"
                        onChange={(event) => {
                            onAdd(Array.from(event.target.files || []))
                            event.currentTarget.value = ""
                        }}
                    />
                </label>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {images.map((image, index) => (
                        <div
                            key={image.id || image.url || `${image.name}-${index}`}
                            className="overflow-hidden rounded-md border border-alquimia-border bg-alquimia-white"
                        >
                            <div className="aspect-[4/3] bg-alquimia-soft">
                                {image.url ? (
                                    <img
                                        src={image.url}
                                        alt={image.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center">
                                        <ImagePlus
                                            size={22}
                                            className="text-alquimia-muted"
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-between gap-3 px-3 py-2">
                                <p className="min-w-0 truncate text-[12px] font-medium text-alquimia-black">
                                    {image.name}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => onRemove(index)}
                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-alquimia-danger transition hover:bg-alquimia-danger/5"
                                    aria-label={`Quitar ${image.name}`}
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
