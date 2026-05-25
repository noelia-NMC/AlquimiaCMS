import type { SectionFormProps } from "./sectionForm.types"
import { BannerSectionForm } from "./BannerSectionForm"
import { CardsSectionForm } from "./CardsSectionForm"
import { DefaultSectionForm } from "./DefaultSectionForm"
import { HeroSectionForm } from "./HeroSectionForm"
import { MediaSectionForm } from "./MediaSectionForm"
import { TextSectionForm } from "./TextSectionForm"

function normalizeDisplayType(value?: string) {
    return String(value ?? "").trim().toUpperCase()
}

export function SectionFormRenderer(props: SectionFormProps) {
    const displayType = normalizeDisplayType(
        props.section.displayTypeCode || props.section.template,
    )

    if (displayType === "HERO" || displayType === "HEADER") {
        return <HeroSectionForm {...props} />
    }

    if (displayType === "BANNER" || displayType === "TESTIMONIAL") {
        return <BannerSectionForm {...props} />
    }

    if (
        displayType === "BACKGROUND" ||
        displayType === "THUMBNAIL" ||
        displayType === "ICON" ||
        displayType === "MOBILE" ||
        displayType === "SIDEBAR"
    ) {
        return <MediaSectionForm {...props} />
    }

    if (displayType === "CUSTOM") {
        return <TextSectionForm {...props} />
    }

    if (
        displayType === "CAROUSEL" ||
        displayType === "SLIDER" ||
        displayType === "GRID" ||
        displayType === "LIST" ||
        displayType === "TABS" ||
        displayType === "ACCORDION"
    ) {
        return <CardsSectionForm {...props} />
    }

    return <DefaultSectionForm {...props} />
}