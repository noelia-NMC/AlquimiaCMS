import { Check, ChevronDown, Globe2 } from "lucide-react"
import type { SectionLanguage } from "../types/page.types"

interface SectionLanguageSelectorProps {
    language: SectionLanguage
    isOpen: boolean
    onToggle: () => void
    onSelect: (language: SectionLanguage) => void
}

const languageLabels: Record<SectionLanguage, string> = {
    es: "Español",
    en: "English",
}

export function SectionLanguageSelector({
    language,
    isOpen,
    onToggle,
    onSelect,
}: SectionLanguageSelectorProps) {
    return (
        <div className="relative">
            <button
                type="button"
                onClick={onToggle}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-blue px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90"
            >
                <Globe2 size={15} />
                {languageLabels[language]}
                <ChevronDown size={15} />
            </button>

            {isOpen ? (
                <div className="absolute right-0 top-11 z-20 w-36 rounded-md border border-alquimia-border bg-alquimia-white p-1 shadow-xl">
                    {(["es", "en"] as SectionLanguage[]).map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => onSelect(item)}
                            className="flex h-9 w-full items-center justify-between rounded-md px-3 text-left text-[13px] font-bold text-alquimia-black transition hover:bg-alquimia-cream/50"
                        >
                            {languageLabels[item]}
                            {language === item ? <Check size={14} /> : null}
                        </button>
                    ))}
                </div>
            ) : null}
        </div>
    )
}