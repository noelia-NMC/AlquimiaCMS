interface StoreSettingsToggleProps {
    title: string
    description: string
    checked: boolean
    disabled?: boolean
    onChange: (checked: boolean) => void
}

export function StoreSettingsToggle({
    title,
    description,
    checked,
    disabled = false,
    onChange,
}: StoreSettingsToggleProps) {
    return (
        <label
            className={`flex items-center justify-between gap-4 rounded-xl border border-alquimia-border bg-alquimia-white p-4 transition ${
                disabled
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer hover:bg-alquimia-soft/60"
            }`}
        >
            <span className="min-w-0">
                <span className="block text-sm font-semibold text-alquimia-black">
                    {title}
                </span>
                <span className="mt-1 block text-xs leading-5 text-alquimia-gray">
                    {description}
                </span>
            </span>

            <span className="relative inline-flex shrink-0">
                <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={(event) => onChange(event.target.checked)}
                    className="peer sr-only"
                />
                <span className="h-6 w-11 rounded-full bg-alquimia-border transition peer-checked:bg-alquimia-black peer-focus-visible:ring-2 peer-focus-visible:ring-alquimia-gold peer-focus-visible:ring-offset-2" />
                <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-alquimia-white shadow-sm transition peer-checked:translate-x-5" />
            </span>
        </label>
    )
}
