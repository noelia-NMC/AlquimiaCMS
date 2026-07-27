import { Check, ChevronDown, Globe2 } from "lucide-react"
import type { ProducerLanguage } from "../../types/producer.types"

interface ProducerLanguageSelectorProps {
    language: ProducerLanguage
    isOpen: boolean
    onToggle: () => void
    onSelect: (language: ProducerLanguage) => void
}

const languageLabels: Record<ProducerLanguage, string> = {
    es: "Español",
    en: "Inglés base",
}

export function ProducerLanguageSelector({
    language,
    isOpen,
    onToggle,
    onSelect,
}: ProducerLanguageSelectorProps) {
    return (
        <div className="relative">
            <button
                type="button"
                onClick={onToggle}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-blue px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
            >
                <Globe2 size={15} />
                {languageLabels[language]}
                <ChevronDown size={15} />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-11 z-20 w-40 rounded-md border border-alquimia-border bg-alquimia-white p-1 shadow-xl">
                    {(["en", "es"] as ProducerLanguage[]).map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => onSelect(item)}
                            className="flex h-9 w-full items-center justify-between rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                        >
                            {languageLabels[item]}
                            {language === item && <Check size={14} />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}