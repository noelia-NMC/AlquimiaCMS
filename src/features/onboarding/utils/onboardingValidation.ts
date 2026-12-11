import type { OnboardingSlideDraft } from "../types/onboarding.types"

export function validateOnboardingDraft(
    draft: OnboardingSlideDraft,
    activating = false,
) {
    const base = draft.contentByLanguage.es
    const code = draft.code.trim()

    if (code.length < 2 || code.length > 80) {
        return "El código debe tener entre 2 y 80 caracteres."
    }

    if (!/^[A-Za-z0-9_]+$/.test(code)) {
        return "El código solo puede contener letras, números y guion bajo."
    }

    if (!base.title.trim()) {
        return "El título en español es obligatorio."
    }

    if (base.title.trim().length > 200) {
        return "El título no puede superar los 200 caracteres."
    }

    if (!base.description.trim()) {
        return "La descripción en español es obligatoria."
    }

    if (base.description.trim().length > 700) {
        return "La descripción no puede superar los 700 caracteres."
    }

    if (!base.primaryActionLabel.trim()) {
        return "La etiqueta de la acción principal es obligatoria."
    }

    if (base.primaryActionLabel.trim().length > 100) {
        return "La etiqueta principal no puede superar los 100 caracteres."
    }

    if (draft.secondaryActionType && !base.secondaryActionLabel.trim()) {
        return "Completa la etiqueta de la acción secundaria."
    }

    if (!draft.secondaryActionType && base.secondaryActionLabel.trim()) {
        return "Selecciona una acción secundaria o elimina su etiqueta."
    }

    if (base.secondaryActionLabel.trim().length > 100) {
        return "La etiqueta secundaria no puede superar los 100 caracteres."
    }

    const displayOrder = Number(draft.displayOrder)

    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
        return "El orden debe ser un número entero igual o mayor a 0."
    }

    if (draft.imageFile && !draft.imageFile.type.startsWith("image/")) {
        return "El archivo principal debe ser una imagen."
    }

    if (activating && !draft.imageFile && !draft.mainImage?.id) {
        return "Agrega una imagen principal antes de activar el slide."
    }

    const english = draft.contentByLanguage.en

    if (english.title.length > 200) {
        return "El título en inglés no puede superar los 200 caracteres."
    }

    if (english.description.length > 700) {
        return "La descripción en inglés no puede superar los 700 caracteres."
    }

    if (english.primaryActionLabel.length > 100) {
        return "La etiqueta principal en inglés no puede superar los 100 caracteres."
    }

    if (english.secondaryActionLabel.length > 100) {
        return "La etiqueta secundaria en inglés no puede superar los 100 caracteres."
    }

    return ""
}
