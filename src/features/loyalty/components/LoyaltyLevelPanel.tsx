import type {
    LoyaltyLevel,
    LoyaltyMember,
} from "../types/loyalty.types"

interface LoyaltyLevelPanelProps {
    members: LoyaltyMember[]
}

const levels: Array<{
    value: LoyaltyLevel
    label: string
    description: string
    className: string
}> = [
    {
        value: "Gold",
        label: "Gold",
        description: "Clientes con mayor fidelidad",
        className: "bg-yellow-100 text-yellow-800",
    },
    {
        value: "Silver",
        label: "Silver",
        description: "Clientes en crecimiento",
        className: "bg-zinc-100 text-zinc-700",
    },
    {
        value: "Bronze",
        label: "Bronze",
        description: "Clientes que inician",
        className: "bg-orange-100 text-orange-700",
    },
]

export function LoyaltyLevelPanel({
    members,
}: LoyaltyLevelPanelProps) {
    return (
        <section className="rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <header className="border-b border-alquimia-border p-5">
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-alquimia-black">
                    Niveles
                </p>

                <h2 className="text-xl font-semibold text-alquimia-black">
                    Distribución de clientes
                </h2>

                <p className="mt-2 text-sm text-alquimia-gray">
                    Clasificación actual de los miembros del programa.
                </p>
            </header>

            <div className="divide-y divide-alquimia-border">
                {levels.map((level) => {
                    const total = members.filter(
                        (member) => member.level === level.value,
                    ).length

                    const percentage = members.length
                        ? Math.round((total / members.length) * 100)
                        : 0

                    return (
                        <article key={level.value} className="p-5">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <span
                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${level.className}`}
                                    >
                                        {level.label}
                                    </span>

                                    <p className="mt-2 text-sm text-alquimia-gray">
                                        {level.description}
                                    </p>
                                </div>

                                <div className="text-right">
                                    <p className="text-xl font-semibold text-alquimia-black">
                                        {total}
                                    </p>

                                    <p className="text-xs text-alquimia-gray">
                                        {percentage}%
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 h-2 overflow-hidden rounded-full bg-alquimia-soft">
                                <div
                                    className="h-full rounded-full bg-alquimia-black"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                        </article>
                    )
                })}
            </div>
        </section>
    )
}