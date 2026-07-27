import { Check, ChevronDown, Globe2 } from "lucide-react"
import type { ProductLanguage } from "../../types/product.types"

interface ProductLanguageSelectorProps {
    language: ProductLanguage
    isOpen: boolean
    disabled?: boolean
    onToggle: () => void
    onSelect: (language: ProductLanguage) => void
}

const languageLabels: Record<ProductLanguage, string> = {
    en: "English",
    es: "Español",
}

const languages: ProductLanguage[] = ["en", "es"]

export function ProductLanguageSelector({
    language,
    isOpen,
    disabled = false,
    onToggle,
    onSelect,
}: ProductLanguageSelectorProps) {
    return (
        <div className="relative">
            <button
                type="button"
                onClick={onToggle}
                disabled={disabled}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
            >
                <Globe2 size={15} />
                {languageLabels[language]}
                <ChevronDown size={14} />
            </button>

            {isOpen && !disabled && (
                <div
                    role="menu"
                    className="absolute right-0 top-12 z-30 w-40 rounded-xl border border-alquimia-border bg-alquimia-white p-1.5 shadow-xl"
                >
                    {languages.map((item) => (
                        <button
                            key={item}
                            type="button"
                            role="menuitemradio"
                            aria-checked={language === item}
                            onClick={() => onSelect(item)}
                            className="flex h-9 w-full items-center justify-between rounded-lg px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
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
