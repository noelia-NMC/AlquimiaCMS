import { Check, ChevronDown, Globe2 } from "lucide-react"
import type { CardLanguage } from "../types/card.types"

interface CardLanguageSelectorProps {
    language: CardLanguage
    isOpen: boolean
    onToggle: () => void
    onSelect: (language: CardLanguage) => void
}

const languageLabels: Record<CardLanguage, string> = {
    en: "English",
    es: "Español",
}

export function CardLanguageSelector({
    language,
    isOpen,
    onToggle,
    onSelect,
}: CardLanguageSelectorProps) {
    return (
        <div className="relative">
            <button
                type="button"
                onClick={onToggle}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-blue px-4 text-sm font-bold text-alquimia-white transition hover:bg-alquimia-black/90"
            >
                <Globe2 size={16} />
                {languageLabels[language]}
                <ChevronDown size={16} />
            </button>

            {isOpen ? (
                <div className="absolute right-0 top-12 z-30 w-40 rounded-xl border border-alquimia-border bg-alquimia-white p-1 shadow-xl">
                    {(["en", "es"] as CardLanguage[]).map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => onSelect(item)}
                            className="flex h-10 w-full items-center justify-between rounded-lg px-3 text-left text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/50"
                        >
                            {languageLabels[item]}
                            {language === item ? <Check size={15} /> : null}
                        </button>
                    ))}
                </div>
            ) : null}
        </div>
    )
}