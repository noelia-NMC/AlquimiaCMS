import { apiClient } from "../../../services/apiClient"
import type {
    ApiBuilderCard,
    ApiMaybeResponse,
    ApiResponse,
    ApiTranslation,
    BuilderCard,
    CardFormValues,
    CardTranslationValues,
} from "../types/card.types"
import { unwrapApiData } from "../utils/cardApiHelpers"
import { mapApiCard, mapApiCardTranslation } from "../utils/cardMappers"

interface CreateCardOptions {
    sectionId?: string
}

interface CreateCardPayloadOptions {
    includeSpanishTexts?: boolean
}

function hasSpanishValues(values: CardFormValues) {
    return (
        values.titleEs.trim() ||
        values.subtitleEs.trim() ||
        values.contentEs.trim()
    )
}

function createCardPayload(
    values: CardFormValues,
    options: CreateCardPayloadOptions = {},
) {
    const title = values.title.trim()
    const subtitle = values.subtitle.trim()
    const content = values.content.trim()

    const payload: Record<string, unknown> = {
        title,
        subtitle,
        content,
        displayOrder: values.displayOrder,
        isVisible: values.isVisible,
        alignment: values.alignment || null,
        color: values.color.trim() || null,
        background: values.background.trim() || null,
        texts: {
            default: {
                title,
                subtitle,
                content,
            },
        },
    }

    if (options.includeSpanishTexts) {
        payload.texts = {
            ...(payload.texts as Record<string, unknown>),
            es: {
                title: values.titleEs.trim(),
                subtitle: values.subtitleEs.trim(),
                content: values.contentEs.trim(),
            },
        }
    }

    return payload
}

function getDefaultTextValue(value: string | null | undefined) {
    return typeof value === "string" ? value : ""
}

export function createEmptyCardFormValues(): CardFormValues {
    return {
        title: "",
        subtitle: "",
        content: "",
        titleEs: "",
        subtitleEs: "",
        contentEs: "",
        displayOrder: 1,
        isVisible: true,
        alignment: "",
        color: "",
        background: "",
    }
}

export function mapCardToFormValues(card: BuilderCard): CardFormValues {
    const defaultTexts = card.texts?.default
    const hasDefaultTexts = Boolean(defaultTexts)

    return {
        title: hasDefaultTexts
            ? getDefaultTextValue(defaultTexts?.title)
            : card.title,
        subtitle: hasDefaultTexts
            ? getDefaultTextValue(defaultTexts?.subtitle)
            : card.subtitle,
        content: hasDefaultTexts
            ? getDefaultTextValue(defaultTexts?.content)
            : card.content,

        titleEs: card.texts?.es?.title ?? "",
        subtitleEs: card.texts?.es?.subtitle ?? "",
        contentEs: card.texts?.es?.content ?? "",

        displayOrder: card.displayOrder,
        isVisible: card.isVisible,
        alignment: card.alignment,
        color: card.color,
        background: card.background,
    }
}

export async function getCards(): Promise<BuilderCard[]> {
    const response = await apiClient.get<ApiResponse<ApiBuilderCard[]>>(
        "/api/v1/builder-site/cards",
    )

    return (response.data.data ?? [])
        .map(mapApiCard)
        .sort((firstCard, secondCard) => {
            if (firstCard.displayOrder !== secondCard.displayOrder) {
                return firstCard.displayOrder - secondCard.displayOrder
            }

            return firstCard.title.localeCompare(secondCard.title)
        })
}

export async function getCardById(cardId: string): Promise<BuilderCard> {
    const response = await apiClient.get<ApiResponse<ApiBuilderCard>>(
        `/api/v1/builder-site/cards/${cardId}`,
    )

    return mapApiCard(response.data.data)
}

export async function createCard(
    values: CardFormValues,
    options?: CreateCardOptions,
): Promise<BuilderCard> {
    const url = options?.sectionId
        ? `/api/v1/builder-site/sections/${options.sectionId}/cards`
        : "/api/v1/builder-site/cards"

    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderCard>>(
        url,
        createCardPayload(values, {
            includeSpanishTexts: Boolean(hasSpanishValues(values)),
        }),
    )

    return mapApiCard(unwrapApiData(response.data))
}

export async function updateCard(
    cardId: string,
    values: CardFormValues,
): Promise<BuilderCard> {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderCard>>(
        `/api/v1/builder-site/cards/${cardId}`,
        createCardPayload(values, {
            includeSpanishTexts: true,
        }),
    )

    return mapApiCard(unwrapApiData(response.data))
}

export async function deleteCard(cardId: string) {
    await apiClient.delete(`/api/v1/builder-site/cards/${cardId}`)
}

export async function assignCardToSection(cardId: string, sectionId: string) {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderCard>>(
        `/api/v1/builder-site/cards/${cardId}/assign`,
        {
            sectionId,
        },
    )

    return mapApiCard(unwrapApiData(response.data))
}

export async function removeCardFromSection(cardId: string, sectionId: string) {
    await apiClient.delete(
        `/api/v1/builder-site/cards/${cardId}/sections/${sectionId}`,
    )
}

export async function getCardTranslations(cardId: string) {
    const response = await apiClient.get<ApiResponse<ApiTranslation[]>>(
        `/api/v1/builder-site/cards/${cardId}/translations`,
    )

    return response.data.data ?? []
}

export async function getCardTranslationByLanguage(
    cardId: string,
    langCode: string,
) {
    const translations = await getCardTranslations(cardId)

    const translation = translations.find((item) => {
        const currentLanguage = String(
            item.languageCode ?? item.language ?? "",
        ).toLowerCase()

        return currentLanguage === langCode.toLowerCase()
    })

    return translation ? mapApiCardTranslation(translation) : null
}

export async function upsertCardTranslation(
    cardId: string,
    langCode: string,
    values: CardTranslationValues,
) {
    const response = await apiClient.put<ApiResponse<ApiTranslation>>(
        `/api/v1/builder-site/cards/${cardId}/translations/${langCode}`,
        {
            title: values.title.trim(),
            subtitle: values.subtitle.trim(),
            content: values.content.trim(),
        },
    )

    return mapApiCardTranslation(response.data.data)
}