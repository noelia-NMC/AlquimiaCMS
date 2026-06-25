import type {
    ApiBuilderAction,
    ApiBuilderCard,
    ApiBuilderMedia,
    ApiBuilderPage,
    ApiBuilderSection,
    ApiTranslation,
    BuilderAction,
    BuilderCard,
    BuilderCardTextValue,
    BuilderCardTexts,
    BuilderMedia,
    BuilderPage,
    BuilderSection,
    BuilderSectionTextValue,
    BuilderSectionTexts,
    CommonTypeOption,
    SectionBehavior,
    SectionRenderLevel,
} from "../types/section.types"
import {
    normalizeArray,
    normalizeBoolean,
    normalizeNumber,
    normalizeString,
} from "./apiHelpers"

function normalizeCardTextValue(
    value?: BuilderCardTextValue | null,
): BuilderCardTextValue {
    return {
        title: normalizeString(value?.title),
        subtitle: normalizeString(value?.subtitle),
        content: normalizeString(value?.content),
    }
}

function normalizeCardTexts(texts?: BuilderCardTexts | null): BuilderCardTexts {
    const normalizedTexts: BuilderCardTexts = {}

    if (!texts) {
        return normalizedTexts
    }

    Object.entries(texts).forEach(([languageCode, value]) => {
        if (!value) {
            return
        }

        normalizedTexts[languageCode] = normalizeCardTextValue(value)
    })

    return normalizedTexts
}

function normalizeSectionTextValue(
    value?: BuilderSectionTextValue | null,
): BuilderSectionTextValue {
    return {
        title: normalizeString(value?.title),
        description: normalizeString(value?.description),
    }
}

function normalizeSectionTexts(
    texts?: BuilderSectionTexts | null,
): BuilderSectionTexts {
    const normalizedTexts: BuilderSectionTexts = {}

    if (!texts) {
        return normalizedTexts
    }

    Object.entries(texts).forEach(([languageCode, value]) => {
        if (!value) {
            return
        }

        normalizedTexts[languageCode] = normalizeSectionTextValue(value)
    })

    return normalizedTexts
}

function getCardTextField(
    texts: BuilderCardTexts,
    field: keyof BuilderCardTextValue,
) {
    const languages = ["default", "es", "en"]

    for (const language of languages) {
        const value = texts[language]?.[field]

        if (typeof value === "string" && value.trim()) {
            return value.trim()
        }
    }

    return ""
}

function getSectionTextField(
    texts: BuilderSectionTexts,
    field: keyof BuilderSectionTextValue,
) {
    const languages = ["default", "es", "en"]

    for (const language of languages) {
        const value = texts[language]?.[field]

        if (typeof value === "string" && value.trim()) {
            return value.trim()
        }
    }

    return ""
}

function getCardBaseValue(
    value: unknown,
    texts: BuilderCardTexts,
    field: keyof BuilderCardTextValue,
) {
    const normalizedValue = normalizeString(value).trim()

    if (normalizedValue) {
        return normalizedValue
    }

    return getCardTextField(texts, field)
}

function getSectionBaseValue(
    value: unknown,
    texts: BuilderSectionTexts,
    field: keyof BuilderSectionTextValue,
) {
    const normalizedValue = normalizeString(value).trim()

    if (normalizedValue) {
        return normalizedValue
    }

    return getSectionTextField(texts, field)
}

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

export function mapApiCard(card: ApiBuilderCard): BuilderCard {
    const actions = card.actions ?? card.links ?? []
    const texts = normalizeCardTexts(card.texts)

    return {
        id: normalizeString(card.id),
        title: getCardBaseValue(card.title, texts, "title"),
        subtitle: getCardBaseValue(card.subtitle, texts, "subtitle"),
        content: getCardBaseValue(card.content, texts, "content"),
        displayOrder: normalizeNumber(card.displayOrder ?? card.order, 0),
        isVisible: normalizeBoolean(card.isVisible, true),
        texts,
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
    }
}

