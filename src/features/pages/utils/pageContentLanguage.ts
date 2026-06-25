import type {
    BuilderTextTranslation,
    BuilderTexts,
    PageSection,
    SectionCard,
    SectionLanguage,
} from "../types/page.types"

function cleanText(value: unknown) {
    return typeof value === "string" ? value.trim() : ""
}

function getTranslation(texts: BuilderTexts | undefined, language: SectionLanguage) {
    if (!texts) {
        return {}
    }

    return texts[language] ?? {}
}

function getFirstText(...values: unknown[]) {
    for (const value of values) {
        const normalizedValue = cleanText(value)

        if (normalizedValue) {
            return normalizedValue
        }
    }

    return ""
}

export function getVisibleSectionText(
    section: PageSection,
    language: SectionLanguage,
): Required<BuilderTextTranslation> {
    const translation = getTranslation(section.texts, language)

    return {
        title: getFirstText(
            translation.title,
            language === "en" ? section.texts?.en?.title : section.texts?.es?.title,
            section.title,
            section.name,
        ),
        subtitle: getFirstText(
            translation.subtitle,
            language === "en"
                ? section.texts?.en?.subtitle
                : section.texts?.es?.subtitle,
            section.subtitle,
        ),
        description: getFirstText(
            translation.description,
            language === "en"
                ? section.texts?.en?.description
                : section.texts?.es?.description,
            section.description,
        ),
        content: getFirstText(
            translation.content,
            language === "en"
                ? section.texts?.en?.content
                : section.texts?.es?.content,
            section.content,
        ),
    }
}

export function getVisibleCardText(
    card: SectionCard,
    language: SectionLanguage,
): Required<Pick<BuilderTextTranslation, "title" | "subtitle" | "content">> {
    const translation = getTranslation(card.texts, language)

    return {
        title: getFirstText(
            translation.title,
            language === "en" ? card.texts?.en?.title : card.texts?.es?.title,
            card.title,
            "Card sin título",
        ),
        subtitle: getFirstText(
            translation.subtitle,
            language === "en" ? card.texts?.en?.subtitle : card.texts?.es?.subtitle,
            card.subtitle,
        ),
        content: getFirstText(
            translation.content,
            language === "en" ? card.texts?.en?.content : card.texts?.es?.content,
            card.content,
        ),
    }
}