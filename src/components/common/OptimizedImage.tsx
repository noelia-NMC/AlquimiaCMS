import type { ImgHTMLAttributes } from "react"

interface OptimizedImageProps extends ImgHTMLAttributes<HTMLImageElement> {
    wrapperClassName?: string
}

export function OptimizedImage({
    wrapperClassName,
    ...imageProps
}: OptimizedImageProps) {
    return (
        <span className={wrapperClassName}>
            <img loading="lazy" decoding="async" {...imageProps} />
        </span>
    )
}
