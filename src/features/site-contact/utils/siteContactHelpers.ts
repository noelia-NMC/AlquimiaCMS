import type {
    ContactChannel,
    ContactChannelDraft,
    ContactGalleryDraft,
    ContactGalleryItem,
    ContactGeneralDraft,
    ContactLocation,
    ContactLocationDraft,
    ContactSocialDraft,
    ContactSocialLink,
    SiteContact,
} from "../types/siteContact.types"

export const channelTypeLabels = {
    EMAIL: "Correo",
    PHONE: "Teléfono",
    WHATSAPP: "WhatsApp",
    ADDRESS: "Dirección",
    WEBSITE: "Sitio web",
    OTHER: "Otro",
} as const

export const socialPlatformLabels = {
    INSTAGRAM: "Instagram",
    FACEBOOK: "Facebook",
    TIKTOK: "TikTok",
    YOUTUBE: "YouTube",
    LINKEDIN: "LinkedIn",
    X: "X",
    WHATSAPP: "WhatsApp",
    OTHER: "Otra",
} as const

export function createGeneralDraft(contact: SiteContact): ContactGeneralDraft {
    const english = contact.translations.find(
        (translation) => translation.languageCode.toLowerCase() === "en",
    )

    return {
        title: contact.title,
        socialTitle: contact.socialTitle,
        galleryTitle: contact.galleryTitle,
        isActive: contact.isActive,
        mapEnabled: contact.mapEnabled,
        mapZoom: String(contact.mapZoom || 13),
        englishTitle: english?.title || "",
        englishSocialTitle: english?.socialTitle || "",
        englishGalleryTitle: english?.galleryTitle || "",
    }
}

export function createEmptyChannelDraft(order = 1): ContactChannelDraft {
    return {
        channelType: "EMAIL",
        label: "",
        value: "",
        url: "",
        displayOrder: String(order),
        isVisible: true,
    }
}

export function mapChannelToDraft(channel: ContactChannel): ContactChannelDraft {
    return {
        channelType: channel.channelType,
        label: channel.label,
        value: channel.value,
        url: channel.url,
        displayOrder: String(channel.displayOrder),
        isVisible: channel.isVisible,
    }
}

export function createEmptySocialDraft(order = 1): ContactSocialDraft {
    return {
        platform: "INSTAGRAM",
        displayName: "",
        handle: "",
        url: "",
        displayOrder: String(order),
        isVisible: true,
    }
}

export function mapSocialToDraft(link: ContactSocialLink): ContactSocialDraft {
    return {
        platform: link.platform,
        displayName: link.displayName,
        handle: link.handle,
        url: link.url,
        displayOrder: String(link.displayOrder),
        isVisible: link.isVisible,
    }
}

export function createEmptyLocationDraft(order = 1): ContactLocationDraft {
    const generatedCode = `LOCATION_${Date.now().toString(36)}_${Math.random()
        .toString(36)
        .slice(2, 8)}`.toUpperCase()

    return {
        code: generatedCode,
        name: "",
        address: "",
        latitude: "",
        longitude: "",
        mapsUrl: "",
        isPrimary: false,
        displayOrder: String(order),
        isVisible: true,
    }
}

export function mapLocationToDraft(location: ContactLocation): ContactLocationDraft {
    return {
        code: location.code,
        name: location.name,
        address: location.address,
        latitude: String(location.latitude),
        longitude: String(location.longitude),
        mapsUrl: location.mapsUrl,
        isPrimary: location.isPrimary,
        displayOrder: String(location.displayOrder),
        isVisible: location.isVisible,
    }
}

export function createEmptyGalleryDraft(order = 1): ContactGalleryDraft {
    return {
        mediaAssetId: "",
        media: null,
        file: null,
        altText: "",
        caption: "",
        displayOrder: String(order),
        isVisible: true,
    }
}

export function mapGalleryToDraft(item: ContactGalleryItem): ContactGalleryDraft {
    return {
        mediaAssetId: item.mediaAssetId,
        media: item.media,
        file: null,
        altText: item.altText,
        caption: item.caption,
        displayOrder: String(item.displayOrder),
        isVisible: item.isVisible,
    }
}

function isValidWebUrl(value: string) {
    if (!value.trim()) {
        return true
    }

    try {
        const url = new URL(value)
        return url.protocol === "http:" || url.protocol === "https:"
    } catch {
        return false
    }
}

export function validateGeneralDraft(draft: ContactGeneralDraft) {
    if (!draft.title.trim()) {
        return "El título principal en español es obligatorio."
    }

    if (!draft.socialTitle.trim()) {
        return "El título de redes sociales en español es obligatorio."
    }

    if (!draft.galleryTitle.trim()) {
        return "El título de galería en español es obligatorio."
    }

    const zoom = Number(draft.mapZoom)

    if (!Number.isInteger(zoom) || zoom < 1 || zoom > 20) {
        return "El zoom del mapa debe ser un número entero entre 1 y 20."
    }

    return ""
}

export function validateChannelDraft(draft: ContactChannelDraft) {
    if (!draft.label.trim()) {
        return "La etiqueta del canal es obligatoria."
    }

    if (!draft.value.trim()) {
        return "El valor del canal es obligatorio."
    }

    return ""
}

export function validateSocialDraft(draft: ContactSocialDraft) {
    if (!draft.displayName.trim()) {
        return "El nombre mostrado es obligatorio."
    }

    if (!draft.url.trim()) {
        return "El enlace de la red social es obligatorio."
    }

    if (!isValidWebUrl(draft.url)) {
        return "Ingresa un enlace válido que comience con http:// o https://."
    }

    return ""
}

export function validateLocationDraft(draft: ContactLocationDraft) {
    if (!draft.code.trim()) {
        return "El código interno es obligatorio."
    }

    if (!/^[A-Za-z0-9_-]+$/.test(draft.code.trim())) {
        return "El código solo puede contener letras, números, guion y guion bajo."
    }

    if (!draft.name.trim()) {
        return "El nombre de la ubicación es obligatorio."
    }

    if (!draft.address.trim()) {
        return "La dirección es obligatoria."
    }

    const latitude = Number(draft.latitude)
    const longitude = Number(draft.longitude)

    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
        return "La latitud debe estar entre -90 y 90."
    }

    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        return "La longitud debe estar entre -180 y 180."
    }

    if (!isValidWebUrl(draft.mapsUrl)) {
        return "El enlace del mapa debe comenzar con http:// o https://."
    }

    return ""
}

export function validateGalleryDraft(draft: ContactGalleryDraft) {
    if (!draft.file && !draft.mediaAssetId) {
        return "Selecciona una imagen para la galería."
    }

    if (draft.file && !draft.file.type.startsWith("image/")) {
        return "El archivo seleccionado debe ser una imagen."
    }

    if (draft.file && draft.file.size > 15 * 1024 * 1024) {
        return "La imagen no debe superar los 15 MB."
    }

    if (!draft.altText.trim()) {
        return "El texto alternativo es obligatorio para describir la imagen."
    }

    return ""
}

export function hasEnglishTranslation(draft: ContactGeneralDraft) {
    return Boolean(
        draft.englishTitle.trim() ||
            draft.englishSocialTitle.trim() ||
            draft.englishGalleryTitle.trim(),
    )
}

export function formatContactDate(value: string) {
    if (!value) {
        return "Sin información"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return new Intl.DateTimeFormat("es-BO", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date)
}