export function mapApiSection(section: ApiBuilderSection): BuilderSection {
    const actions = section.actions ?? section.links ?? []
    const rawTypeLevel = normalizeString(section.typeLevel, "ONE_LEVEL")

    const typeLevel: SectionRenderLevel =
        rawTypeLevel.trim().toUpperCase() === "ZERO_LEVEL"
            ? "ZERO_LEVEL"
            : "ONE_LEVEL"

    const texts = normalizeSectionTexts(section.texts)

    return {
        id: normalizeString(section.id),
        name: normalizeString(section.name),
        title: getSectionBaseValue(section.title, texts, "title"),
        description: getSectionBaseValue(
            section.description,
            texts,
            "description",
        ),
        pageId: normalizeString(section.pageId),
        pageName: normalizeString(section.pageName),
        displayType: normalizeString(section.displayType),
        displayTypeId: normalizeString(section.displayTypeId),
        displayOrder: normalizeNumber(section.displayOrder ?? section.order, 0),
        isVisible: normalizeBoolean(section.isVisible, true),
        typeLevel,
        texts,
        cards: normalizeArray<ApiBuilderCard>(section.cards)
            .map(mapApiCard)
            .sort(
                (firstCard, secondCard) =>
                    firstCard.displayOrder - secondCard.displayOrder,
            ),
        images: normalizeArray<ApiBuilderMedia>(section.images)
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
    }
}

export function mapApiPage(page: ApiBuilderPage): BuilderPage {
    const actions = page.actions ?? page.links ?? []
    const rawTypeLevel = normalizeString(page.typeLevel, "ONE_LEVEL")

    const typeLevel: SectionRenderLevel =
        rawTypeLevel.trim().toUpperCase() === "ZERO_LEVEL"
            ? "ZERO_LEVEL"
            : "ONE_LEVEL"

    return {
        id: normalizeString(page.id),
        path: normalizeString(page.path),
        name: normalizeString(page.name),
        title: normalizeString(page.title),
        description: normalizeString(page.description),
        status: normalizeString(page.status),
        typeLevel,
        sections: normalizeArray<ApiBuilderSection>(page.sections)
            .map(mapApiSection)
            .sort(
                (firstSection, secondSection) =>
                    firstSection.displayOrder - secondSection.displayOrder,
            ),
        images: normalizeArray<ApiBuilderMedia>(page.images)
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

export function findTypeIdByValue(types: CommonTypeOption[], value: string) {
    const normalizedValue = value.trim().toUpperCase()

    return (
        types.find((type) => {
            const normalizedCode = type.code.trim().toUpperCase()
            const normalizedDescription = (type.description ?? "")
                .trim()
                .toUpperCase()

            return (
                type.id === value ||
                normalizedCode === normalizedValue ||
                normalizedDescription === normalizedValue
            )
        })?.id ?? ""
    )
}

export function getSectionBehavior(displayTypeCode: string): SectionBehavior {
    const normalizedCode = displayTypeCode.trim().toUpperCase()

    const supportsCards =
        normalizedCode.includes("CARD") ||
        normalizedCode.includes("CARDS") ||
        normalizedCode.includes("CAROUSEL") ||
        normalizedCode.includes("CARRUSEL") ||
        normalizedCode.includes("GRID") ||
        normalizedCode.includes("LIST")

    const supportsMedia =
        normalizedCode.includes("IMAGE") ||
        normalizedCode.includes("IMAGEN") ||
        normalizedCode.includes("VIDEO") ||
        normalizedCode.includes("MEDIA") ||
        normalizedCode.includes("HERO") ||
        normalizedCode.includes("BANNER") ||
        normalizedCode.includes("BACKGROUND") ||
        normalizedCode.includes("CAROUSEL") ||
        normalizedCode.includes("CARRUSEL")

    const supportsActions = true

    let helperText =
        "Este tipo visual puede combinar cards, acciones e imágenes/videos según la necesidad del diseño."

    if (supportsCards && supportsMedia) {
        helperText =
            "Este tipo visual trabaja con cards y media. Puedes cargar textos, botones, imágenes o videos."
    } else if (supportsCards) {
        helperText =
            "Este tipo visual está orientado a cards. Puedes asignar cards existentes y administrar sus acciones o media."
    } else if (supportsMedia) {
        helperText =
            "Este tipo visual está orientado a media. Puedes cargar imágenes o videos, además de acciones si el diseño lo necesita."
    }

    return {
        supportsCards,
        supportsMedia,
        supportsActions,
        helperText,
    }
}