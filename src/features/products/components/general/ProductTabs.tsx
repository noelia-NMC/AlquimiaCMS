interface ProductTabsProps {
    value: "general" | "variants" | "offers" | "related"
    onChange: (
        value: "general" | "variants" | "offers" | "related",
    ) => void
}

const tabs = [
    {
        value: "general",
        label: "Información",
    },
    {
        value: "variants",
        label: "Presentaciones",
    },
    {
        value: "offers",
        label: "Promociones",
    },
    {
        value: "related",
        label: "Relacionados",
    },
] as const

export function ProductTabs({
    value,
    onChange,
}: ProductTabsProps) {
    return (
        <div className="mb-6 flex flex-wrap gap-2 border-b border-alquimia-border pb-4">
            {tabs.map((tab) => (
                <button
                    key={tab.value}
                    type="button"
                    onClick={() => onChange(tab.value)}
                    className={`rounded-lg px-4 py-2 text-[13px] font-semibold transition ${
                        value === tab.value
                            ? "bg-alquimia-black text-alquimia-white"
                            : "bg-alquimia-soft text-alquimia-black hover:bg-alquimia-cream"
                    }`}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    )
}