import { Plus } from "lucide-react"
import { Link } from "react-router"

interface PageHeaderProps {
    eyebrow?: string
    title: string
    description?: string
    actionLabel?: string
    actionHref?: string
}

export function PageHeader({
    eyebrow,
    title,
    description,
    actionLabel,
    actionHref,
}: PageHeaderProps) {
    return (
        <header className="flex flex-col gap-5 rounded-4xl border border-alquimia-border bg-white px-6 py-6 shadow-sm shadow-alquimia-black/5 lg:flex-row lg:items-center lg:justify-between">
            <div>
                {eyebrow && (
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-alquimia-gold">
                        {eyebrow}
                    </p>
                )}

                <h2 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-alquimia-black">
                    {title}
                </h2>

                {description && (
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-alquimia-muted">
                        {description}
                    </p>
                )}
            </div>

            {actionLabel && actionHref && (
                <Link
                    to={actionHref}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-alquimia-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-alquimia-black/90"
                >
                    <Plus size={18} />
                    {actionLabel}
                </Link>
            )}
        </header>
    )
}