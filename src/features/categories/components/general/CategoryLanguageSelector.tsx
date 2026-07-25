import { Check, ChevronDown, Globe2 } from "lucide-react"
import type { CategoryLanguage } from "../../types/category.types"

interface CategoryLanguageSelectorProps {
    language: CategoryLanguage
    isOpen: boolean
    onToggle: () => void
    onSelect: (language: CategoryLanguage) => void
}

const languages: Array<{
    value: CategoryLanguage
    label: string
}> = [
    {
        value: "en",
        label: "Inglés base",
    },
    {
        value: "es",
        label: "Español",
    },
]

export function CategoryLanguageSelector({
    language,
    isOpen,
    onToggle,
    onSelect,
}: CategoryLanguageSelectorProps) {
    const currentLanguage = languages.find((item) => item.value === language)

    return (
        <div className="relative">
            <button
                type="button"
                onClick={onToggle}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-blue px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
            >
                <Globe2 size={15} />
                {currentLanguage?.label}
                <ChevronDown size={15} />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-11 z-20 w-40 rounded-md border border-alquimia-border bg-alquimia-white p-1 shadow-xl">
                    {languages.map((item) => (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => onSelect(item.value)}
                            className="flex h-9 w-full items-center justify-between rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                        >
                            {item.label}
                            {language === item.value && <Check size={14} />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}