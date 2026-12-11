import type {
    ProducerImage,
    ProducerLanguage,
    ProducerPayload,
} from "../types/producer.types"

interface ProducerValidationResult {
    message: string
    language?: ProducerLanguage
}

function validateLocalizedLength(
    value: { es: string; en: string },
    label: string,
    maxLength: number,
): ProducerValidationResult | null {
    if (value.en.trim().length > maxLength) {
        return {
            message: `${label} en inglés no debe superar los ${maxLength} caracteres.`,
            language: "en",
        }
    }

    if (value.es.trim().length > maxLength) {
        return {
            message: `${label} en español no debe superar los ${maxLength} caracteres.`,
            language: "es",
        }
    }

    return null
}

function validateImage(
    image: ProducerImage | null,
    label: string,
): ProducerValidationResult | null {
    if (image?.file && !image.file.type.startsWith("image/")) {
        return {
            message: `${label} debe ser un archivo de imagen válido.`,
        }
    }

    if (image?.file && image.file.size > 20 * 1024 * 1024) {
        return {
            message: `${label} no debe superar los 20 MB.`,
        }
    }

    return null
}

function validateVideo(
    video: ProducerImage | null,
): ProducerValidationResult | null {
    if (
        video?.file &&
        video.file.type !== "video/mp4" &&
        video.file.type !== "video/webm"
    ) {
        return {
            message: "El video de historia debe ser MP4 o WEBM.",
        }
    }

    if (video?.file && video.file.size > 200 * 1024 * 1024) {
        return {
            message: "El video de historia no debe superar los 200 MB.",
        }
    }

    return null
}

function validateOptionalNumber(
    value: string,
    label: string,
    minimum: number,
    maximum?: number,
    integerOnly = false,
): ProducerValidationResult | null {
    if (!value.trim()) {
        return null
    }

    const parsedValue = Number(value)

    if (
        !Number.isFinite(parsedValue) ||
        (integerOnly && !Number.isInteger(parsedValue)) ||
        parsedValue < minimum ||
        (maximum !== undefined && parsedValue > maximum)
    ) {
        const range =
            maximum === undefined
                ? `mayor o igual a ${minimum}`
                : `entre ${minimum} y ${maximum}`

        return {
            message: `${label} debe ser un número ${range}.`,
        }
    }

    return null
}

export function validateProducerPayload(
    payload: ProducerPayload,
): ProducerValidationResult | null {
    if (!payload.name.en.trim()) {
        return {
            message: "El nombre del productor en inglés es obligatorio.",
            language: "en",
        }
    }

    const localizedFields: Array<{
        value: { es: string; en: string }
        label: string
        maxLength: number
    }> = [
        { value: payload.name, label: "El nombre", maxLength: 150 },
        { value: payload.slug, label: "El enlace", maxLength: 150 },
        {
            value: payload.shortDescription,
            label: "El resumen",
            maxLength: 500,
        },
        {
            value: payload.farmName,
            label: "El nombre de la finca",
            maxLength: 150,
        },
        { value: payload.region, label: "La región", maxLength: 150 },
        {
            value: payload.department,
            label: "El departamento",
            maxLength: 150,
        },
        { value: payload.city, label: "La ciudad", maxLength: 150 },
        { value: payload.country, label: "El país", maxLength: 100 },
    ]

    for (const field of localizedFields) {
        const lengthError = validateLocalizedLength(
            field.value,
            field.label,
            field.maxLength,
        )

        if (lengthError) {
            return lengthError
        }
    }

    if (payload.websiteUrl.trim().length > 500) {
        return {
            message: "El sitio web no debe superar los 500 caracteres.",
        }
    }

    if (payload.instagramUrl.trim().length > 500) {
        return {
            message: "El enlace de Instagram no debe superar los 500 caracteres.",
        }
    }

    const altitudeError = validateOptionalNumber(
        payload.altitudeMasl,
        "La altura",
        0,
        undefined,
        true,
    )

    if (altitudeError) {
        return altitudeError
    }

    const latitudeError = validateOptionalNumber(
        payload.latitude,
        "La latitud",
        -90,
        90,
    )

    if (latitudeError) {
        return latitudeError
    }

    const longitudeError = validateOptionalNumber(
        payload.longitude,
        "La longitud",
        -180,
        180,
    )

    if (longitudeError) {
        return longitudeError
    }

    const displayOrder = Number(payload.displayOrder)

    if (
        !payload.displayOrder.trim() ||
        !Number.isInteger(displayOrder) ||
        displayOrder < 0
    ) {
        return {
            message: "El orden visual debe ser un número entero mayor o igual a 0.",
        }
    }

    const mainImageError = validateImage(
        payload.mainImage,
        "La imagen principal",
    )

    if (mainImageError) {
        return mainImageError
    }

    const profileImageError = validateImage(
        payload.profileImage,
        "La imagen de perfil",
    )

    if (profileImageError) {
        return profileImageError
    }

    const bannerImageError = validateImage(payload.bannerImage, "El banner")

    if (bannerImageError) {
        return bannerImageError
    }

    const farmImageError = validateImage(
        payload.farmImage,
        "La imagen de la finca",
    )

    if (farmImageError) {
        return farmImageError
    }

    for (const galleryImage of payload.galleryImages) {
        const galleryImageError = validateImage(
            galleryImage,
            "Cada imagen de la galería",
        )

        if (galleryImageError) {
            return galleryImageError
        }
    }

    const storyVideoError = validateVideo(payload.storyVideo)

    if (storyVideoError) {
        return storyVideoError
    }

    return null
}
