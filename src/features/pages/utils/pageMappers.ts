import type {
    BuilderAction,
    BuilderImage,
    BuilderTexts,
    CmsPage,
    PageSection,
    PageTypeLevel,
    SectionCard,
    SectionTemplateCategory,
} from "../types/page.types"
import {
    mapStatusCodeToPageStatus,
    normalizeAlignment,
    normalizeArray,
    normalizeBoolean,
    normalizeNumber,
    normalizeSlugFromPath,
    normalizeString,
    normalizeTypeLevel,
} from "./pageApiHelpers"

export interface ApiBuilderImage {
    id?: string
    url?: string
    altText?: string | null
    caption?: string | null
    imageRole?: string | null
    imageRoleId?: string | null
    displayOrder?: number | string | null
    mediaType?: string | null
}

export interface ApiBuilderAction {
    id?: string
    label?: string | null
    hoverText?: string | null
    url?: string | null
    actionType?: string | null
    actionTypeId?: string | null
    linkType?: string | null
    linkTypeId?: string | null
    linkTarget?: string | null
    linkTargetId?: string | null
    displayOrder?: number | string | null
}

export interface ApiBuilderCard {
    id?: string
    title?: string | null
    subtitle?: string | null
    content?: string | null
    displayOrder?: number | string | null
    order?: number | string | null
    isVisible?: boolean
    alignment?: string | null
    color?: string | null
    background?: string | null
    texts?: BuilderTexts
    images?: ApiBuilderImage[] | ApiBuilderImage
    actions?: ApiBuilderAction[] | ApiBuilderAction
    links?: ApiBuilderAction[] | ApiBuilderAction
}

export interface ApiBuilderSection {
    id?: string
    name?: string | null

    title?: string | null
    subtitle?: string | null
    description?: string | null
    content?: string | null

    alignment?: string | null
    color?: string | null
    background?: string | null
    texts?: BuilderTexts

    displayType?: string | null
    displayTypeId?: string | null
    displayTypeCode?: string | null
    displayOrder?: number | string | null
    order?: number | string | null
    isVisible?: boolean
    typeLevel?: PageTypeLevel | string | null
    cards?: ApiBuilderCard[] | ApiBuilderCard
    images?: ApiBuilderImage[] | ApiBuilderImage
    actions?: ApiBuilderAction[] | ApiBuilderAction
    links?: ApiBuilderAction[] | ApiBuilderAction
}

export interface ApiBuilderPage {
    id?: string
    path?: string
    name?: string
    title?: string
    description?: string
    status?: string
    statusId?: string
    typeLevel?: PageTypeLevel | string | null
    sections?: ApiBuilderSection[] | ApiBuilderSection
    images?: ApiBuilderImage[] | ApiBuilderImage
    actions?: ApiBuilderAction[] | ApiBuilderAction
    links?: ApiBuilderAction[] | ApiBuilderAction
}

function mapDisplayTypeToCategory(displayType?: string): SectionTemplateCategory {
    const normalizedDisplayType = normalizeString(displayType).trim().toUpperCase()

    if (
        normalizedDisplayType.includes("CAROUSEL") ||
        normalizedDisplayType.includes("CARRUSEL") ||
        normalizedDisplayType.includes("SLIDER")
    ) {
        return "carousel"
    }

    if (
        normalizedDisplayType.includes("GRID") ||
        normalizedDisplayType.includes("CARD") ||
        normalizedDisplayType.includes("LIST")
    ) {
        return "cards"
    }

    if (normalizedDisplayType.includes("BANNER")) {
        return "banner"
    }

    if (normalizedDisplayType.includes("GALLERY")) {
        return "gallery"
    }

    if (
        normalizedDisplayType.includes("HERO") ||
        normalizedDisplayType.includes("HEADER")
    ) {
        return "hero"
    }

    return "text"
}

function createFallbackId() {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
        return crypto.randomUUID()
    }

    return Math.random().toString(36).slice(2)
}

export function mapApiImage(image: ApiBuilderImage): BuilderImage {
    return {
        id: normalizeString(image.id, createFallbackId()),
        url: normalizeString(image.url),
        altText: normalizeString(image.altText),
        caption: normalizeString(image.caption),
        imageRole: normalizeString(image.imageRole ?? image.imageRoleId),
        imageRoleId: normalizeString(image.imageRoleId),
        displayOrder: normalizeNumber(image.displayOrder, 0),
        mediaType: normalizeString(image.mediaType, "IMAGE"),
    }
}

