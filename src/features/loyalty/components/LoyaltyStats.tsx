import { Gift, Star, Ticket, Users } from "lucide-react"
import type { LoyaltyMember, LoyaltyReward } from "../types/loyalty.types"

interface LoyaltyStatsProps {
    members: LoyaltyMember[]
    rewards: LoyaltyReward[]
}

export function LoyaltyStats({
    members,
    rewards,
}: LoyaltyStatsProps) {
    const activeMembers = members.filter(
        (member) => member.status === "active",
    ).length

    const totalPoints = members.reduce(
        (total, member) => total + member.points,
        0,
    )

    const activeRewards = rewards.filter(
        (reward) => reward.status === "active",
    ).length

    const stats = [
        {
            label: "Clientes inscritos",
            value: members.length,
            description: "Miembros registrados",
            icon: Users,
        },
        {
            label: "Clientes activos",
            value: activeMembers,
            description: "Participan actualmente",
            icon: Star,
        },
        {
            label: "Puntos disponibles",
            value: totalPoints.toLocaleString("es-BO"),
            description: "Saldo total de clientes",
            icon: Ticket,
        },
        {
            label: "Beneficios activos",
            value: activeRewards,
            description: "Visibles para canje",
            icon: Gift,
        },
    ]

    return (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
                const Icon = stat.icon

                return (
                    <article
                        key={stat.label}
                        className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-sm text-alquimia-gray">
                                    {stat.label}
                                </p>

                                <h3 className="mt-3 text-2xl font-semibold text-alquimia-black">
                                    {stat.value}
                                </h3>
                            </div>

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-alquimia-black text-alquimia-white">
                                <Icon className="h-5 w-5" />
                            </div>
                        </div>

                        <p className="mt-3 text-xs text-alquimia-gray">
                            {stat.description}
                        </p>
                    </article>
                )
            })}
        </section>
    )
}