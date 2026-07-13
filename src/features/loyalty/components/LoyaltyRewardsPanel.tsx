import { Edit, Gift, Trash2 } from "lucide-react"
import type { LoyaltyReward } from "../types/loyalty.types"

interface LoyaltyRewardsPanelProps {
    rewards: LoyaltyReward[]
    onEdit: (reward: LoyaltyReward) => void
    onDelete: (reward: LoyaltyReward) => void
}

const rewardStatusLabel = {
    active: "Activo",
    draft: "Borrador",
    expired: "Expirado",
}

const rewardStatusClassName = {
    active: "bg-emerald-100 text-emerald-700",
    draft: "bg-zinc-100 text-zinc-700",
    expired: "bg-red-100 text-red-700",
}

export function LoyaltyRewardsPanel({
    rewards,
    onEdit,
    onDelete,
}: LoyaltyRewardsPanelProps) {
    if (!rewards.length) {
        return (
            <section className="rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                    <Gift className="h-5 w-5" />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    No hay recompensas
                </h2>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-alquimia-gray">
                    Crea la primera recompensa para que los clientes
                    puedan utilizar sus puntos.
                </p>
            </section>
        )
    }

    return (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rewards.map((reward) => (
                <article
                    key={reward.id}
                    className="flex min-h-[250px] flex-col rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                >
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-alquimia-black text-alquimia-white">
                            <Gift className="h-5 w-5" />
                        </div>

                        <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${rewardStatusClassName[reward.status]}`}
                        >
                            {rewardStatusLabel[reward.status]}
                        </span>
                    </div>

                    <div className="mt-5 flex-1">
                        <h3 className="font-medium text-alquimia-black">
                            {reward.name}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-alquimia-gray">
                            {reward.description}
                        </p>

                        <p className="mt-4 text-sm font-medium text-alquimia-black">
                            {reward.pointsRequired.toLocaleString(
                                "es-BO",
                            )}{" "}
                            puntos
                        </p>
                    </div>

                    <div className="mt-5 flex gap-2 border-t border-alquimia-border pt-4">
                        <button
                            type="button"
                            onClick={() => onEdit(reward)}
                            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-alquimia-border px-3 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                        >
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                        </button>

                        <button
                            type="button"
                            onClick={() => onDelete(reward)}
                            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-alquimia-danger/40 px-3 text-sm font-medium text-alquimia-danger transition hover:bg-alquimia-danger/10"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Eliminar
                        </button>
                    </div>
                </article>
            ))}
        </section>
    )
}