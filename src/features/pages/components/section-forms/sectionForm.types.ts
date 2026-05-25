import type {
    CardFormValues,
    CardLinkFormValues,
    CardMediaFormValues,
    CommonTypeOption,
    PageSection,
    SectionCard,
    SectionLanguage,
} from "../../types/page.types"

export interface SectionFormController {
    language: SectionLanguage
    isSubmitting: boolean
    roleMediaTypes: CommonTypeOption[]
    linkTypes: CommonTypeOption[]
    linkTargetTypes: CommonTypeOption[]
    translationsByCardId: Record<string, CardFormValues>
    mediaDraftsByCardId: Record<string, CardMediaFormValues>
    linkDraftsByCardId: Record<string, CardLinkFormValues>
    getCurrentCardValues: (card: SectionCard) => CardFormValues
    onCreateCard: () => void
    onUpdateCardField: (
        cardId: string,
        field: keyof CardFormValues,
        value: string,
    ) => void
    onUpdateCardVisibility: (cardId: string, isVisible: boolean) => void
    onUpdateMediaDraft: (
        cardId: string,
        field: keyof CardMediaFormValues,
        value: string | File | null,
    ) => void
    onUpdateLinkDraft: (
        cardId: string,
        field: keyof CardLinkFormValues,
        value: string,
    ) => void
    onSaveCardText: (card: SectionCard) => void
    onSaveMedia: (card: SectionCard) => void
    onDeleteMedia: (card: SectionCard) => void
    onSaveLink: (card: SectionCard) => void
    onDeleteLink: (card: SectionCard) => void
    onAskDeleteCard: (card: SectionCard) => void
}

export interface SectionFormProps {
    section: PageSection
    cards: SectionCard[]
    controller: SectionFormController
}