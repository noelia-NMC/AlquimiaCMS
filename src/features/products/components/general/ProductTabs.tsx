export type ProductTab =
    | "general"
    | "media"
    | "variants"
    | "options"
    | "categories"
    | "attributes"
    | "offers"
    | "related"
    | "web-detail"
    | "loyalty"

interface ProductTabsProps {
    value: ProductTab
    onChange: (value: ProductTab) => void
    disabledTabs?: Partial<Record<ProductTab, boolean>>
    hiddenTabs?: Partial<Record<ProductTab, boolean>>
}

const tabs: Array<{ value: ProductTab; label: string }> = [
    { value: "general", label: "Información" },
    { value: "media", label: "Multimedia" },
    { value: "variants", label: "Presentaciones" },
    { value: "options", label: "Opciones" },
    { value: "attributes", label: "Características" },
    { value: "offers", label: "Promociones" },
    { value: "related", label: "Relacionados" },
    { value: "web-detail", label: "Detalle WEB" },
    //{ value: "loyalty", label: "Puntos" },
]

export function ProductTabs({
    value,
    onChange,
    disabledTabs = {},
    hiddenTabs = {},
}: ProductTabsProps) {
    return (
        <div
            className="grid grid-cols-2 gap-2 border-b border-alquimia-border pb-4 sm:grid-cols-3 lg:flex lg:flex-wrap"
            role="tablist"
            aria-label="Secciones del producto"
        >
            {tabs.filter((tab) => !hiddenTabs[tab.value]).map((tab) => {
                const isActive = value === tab.value
                const isDisabled = disabledTabs[tab.value] === true

                return (
                    <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`product-panel-${tab.value}`}
                        tabIndex={isActive ? 0 : -1}
                        disabled={isDisabled}
                        onClick={() => onChange(tab.value)}
                        className={`min-h-10 rounded-lg px-3 py-2 text-[12px] font-semibold transition sm:text-[13px] lg:px-4 ${
                            isActive
                                ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                : "bg-alquimia-soft text-alquimia-black hover:bg-alquimia-cream"
                        } disabled:cursor-not-allowed disabled:opacity-45`}
                    >
                        {tab.label}
                    </button>
                )
            })}
        </div>
    )
}
