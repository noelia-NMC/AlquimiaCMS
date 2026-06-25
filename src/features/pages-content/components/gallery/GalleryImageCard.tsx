import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import type { GalleryImageRecord } from "../../types/gallery.types"

interface GalleryImageCardProps {
    image: GalleryImageRecord
    isMenuOpen: boolean
    isAltTextOpen: boolean
    altTextValue: string
    onToggleMenu: () => void
    onOpenAltText: () => void
    onAltTextChange: (value: string) => void
    onSaveAltText: () => void
    onDelete: () => void
}

export function GalleryImageCard({
    image,
    isMenuOpen,
    isAltTextOpen,
    altTextValue,
    onToggleMenu,
    onOpenAltText,
    onAltTextChange,
    onSaveAltText,
    onDelete,
}: GalleryImageCardProps) {
    return (
        <div className="relative w-full font-alquimia-sans">
            <div className="relative h-24 overflow-hidden bg-alquimia-cream">
                <img
                    src={image.imageUrl}
                    alt={image.altText || image.name}
                    className="h-full w-full object-cover"
                    draggable={false}
                />

                <button
                    type="button"
                    onClick={onToggleMenu}
                    className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-alquimia-black text-alquimia-white shadow-xl transition hover:bg-alquimia-black/90"
                    aria-label="Abrir acciones de imagen"
                >
                    <MoreHorizontal size={18} />
                </button>

                {isMenuOpen && (
                    <div className="absolute right-1 top-12 z-20 w-32 rounded-md border border-alquimia-border bg-alquimia-white p-1 shadow-xl">
                        <button
                            type="button"
                            onClick={onOpenAltText}
                            className="flex h-9 w-full items-center gap-2 rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                        >
                            <Pencil size={14} />
                            Alt Text
                        </button>

                        <button
                            type="button"
                            onClick={onDelete}
                            className="flex h-9 w-full items-center gap-2 rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                        >
                            <Trash2 size={14} />
                            Delete
                        </button>
                    </div>
                )}
            </div>

            <p className="mt-1 truncate text-center text-[13px] font-medium text-alquimia-black">
                {image.name}
            </p>

            {isAltTextOpen && (
                <div className="absolute left-1/2 top-29.5 z-30 w-56 -translate-x-1/2 rounded-md border border-alquimia-border bg-alquimia-white p-3 shadow-xl">
                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Alt Text
                        </span>

                        <input
                            type="text"
                            value={altTextValue}
                            onChange={(event) => onAltTextChange(event.target.value)}
                            onBlur={onSaveAltText}
                            onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                    onSaveAltText()
                                }
                            }}
                            autoFocus
                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />
                    </label>
                </div>
            )}
        </div>
    )
}