export function mapApiAction(action: ApiBuilderAction): BuilderAction {
    return {
        id: normalizeString(action.id, createFallbackId()),
        label: normalizeString(action.label),
        hoverText: normalizeString(action.hoverText),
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

export function mapApiCard(card: ApiBuilderCard): SectionCard {
    const actions = normalizeArray<ApiBuilderAction>(card.actions ?? card.links)
        .map(mapApiAction)
        .sort(
            (firstAction, secondAction) =>
                firstAction.displayOrder - secondAction.displayOrder,
        )

    const isVisible = normalizeBoolean(card.isVisible, true)

    return {
        id: normalizeString(card.id, createFallbackId()),
        title: normalizeString(card.title),
        subtitle: normalizeString(card.subtitle),
        content: normalizeString(card.content),
        order: normalizeNumber(card.displayOrder ?? card.order, 0),
        isVisible,
        status: isVisible ? "active" : "inactive",
        alignment: normalizeAlignment(card.alignment),
        color: normalizeString(card.color),
        background: normalizeString(card.background),
        texts: card.texts ?? {},
        images: normalizeArray<ApiBuilderImage>(card.images)
            .map(mapApiImage)
            .sort(
                (firstImage, secondImage) =>
                    firstImage.displayOrder - secondImage.displayOrder,
            ),
        actions,
        links: actions,
    }
}

export function mapApiSectionToPageSection(
    section: ApiBuilderSection,
    page: Pick<ApiBuilderPage, "id" | "name">,
): PageSection {
    const displayType = normalizeString(
        section.displayType ?? section.displayTypeCode,
        "SECTION",
    )

    const isVisible = normalizeBoolean(section.isVisible, true)

    const actions = normalizeArray<ApiBuilderAction>(
        section.actions ?? section.links,
    )
        .map(mapApiAction)
        .sort(
            (firstAction, secondAction) =>
                firstAction.displayOrder - secondAction.displayOrder,
        )

    return {
        id: normalizeString(section.id, createFallbackId()),
        name: normalizeString(section.name, displayType || "Sección"),

        title: normalizeString(section.title),
        subtitle: normalizeString(section.subtitle),
        description: normalizeString(section.description),
        content: normalizeString(section.content),

        alignment: normalizeAlignment(section.alignment),
        color: normalizeString(section.color),
        background: normalizeString(section.background),
        texts: section.texts ?? {},

        pageId: normalizeString(page.id),
        pageName: normalizeString(page.name, "Página"),
        unit: "PÁGINA PRINCIPAL",
        template: displayType,
        templateId: normalizeString(section.displayTypeId ?? section.id),
        templateCategory: mapDisplayTypeToCategory(displayType),
        displayTypeId: normalizeString(section.displayTypeId),
        displayTypeCode: displayType,
        order: normalizeNumber(section.displayOrder ?? section.order, 0),
        isVisible,
        status: isVisible ? "active" : "inactive",
        typeLevel: normalizeTypeLevel(section.typeLevel),
        sectionContent: {},
        cards: normalizeArray<ApiBuilderCard>(section.cards)
            .map(mapApiCard)
            .sort((firstCard, secondCard) => firstCard.order - secondCard.order),
        images: normalizeArray<ApiBuilderImage>(section.images)
            .map(mapApiImage)
            .sort(
                (firstImage, secondImage) =>
                    firstImage.displayOrder - secondImage.displayOrder,
            ),
        actions,
        links: actions,
    }
}

export function mapApiPageToCmsPage(page: ApiBuilderPage): CmsPage {
    const path = normalizeString(page.path)

    return {
        id: normalizeString(page.id),
        path,
        name: normalizeString(page.name, "Página sin nombre"),
        title: normalizeString(page.title ?? page.name, "Página sin título"),
        description: normalizeString(page.description),
        unit: "PÁGINA PRINCIPAL",
        order: 0,
        status: mapStatusCodeToPageStatus(page.status),
        slug: normalizeSlugFromPath(path),
        statusId: page.statusId,
        typeLevel: normalizeTypeLevel(page.typeLevel),
    }
}

export function mapApiPageSections(page: ApiBuilderPage): PageSection[] {
    return normalizeArray<ApiBuilderSection>(page.sections)
        .map((section) => mapApiSectionToPageSection(section, page))
        .sort((firstSection, secondSection) => {
            if (firstSection.order !== secondSection.order) {
                return firstSection.order - secondSection.order
            }

            return firstSection.name.localeCompare(secondSection.name)
        })
}