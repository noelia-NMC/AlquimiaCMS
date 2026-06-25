import { apiClient } from "../../../services/apiClient"
import type {
    ApiBuilderCard,
    ApiMaybeResponse,
    ApiResponse,
    ApiTranslation,
    BuilderCard,
    CardFormValues,
    CardTranslationValues,
} from "../types/section.types"
import { unwrapApiData } from "../utils/apiHelpers"
import { mapApiCard, mapApiCardTranslation } from "../utils/sectionMappers"

const cmsHeaders = {
    "X-User": "system",
}

function hasSpanishValues(values: CardFormValues) {
    return (
        values.titleEs.trim() ||
        values.subtitleEs.trim() ||
        values.contentEs.trim()
    )
}

function createCardPayload(values: CardFormValues) {
    return {
        title: values.title.trim(),
        subtitle: values.subtitle.trim(),
        content: values.content.trim(),
        displayOrder: values.displayOrder,
        isVisible: values.isVisible,
        ...(hasSpanishValues(values)
            ? {
                  texts: {
                      es: {
                          title: values.titleEs.trim(),
                          subtitle: values.subtitleEs.trim(),
                          content: values.contentEs.trim(),
                      },
                  },
              }
            : {}),
    }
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
    }
}

export function mapCardToFormValues(card: BuilderCard): CardFormValues {
    return {
        title: card.title,
        subtitle: card.subtitle,
        content: card.content,
        titleEs: card.texts?.es?.title ?? "",
        subtitleEs: card.texts?.es?.subtitle ?? "",
        contentEs: card.texts?.es?.content ?? "",
        displayOrder: card.displayOrder,
        isVisible: card.isVisible,
    }
}

export async function getCards() {
    const response = await apiClient.get<ApiResponse<ApiBuilderCard[]>>(
        "/api/v1/builder-site/cards",
        {
            headers: cmsHeaders,
        },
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

export async function createCard(values: CardFormValues) {
    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderCard>>(
        "/api/v1/builder-site/cards",
        createCardPayload(values),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiCard(unwrapApiData(response.data))
}

export async function createCardForSection(
    sectionId: string,
    values: CardFormValues,
) {
    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderCard>>(
        `/api/v1/builder-site/sections/${sectionId}/cards`,
        createCardPayload(values),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiCard(unwrapApiData(response.data))
}

export async function assignCardToSection(cardId: string, sectionId: string) {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderCard>>(
        `/api/v1/builder-site/cards/${cardId}/assign`,
        {
            sectionId,
        },
        {
            headers: cmsHeaders,
        },
    )

    return mapApiCard(unwrapApiData(response.data))
}

export async function updateCard(id: string, values: CardFormValues) {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderCard>>(
        `/api/v1/builder-site/cards/${id}`,
        createCardPayload(values),
        {
            headers: cmsHeaders,
        },
    )

    return mapApiCard(unwrapApiData(response.data))
}

export async function removeCardFromSection(cardId: string, sectionId: string) {
    await apiClient.delete(
        `/api/v1/builder-site/cards/${cardId}/sections/${sectionId}`,
        {
            headers: cmsHeaders,
        },
    )
}

export async function deleteCard(id: string) {
    await apiClient.delete(`/api/v1/builder-site/cards/${id}`, {
        headers: cmsHeaders,
    })
}

export async function getCardTranslations(cardId: string) {
    const response = await apiClient.get<ApiResponse<ApiTranslation[]>>(
        `/api/v1/builder-site/cards/${cardId}/translations`,
        {
            headers: cmsHeaders,
        },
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
        {
            headers: cmsHeaders,
        },
    )

    return mapApiCardTranslation(response.data.data)
}