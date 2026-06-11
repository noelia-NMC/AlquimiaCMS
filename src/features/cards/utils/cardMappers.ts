import type {
    ApiBuilderAction,
    ApiBuilderCard,
    ApiBuilderMedia,
    ApiCardSection,
    ApiTranslation,
    BuilderAction,
    BuilderCard,
    BuilderMedia,
    CardSection,
} from "../types/card.types"
import {
    normalizeAlignment,
    normalizeArray,
    normalizeBoolean,
    normalizeNumber,
    normalizeString,
} from "./cardApiHelpers"

export function mapApiMedia(media: ApiBuilderMedia): BuilderMedia {
    const imageRole = normalizeString(media.imageRole ?? media.imageRoleId)

    return {
        id: normalizeString(media.id),
        url: normalizeString(media.url),
        altText: normalizeString(media.altText),
        caption: normalizeString(media.caption),
        imageRole,
        imageRoleId: normalizeString(media.imageRoleId),
        displayOrder: normalizeNumber(media.displayOrder, 0),
        mediaType: normalizeString(media.mediaType, "IMAGE"),
    }
}

export function mapApiAction(action: ApiBuilderAction): BuilderAction {
    return {
        id: normalizeString(action.id),
        label: normalizeString(action.label),
        url: normalizeString(action.url),
        actionType: normalizeString(action.actionType ?? action.actionTypeId),
        actionTypeId: normalizeString(action.actionTypeId),
        linkType: normalizeString(action.linkType ?? action.linkTypeId),
        linkTypeId: normalizeString(action.linkTypeId),
        linkTarget: normalizeString(action.linkTarget ?? action.linkTargetId),
        linkTargetId: normalizeString(action.linkTargetId),
        displayOrder: normalizeNumber(action.displayOrder, 0),
    }
}

export function mapApiCardSection(section: ApiCardSection): CardSection {
    return {
        id: normalizeString(section.id),
        name: normalizeString(section.name, "Sección sin nombre"),
        displayType: normalizeString(section.displayType),
        displayTypeId: normalizeString(section.displayTypeId),
    }
}

export function mapApiCard(card: ApiBuilderCard): BuilderCard {
    const actions = card.actions ?? card.links ?? []

    return {
        id: normalizeString(card.id),
        title: normalizeString(card.title),
        subtitle: normalizeString(card.subtitle),
        content: normalizeString(card.content),
        displayOrder: normalizeNumber(card.displayOrder ?? card.order, 0),
        isVisible: normalizeBoolean(card.isVisible, true),
        alignment: normalizeAlignment(card.alignment),
        color: normalizeString(card.color),
        background: normalizeString(card.background),
        texts: card.texts,
        images: normalizeArray<ApiBuilderMedia>(card.images)
            .map(mapApiMedia)
            .sort(
                (firstMedia, secondMedia) =>
                    firstMedia.displayOrder - secondMedia.displayOrder,
            ),
        actions: normalizeArray<ApiBuilderAction>(actions)
            .map(mapApiAction)
            .sort(
                (firstAction, secondAction) =>
                    firstAction.displayOrder - secondAction.displayOrder,
            ),
        sections: normalizeArray<ApiCardSection>(card.sections).map(
            mapApiCardSection,
        ),
    }
}

export function mapApiCardTranslation(translation: ApiTranslation) {
    return {
        id: normalizeString(translation.id),
        languageCode: normalizeString(
            translation.languageCode ?? translation.language,
        ),
        languageName: normalizeString(translation.languageName),
        title: normalizeString(translation.title),
        subtitle: normalizeString(translation.subtitle),
        content: normalizeString(translation.content),
    }
}

export function mapApiActionTranslation(translation: ApiTranslation) {
    return {
        id: normalizeString(translation.id),
        actionId: normalizeString(translation.actionId),
        languageCode: normalizeString(
            translation.languageCode ?? translation.language,
        ),
        label: normalizeString(translation.label),
    }
}