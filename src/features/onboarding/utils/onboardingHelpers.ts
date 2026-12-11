import type {
    OnboardingActionType,
    OnboardingLocalizedContent,
    OnboardingSlideDraft,
    OnboardingSlideRecord,
} from "../types/onboarding.types"

export const ONBOARDING_ACTION_OPTIONS: Array<{
    value: OnboardingActionType
    label: string
    description: string
}> = [
    {
        value: "NEXT",
        label: "Siguiente",
        description: "Avanza al siguiente slide.",
    },
    {
        value: "CREATE_ACCOUNT",
        label: "Crear cuenta",
        description: "Abre el registro de clientes.",
    },
    {
        value: "LOGIN",
        label: "Iniciar sesión",
        description: "Abre el inicio de sesión.",
    },
    {
        value: "SKIP",
        label: "Omitir onboarding",
        description: "Cierra el onboarding.",
    },
]

export function createEmptyOnboardingContent(): OnboardingLocalizedContent {
    return {
        title: "",
        description: "",
        primaryActionLabel: "",
        secondaryActionLabel: "",
    }
}

export function createEmptyOnboardingDraft(): OnboardingSlideDraft {
    return {
        id: "",
        code: "",
        contentByLanguage: {
            es: {
                ...createEmptyOnboardingContent(),
                primaryActionLabel: "SIGUIENTE",
            },
            en: createEmptyOnboardingContent(),
        },
        mainImage: null,
        imageFile: null,
        primaryActionType: "NEXT",
        secondaryActionType: null,
        displayOrder: "1",
        isActive: false,
        createdAt: "",
        updatedAt: "",
    }
}

export function mapOnboardingToDraft(
    slide: OnboardingSlideRecord,
): OnboardingSlideDraft {
    return {
        ...slide,
        contentByLanguage: {
            es: { ...slide.contentByLanguage.es },
            en: { ...slide.contentByLanguage.en },
        },
        imageFile: null,
    }
}

export function normalizeOnboardingCode(value: string) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase()
        .replace(/[^A-Z0-9_]/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_+/, "")
}

export function hasOnboardingTranslation(draft: OnboardingSlideDraft) {
    const translation = draft.contentByLanguage.en

    return Boolean(
        translation.title.trim() ||
            translation.description.trim() ||
            translation.primaryActionLabel.trim() ||
            translation.secondaryActionLabel.trim(),
    )
}

export function clearOnboardingTranslation(
    draft: OnboardingSlideDraft,
): OnboardingSlideDraft {
    return {
        ...draft,
        contentByLanguage: {
            ...draft.contentByLanguage,
            en: createEmptyOnboardingContent(),
        },
    }
}

export function getOnboardingActionLabel(type: OnboardingActionType | null) {
    if (!type) {
        return "Sin acción"
    }

    return (
        ONBOARDING_ACTION_OPTIONS.find((option) => option.value === type)?.label ||
        type
    )
}

export function formatOnboardingDate(value: string) {
    if (!value) {
        return "Sin registro"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return "Sin registro"
    }

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/La_Paz",
    }).format(date)
}
