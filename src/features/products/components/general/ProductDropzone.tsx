import {
    useId,
    useRef,
    useState,
    type ChangeEvent,
    type DragEvent,
} from "react"
import { Eye, ImageIcon, Upload, Video, X } from "lucide-react"
import type { ProductImage } from "../../types/product.types"
import { validateProductMediaFile } from "../../utils/productValidation"

interface ProductDropzoneProps {
    label: string
    image: ProductImage | null
    onChange: (file: File | null) => void
    disabled?: boolean
    helperText?: string
}

const PRODUCT_MEDIA_ACCEPT =
    ".jpg,.jpeg,.png,.webp,.gif,.svg,.mp4,.webm,image/jpeg,image/png,image/webp,image/gif,image/svg+xml,video/mp4,video/webm"

export function ProductDropzone({
    label,
    image,
    onChange,
    disabled = false,
    helperText = "Imágenes hasta 20 MB. Videos MP4 o WEBM hasta 15 MB.",
}: ProductDropzoneProps) {
    const inputId = useId()
    const inputRef = useRef<HTMLInputElement>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [isPreviewOpen, setIsPreviewOpen] = useState(false)
    const [error, setError] = useState("")

    function selectFile(file: File | null) {
        if (!file) {
            return
        }

        const validationError = validateProductMediaFile(file, label)

        if (validationError) {
            setError(validationError)
            return
        }

        setError("")
        onChange(file)
    }

    function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
        selectFile(event.target.files?.[0] ?? null)
        event.target.value = ""
    }

    function handleDragOver(event: DragEvent<HTMLDivElement>) {
        event.preventDefault()

        if (!disabled) {
            event.dataTransfer.dropEffect = "copy"
            setIsDragging(true)
        }
    }

    function handleDragLeave(event: DragEvent<HTMLDivElement>) {
        event.preventDefault()

        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsDragging(false)
        }
    }

    function handleDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault()
        setIsDragging(false)

        if (!disabled) {
            selectFile(event.dataTransfer.files?.[0] ?? null)
        }
    }

    function handleRemove() {
        setError("")
        setIsPreviewOpen(false)
        onChange(null)

        if (inputRef.current) {
            inputRef.current.value = ""
        }
    }

    const isVideo = Boolean(image?.file.type.startsWith("video/"))

    return (
        <div>
            <div className="mb-2 flex items-center justify-between gap-3">
                <label
                    htmlFor={inputId}
                    className="text-[13px] font-medium text-alquimia-black"
                >
                    {label}
                </label>

                {image && (
                    <div className="flex items-center gap-3">
                        {image.url && (
                            <button
                                type="button"
                                onClick={() => setIsPreviewOpen(true)}
                                disabled={disabled}
                                className="inline-flex items-center gap-1 text-[12px] font-semibold text-alquimia-black transition hover:text-alquimia-gold disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Eye size={14} />
                                Ver
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={handleRemove}
                            disabled={disabled}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <X size={14} />
                            Quitar
                        </button>
                    </div>
                )}
            </div>

            <div
                onDragEnter={handleDragOver}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`group relative flex min-h-40 flex-col items-center justify-center overflow-hidden rounded-md border px-4 py-5 text-center transition ${
                    disabled
                        ? "cursor-not-allowed border-alquimia-border bg-alquimia-soft opacity-70"
                        : isDragging
                          ? "border-alquimia-gold bg-alquimia-cream shadow-sm"
                          : "border-alquimia-border bg-alquimia-cream/25 hover:border-alquimia-gold hover:bg-alquimia-soft"
                }`}
            >
                {image?.url ? (
                    <>
                        {isVideo ? (
                            <video
                                src={image.url}
                                className="absolute inset-0 h-full w-full object-cover"
                                muted
                                playsInline
                            />
                        ) : (
                            <img
                                src={image.url}
                                alt={image.name}
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                        )}
                        <div className="absolute inset-0 bg-alquimia-black/35" />
                    </>
                ) : (
                    <div className="relative z-10 flex items-center gap-2 text-alquimia-black">
                        <ImageIcon size={24} />
                        <Video size={24} />
                    </div>
                )}

                <label
                    htmlFor={inputId}
                    className={`relative z-10 mt-3 rounded-md bg-alquimia-white/95 px-4 py-2.5 shadow-sm ${
                        disabled ? "cursor-not-allowed" : "cursor-pointer"
                    }`}
                >
                    <span className="flex items-center justify-center gap-2 text-[13px] font-semibold text-alquimia-black">
                        <Upload size={14} />
                        {isDragging
                            ? "Suelta el archivo aquí"
                            : image
                              ? "Cambiar archivo"
                              : "Arrastra una foto o video aquí"}
                    </span>

                    <span className="mt-1 block text-[12px] text-alquimia-muted">
                        {image
                            ? `${image.name} · ${image.dimensions} · ${image.size}`
                            : "o haz clic para buscar un archivo"}
                    </span>
                </label>

                <input
                    ref={inputRef}
                    id={inputId}
                    type="file"
                    accept={PRODUCT_MEDIA_ACCEPT}
                    disabled={disabled}
                    className="sr-only"
                    onChange={handleInputChange}
                />
            </div>

            <p
                className={`mt-2 text-[12px] ${
                    error ? "font-medium text-alquimia-danger" : "text-alquimia-muted"
                }`}
                role={error ? "alert" : undefined}
            >
                {error || helperText}
            </p>

            {isPreviewOpen && image?.url && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/70 px-4"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Vista previa de ${label}`}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsPreviewOpen(false)
                        }
                    }}
                >
                    <div className="relative max-h-[86vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-alquimia-white p-3 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setIsPreviewOpen(false)}
                            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                            aria-label="Cerrar vista previa"
                        >
                            <X size={17} />
                        </button>

                        {isVideo ? (
                            <video
                                src={image.url}
                                controls
                                autoPlay
                                className="max-h-[78vh] w-full rounded-xl object-contain"
                            />
                        ) : (
                            <img
                                src={image.url}
                                alt={image.name}
                                className="max-h-[78vh] w-full rounded-xl object-contain"
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
