import { ChevronLeft, ChevronRight } from "lucide-react"

interface CoffeeScoreInputProps {
    label: string
    value: number
    onChange: (value: number) => void
}

export function CoffeeScoreInput({ label, value, onChange }: CoffeeScoreInputProps) {
    function handleDecrease() {
        onChange(Math.max(1, value - 1))
    }

    function handleIncrease() {
        onChange(Math.min(10, value + 1))
    }

    return (
        <div>
            <span className="text-[13px] font-medium text-alquimia-black">
                {label}
            </span>

            <div className="mt-2 flex h-10 items-center justify-between rounded-md border border-alquimia-border bg-alquimia-white px-3">
                <button
                    type="button"
                    onClick={handleDecrease}
                    className="text-alquimia-black transition hover:text-alquimia-gold"
                >
                    <ChevronLeft size={16} />
                </button>

                <span className="text-[13px] font-medium text-alquimia-black">
                    {value}
                </span>

                <button
                    type="button"
                    onClick={handleIncrease}
                    className="text-alquimia-black transition hover:text-alquimia-gold"
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    )
}