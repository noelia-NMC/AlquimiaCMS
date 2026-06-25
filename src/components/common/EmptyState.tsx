import type { LucideIcon } from "lucide-react"

interface EmptyStateProps {
    icon: LucideIcon
    title: string
    description: string
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
    return (
        <div className="mt-6 flex min-h-80 flex-col items-center justify-center rounded-4xl border border-dashed border-alquimia-gold/60 bg-alquimia-cream px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-alquimia-black shadow-sm shadow-alquimia-black/5">
                <Icon size={24} />
            </div>

            <h3 className="mt-5 text-xl font-semibold tracking-[-0.03em] text-alquimia-black">
                {title}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-alquimia-muted">{description}</p>
        </div>
    )
}