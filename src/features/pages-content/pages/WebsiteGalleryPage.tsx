import { useEffect, useMemo, useState } from "react"
import { GalleryGrid } from "../components/gallery/GalleryGrid"
import { GalleryPageHeader } from "../components/gallery/GalleryPageHeader"
import {
    createMockGalleryImage,
    deleteMockGalleryImage,
    getMockGalleryImages,
    updateMockGalleryImageAltText,
} from "../services/galleryMockService"
import type { GalleryImageRecord } from "../types/gallery.types"

export function WebsiteGalleryPage() {
    const [images, setImages] = useState<GalleryImageRecord[]>([])
    const [query, setQuery] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [openedMenuId, setOpenedMenuId] = useState<string | null>(null)
    const [openedAltTextId, setOpenedAltTextId] = useState<string | null>(null)
    const [altTextValue, setAltTextValue] = useState("")

    async function loadImages() {
        setIsLoading(true)

        try {
            const response = await getMockGalleryImages()
            setImages(response)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadImages()
    }, [])

    const filteredImages = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return images
        }

        return images.filter((image) => {
            return (
                image.name.toLowerCase().includes(cleanQuery) ||
                image.altText.toLowerCase().includes(cleanQuery)
            )
        })
    }, [images, query])

    function handleToggleMenu(id: string) {
        setOpenedAltTextId(null)

        setOpenedMenuId((currentId) => {
            if (currentId === id) {
                return null
            }

            return id
        })
    }

    function handleOpenAltText(image: GalleryImageRecord) {
        setOpenedMenuId(null)
        setOpenedAltTextId(image.id)
        setAltTextValue(image.altText)
    }

    async function handleSaveAltText() {
        if (!openedAltTextId) {
            return
        }

        const updatedImage = await updateMockGalleryImageAltText(openedAltTextId, altTextValue)

        setImages((currentImages) =>
            currentImages.map((image) => {
                if (image.id === updatedImage.id) {
                    return updatedImage
                }

                return image
            }),
        )

        setOpenedAltTextId(null)
        setAltTextValue("")
    }

    async function handleCreate(file: File | null) {
        const createdImage = await createMockGalleryImage(file)
        setImages((currentImages) => [createdImage, ...currentImages])
        setOpenedMenuId(null)
        setOpenedAltTextId(null)
    }

    async function handleDelete(id: string) {
        const shouldDelete = window.confirm("¿Seguro que deseas eliminar esta imagen?")

        if (!shouldDelete) {
            return
        }

        await deleteMockGalleryImage(id)

        setImages((currentImages) => currentImages.filter((image) => image.id !== id))
        setOpenedMenuId(null)
        setOpenedAltTextId(null)
    }

    return (
        <section className="space-y-6">
            <GalleryPageHeader
                totalCount={images.length}
                query={query}
                onQueryChange={setQuery}
                onCreate={(file) => void handleCreate(file)}
            />

            <GalleryGrid
                images={filteredImages}
                isLoading={isLoading}
                openedMenuId={openedMenuId}
                openedAltTextId={openedAltTextId}
                altTextValue={altTextValue}
                onToggleMenu={handleToggleMenu}
                onOpenAltText={handleOpenAltText}
                onAltTextChange={setAltTextValue}
                onSaveAltText={() => void handleSaveAltText()}
                onDelete={(id) => void handleDelete(id)}
            />
        </section>
    )
}