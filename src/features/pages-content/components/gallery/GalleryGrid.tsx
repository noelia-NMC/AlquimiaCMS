import type { GalleryImageRecord } from "../../types/gallery.types"
import { GalleryImageCard } from "./GalleryImageCard"

interface GalleryGridProps {
    images: GalleryImageRecord[]
    isLoading: boolean
    openedMenuId: string | null
    openedAltTextId: string | null
    altTextValue: string
    onToggleMenu: (id: string) => void
    onOpenAltText: (image: GalleryImageRecord) => void
    onAltTextChange: (value: string) => void
    onSaveAltText: () => void
    onDelete: (id: string) => void
}

export function GalleryGrid({
    images,
    isLoading,
    openedMenuId,
    openedAltTextId,
    altTextValue,
    onToggleMenu,
    onOpenAltText,
    onAltTextChange,
    onSaveAltText,
    onDelete,
}: GalleryGridProps) {
    if (isLoading) {
        return (
            <div className="border border-alquimia-border bg-alquimia-white px-5 py-10 text-center text-sm text-alquimia-muted">
                Cargando galería...
            </div>
        )
    }

    if (images.length === 0) {
        return (
            <div className="border border-alquimia-border bg-alquimia-white px-5 py-10 text-center text-sm text-alquimia-muted">
                No se encontraron imágenes.
            </div>
        )
    }

    return (
        <section className="grid grid-cols-2 gap-x-3 gap-y-5 font-alquimia-sans sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-7">
            {images.map((image) => (
                <GalleryImageCard
                    key={image.id}
                    image={image}
                    isMenuOpen={openedMenuId === image.id}
                    isAltTextOpen={openedAltTextId === image.id}
                    altTextValue={altTextValue}
                    onToggleMenu={() => onToggleMenu(image.id)}
                    onOpenAltText={() => onOpenAltText(image)}
                    onAltTextChange={onAltTextChange}
                    onSaveAltText={onSaveAltText}
                    onDelete={() => onDelete(image.id)}
                />
            ))}
        </section>
    )
}