import { X } from "lucide-react"

interface ProductChipSelectProps {
    label: string
    helper: string
    values: string[]
    options: string[]
    onChange: (values: string[]) => void
}

export function ProductChipSelect({
    label,
    helper,
    values,
    options,
    onChange,
}: ProductChipSelectProps) {
    function handleToggle(value: string) {
        if (values.includes(value)) {
            onChange(values.filter((item) => item !== value))
            return
        }

        if (values.length >= 4) {
            return
        }

        onChange([...values, value])
    }

    return (
        <div>
            <span className="text-[13px] font-medium text-alquimia-black">
                {label}
            </span>

            <p className="mt-1 text-[12px] text-alquimia-muted">
                {helper}
            </p>

            <div className="mt-2 flex min-h-10 flex-wrap items-center gap-2 rounded-md border border-alquimia-border bg-alquimia-white px-3 py-2">
                {values.map((value) => (
                    <button
                        key={value}
                        type="button"
                        onClick={() => handleToggle(value)}
                        className="inline-flex h-7 items-center gap-2 rounded-md bg-alquimia-black px-2 text-[12px] font-medium text-alquimia-white"
                    >
                        {value}
                        <X size={12} />
                    </button>
                ))}

                <select
                    value=""
                    onChange={(event) => {
                        if (event.target.value) {
                            handleToggle(event.target.value)
                        }
                    }}
                    className="h-7 flex-1 bg-transparent text-[13px] text-alquimia-black outline-none"
                >
                    <option value="">Seleccionar</option>
                    {options.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    )
}