import type {
    BuilderImage,
    BuilderLink,
    CardFormValues,
    CardLinkFormValues,
    CardMediaFormValues,
    CommonTypeOption,
    SectionCard,
} from "../../types/page.types"

export function createEmptyCardValues(): CardFormValues {
    return {
        title: "",
        subtitle: "",
        content: "",
    }
}

export function createEmptyMediaValues(): CardMediaFormValues {
    return {
        file: null,
        previewUrl: "",
        altText: "",
        caption: "",
        imageRoleId: "",
    }
}

export function createEmptyLinkValues(): CardLinkFormValues {
    return {
        label: "",
        url: "",
        linkTypeId: "",
        linkTargetId: "",
    }
}

export function getFirstImage(card: SectionCard): BuilderImage | undefined {
    return [...card.images].sort(
        (firstImage, secondImage) =>
            firstImage.displayOrder - secondImage.displayOrder,
    )[0]
}

export function getFirstLink(card: SectionCard): BuilderLink | undefined {
    return [...card.links].sort(
        (firstLink, secondLink) => firstLink.displayOrder - secondLink.displayOrder,
    )[0]
}

export function isVideoMedia(image?: BuilderImage, previewUrl?: string) {
    const mediaType = image?.mediaType?.toUpperCase() ?? ""
    const url = image?.url || previewUrl || ""

    return (
        mediaType.includes("VIDEO") ||
        url.toLowerCase().endsWith(".mp4") ||
        url.toLowerCase().endsWith(".webm") ||
        url.toLowerCase().endsWith(".mov")
    )
}

export function findTypeIdByValue(types: CommonTypeOption[], value?: string) {
    if (!value) {
        return ""
    }

    const normalizedValue = value.trim().toUpperCase()

    return (
        types.find((type) => {
            const normalizedId = type.id.trim().toUpperCase()
            const normalizedCode = type.code.trim().toUpperCase()
            const normalizedDescription = type.description?.trim().toUpperCase() ?? ""

            return (
                normalizedId === normalizedValue ||
                normalizedCode === normalizedValue ||
                normalizedDescription === normalizedValue
            )
        })?.id ?? ""
    )
}

export function buildMediaDrafts(
    cards: SectionCard[],
    roleMediaTypes: CommonTypeOption[],
): Record<string, CardMediaFormValues> {
    return cards.reduce<Record<string, CardMediaFormValues>>((drafts, card) => {
        const image = getFirstImage(card)

        drafts[card.id] = {
            file: null,
            previewUrl: image?.url ?? "",
            altText: image?.altText ?? "",
            caption: image?.caption ?? "",
            imageRoleId:
                findTypeIdByValue(roleMediaTypes, image?.imageRole) ||
                roleMediaTypes[0]?.id ||
                "",
        }

        return drafts
    }, {})
}

export function buildLinkDrafts(
    cards: SectionCard[],
    linkTypes: CommonTypeOption[],
    linkTargetTypes: CommonTypeOption[],
): Record<string, CardLinkFormValues> {
    return cards.reduce<Record<string, CardLinkFormValues>>((drafts, card) => {
        const link = getFirstLink(card)

        drafts[card.id] = {
            label: link?.label ?? "",
            url: link?.url ?? "",
            linkTypeId: findTypeIdByValue(linkTypes, link?.linkType),
            linkTargetId: findTypeIdByValue(linkTargetTypes, link?.linkTarget),
        }

        return drafts
    }, {})
}