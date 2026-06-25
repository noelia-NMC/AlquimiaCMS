import { ImageIcon, Video } from "lucide-react"
import type { BuilderImage } from "../types/page.types"

interface PageMediaPreviewProps {
    media: BuilderImage
    previewUrl?: string
    previewMimeType?: string
}

function getCleanUrl(url: string) {
    return url.split("?")[0].split("#")[0].toLowerCase()
}

function isVideoMedia(media: BuilderImage, previewMimeType?: string) {
    if (previewMimeType?.startsWith("video/")) {
        return true
    }

    const mediaType = media.mediaType.trim().toUpperCase()
    const url = getCleanUrl(media.url)

    return (
        mediaType.includes("VIDEO") ||
        url.endsWith(".mp4") ||
        url.endsWith(".webm") ||
        url.endsWith(".mov") ||
        url.endsWith(".m4v") ||
        url.endsWith(".ogg")
    )
}

function isImageMedia(media: BuilderImage, previewMimeType?: string) {
    if (previewMimeType?.startsWith("image/")) {
        return true
    }

    const mediaType = media.mediaType.trim().toUpperCase()
    const url = getCleanUrl(media.url)

    return (
        mediaType.includes("IMAGE") ||
        url.endsWith(".png") ||
        url.endsWith(".jpg") ||
        url.endsWith(".jpeg") ||
        url.endsWith(".webp") ||
        url.endsWith(".gif") ||
        url.endsWith(".svg") ||
        url.endsWith(".avif")
    )
}

export function PageMediaPreview({
    media,
    previewUrl,
    previewMimeType,
}: PageMediaPreviewProps) {
    const sourceUrl = previewUrl || media.url
    const isVideo = isVideoMedia(media, previewMimeType)
    const isImage = isImageMedia(media, previewMimeType)

    if (!sourceUrl) {
        return (
            <div className="flex h-24 w-full items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-cream/40 text-alquimia-muted sm:h-28 sm:w-40">
                <ImageIcon className="h-7 w-7" />
            </div>
        )
    }

    if (isVideo) {
        return (
            <div className="relative h-40 w-full overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-black sm:h-32 sm:w-52">
                <video
                    key={sourceUrl}
                    src={sourceUrl}
                    controls
                    preload="metadata"
                    className="h-full w-full object-cover"
                />

                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-alquimia-black/80 px-3 py-1 text-xs font-bold text-alquimia-white">
                    <Video className="h-3.5 w-3.5" />
                    Video
                </span>
            </div>
        )
    }

    if (isImage) {
        return (
            <div className="relative h-40 w-full overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-cream/30 sm:h-32 sm:w-52">
                <img
                    src={sourceUrl}
                    alt={media.altText || "Media"}
                    className="h-full w-full object-cover"
                />

                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-alquimia-black/80 px-3 py-1 text-xs font-bold text-alquimia-white">
                    <ImageIcon className="h-3.5 w-3.5" />
                    Imagen
                </span>
            </div>
        )
    }

    return (
        <div className="flex h-24 w-full items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-cream/40 text-alquimia-muted sm:h-28 sm:w-40">
            <ImageIcon className="h-7 w-7" />
        </div>
    )
}