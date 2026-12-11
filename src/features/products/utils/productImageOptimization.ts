import type { ProductMediaRole } from "../types/product.types"

export type ProductImageOptimizationPreset = ProductMediaRole | "WEB_DETAIL"

interface ImageOptimizationSettings {
    maxWidth: number
    maxHeight: number
    quality: number
}

const settingsByPreset: Record<
    ProductImageOptimizationPreset,
    ImageOptimizationSettings
> = {
    MAIN: { maxWidth: 1600, maxHeight: 1600, quality: 0.82 },
    GALLERY: { maxWidth: 1600, maxHeight: 1600, quality: 0.8 },
    THUMBNAIL: { maxWidth: 480, maxHeight: 480, quality: 0.76 },
    BANNER: { maxWidth: 1920, maxHeight: 1080, quality: 0.8 },
    WEB_DETAIL: { maxWidth: 1920, maxHeight: 1920, quality: 0.82 },
}

const compressibleImageTypes = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
])

function createWebpName(fileName: string) {
    const cleanName = fileName.replace(/\.[^.]+$/, "").trim() || "imagen"
    return `${cleanName}.webp`
}

function canvasToWebp(
    canvas: HTMLCanvasElement,
    quality: number,
): Promise<Blob | null> {
    return new Promise((resolve) => {
        canvas.toBlob(resolve, "image/webp", quality)
    })
}

export async function optimizeProductImageForUpload(
    file: File,
    preset: ProductImageOptimizationPreset,
) {
    if (!compressibleImageTypes.has(file.type)) {
        return file
    }

    try {
        const bitmap = await createImageBitmap(file)
        const settings = settingsByPreset[preset]
        const scale = Math.min(
            1,
            settings.maxWidth / bitmap.width,
            settings.maxHeight / bitmap.height,
        )

        if (scale === 1 && file.size <= 350 * 1024) {
            bitmap.close()
            return file
        }

        const canvas = document.createElement("canvas")
        canvas.width = Math.max(1, Math.round(bitmap.width * scale))
        canvas.height = Math.max(1, Math.round(bitmap.height * scale))

        const context = canvas.getContext("2d", { alpha: true })

        if (!context) {
            bitmap.close()
            return file
        }

        context.imageSmoothingEnabled = true
        context.imageSmoothingQuality = "high"
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
        bitmap.close()

        const optimizedBlob = await canvasToWebp(canvas, settings.quality)

        if (!optimizedBlob || (scale === 1 && optimizedBlob.size >= file.size)) {
            return file
        }

        return new File([optimizedBlob], createWebpName(file.name), {
            type: "image/webp",
            lastModified: file.lastModified,
        })
    } catch {
        return file
    }
}
