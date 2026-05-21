import galleryImageOne from "../../../assets/images/alquimia-brew-bar.png"
import galleryImageTwo from "../../../assets/hero.png"
import type { GalleryImageRecord } from "../types/gallery.types"

const MOCK_DELAY = 250

let mockGalleryImages: GalleryImageRecord[] = [
    {
        id: "gallery-1",
        name: "IMG_8896.avif",
        altText: "Interior de Alquimia Specialty Coffee Shop",
        imageUrl: galleryImageOne,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-2",
        name: "IMG_8896.avif",
        altText: "Barra principal de café de especialidad",
        imageUrl: galleryImageTwo,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-3",
        name: "IMG_8896.avif",
        altText: "Zona de preparación de café",
        imageUrl: galleryImageOne,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-4",
        name: "IMG_8896.avif",
        altText: "Experiencia de café en Alquimia",
        imageUrl: galleryImageTwo,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-5",
        name: "IMG_8896.avif",
        altText: "Ambiente interior de cafetería",
        imageUrl: galleryImageOne,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-6",
        name: "IMG_8896.avif",
        altText: "Detalle de barra y mobiliario",
        imageUrl: galleryImageTwo,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-7",
        name: "IMG_8896.avif",
        altText: "Área de atención al cliente",
        imageUrl: galleryImageOne,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-8",
        name: "IMG_8896.avif",
        altText: "Espacio de degustación",
        imageUrl: galleryImageTwo,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-9",
        name: "IMG_8896.avif",
        altText: "Mesa y barra de café",
        imageUrl: galleryImageOne,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-10",
        name: "IMG_8896.avif",
        altText: "Equipamiento de café",
        imageUrl: galleryImageTwo,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-11",
        name: "IMG_8896.avif",
        altText: "Diseño interior de Alquimia",
        imageUrl: galleryImageOne,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
    {
        id: "gallery-12",
        name: "IMG_8896.avif",
        altText: "Café de especialidad en barra",
        imageUrl: galleryImageTwo,
        createdAt: "Abril 23, 2026 9:34 AM",
    },
]

function cloneData<T>(data: T): T {
    return JSON.parse(JSON.stringify(data)) as T
}

function resolveMock<T>(data: T): Promise<T> {
    return new Promise((resolve) => {
        window.setTimeout(() => {
            resolve(cloneData(data))
        }, MOCK_DELAY)
    })
}

function formatCreatedAt() {
    return new Intl.DateTimeFormat("es-BO", {
        month: "long",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date())
}

export async function getMockGalleryImages() {
    return resolveMock(mockGalleryImages)
}

export async function createMockGalleryImage(file: File | null) {
    const imageName = file?.name || "IMG_8896.avif"

    const newImage: GalleryImageRecord = {
        id: `gallery-${Date.now()}`,
        name: imageName,
        altText: "",
        imageUrl: galleryImageOne,
        createdAt: formatCreatedAt(),
    }

    mockGalleryImages = [newImage, ...mockGalleryImages]

    return resolveMock(newImage)
}

export async function updateMockGalleryImageAltText(id: string, altText: string) {
    const currentImage = mockGalleryImages.find((image) => image.id === id)

    if (!currentImage) {
        throw new Error("No se encontró la imagen seleccionada.")
    }

    const updatedImage: GalleryImageRecord = {
        ...currentImage,
        altText,
    }

    mockGalleryImages = mockGalleryImages.map((image) => {
        if (image.id === id) {
            return updatedImage
        }

        return image
    })

    return resolveMock(updatedImage)
}

export async function deleteMockGalleryImage(id: string) {
    mockGalleryImages = mockGalleryImages.filter((image) => image.id !== id)

    return resolveMock(undefined)
}