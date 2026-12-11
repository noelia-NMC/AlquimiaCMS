import type { ActivityDraft, ActivityStatus } from "../types/activity.types"
import { getActivitySingularLabel } from "./activityHelpers"

function isSafeHttpUrl(value: string) {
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

export function validateActivityDraft(
    draft: ActivityDraft,
    nextStatus?: ActivityStatus,
) {
    const singular = getActivitySingularLabel(draft.type)
    const baseContent = draft.contentByLanguage.es

    if (!baseContent.title.trim()) {
        return `El título del ${singular} es obligatorio.`
    }

    if (!draft.slug.trim()) {
        return "La dirección web es obligatoria."
    }

    if (!/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(draft.slug)) {
        return "La dirección web solo puede contener letras, números y guiones."
    }

    if (!draft.startAt || !draft.endAt) {
        return "La fecha de inicio y finalización son obligatorias."
    }

    if (new Date(draft.endAt).getTime() <= new Date(draft.startAt).getTime()) {
        return "La fecha de finalización debe ser posterior a la fecha de inicio."
    }

    if (!draft.timezone.trim()) {
        return "La zona horaria es obligatoria."
    }

    if (!baseContent.locationName.trim()) {
        return "El nombre de la ubicación es obligatorio."
    }

    if (!baseContent.locationAddress.trim()) {
        return "La dirección de la ubicación es obligatoria."
    }

    if (!isSafeHttpUrl(draft.mapsUrl)) {
        return "El enlace del mapa debe comenzar con http:// o https://."
    }

    if (!draft.price.trim() || Number(draft.price) < 0) {
        return "El precio debe ser igual o mayor a cero."
    }

    if (!/^[A-Za-z]{3}$/.test(draft.currencyCode.trim())) {
        return "La moneda debe tener un código de tres letras, por ejemplo BOB."
    }

    if (draft.capacity && Number(draft.capacity) < 0) {
        return "La capacidad no puede ser negativa."
    }

    if (draft.registrationEnabled) {
        if (!baseContent.registrationLabel.trim()) {
            return "El texto del botón de inscripción es obligatorio."
        }

        if (!draft.registrationUrl.trim()) {
            return "El enlace de inscripción es obligatorio."
        }

        if (!isSafeHttpUrl(draft.registrationUrl)) {
            return "El enlace de inscripción debe comenzar con http:// o https://."
        }
    }

    if (nextStatus === "PUBLISHED") {
        if (!draft.mainImage && !draft.imageFile) {
            return `Debes agregar una imagen principal antes de publicar el ${singular}.`
        }

        if (!baseContent.shortDescription.trim()) {
            return "El resumen para tarjetas es obligatorio antes de publicar."
        }

        if (!baseContent.description.trim() && !baseContent.content.trim()) {
            return "Completa la descripción o el contenido antes de publicar."
        }
    }

    return ""
}
