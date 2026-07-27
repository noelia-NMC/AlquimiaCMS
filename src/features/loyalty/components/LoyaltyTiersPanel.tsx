import {
    RefreshCw,
    RotateCcw,
    Save,
    UsersRound,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import type {
    LoyaltyTier,
    LoyaltyTierPayload,
} from "../types/loyalty.types"

interface LoyaltyTiersPanelProps {
    tiers: LoyaltyTier[]
    isLoading: boolean
    savingTierId: string | null
    isRecalculating: boolean
    error: string
    onRetry: () => void
    onSave: (tier: LoyaltyTier, payload: LoyaltyTierPayload) => void
    onRecalculate: () => void
}

const tierStyles: Record<string, string> = {
    BRONZE: "bg-orange-100 text-orange-700",
    SILVER: "bg-zinc-100 text-zinc-700",
    GOLD: "bg-amber-100 text-amber-700",
    PLATINUM: "bg-slate-200 text-slate-700",
}

const tierLabels: Record<string, string> = {
    BRONZE: "Bronce",
    SILVER: "Plata",
    GOLD: "Oro",
    PLATINUM: "Platino",
}

function toPayload(tier: LoyaltyTier): LoyaltyTierPayload {
    return {
        name: tier.name,
        minLifetimePoints: tier.minLifetimePoints,
        sortOrder: tier.sortOrder,
        isActive: tier.isActive,
    }
}

function isSameDraft(
    tier: LoyaltyTier,
    draft: LoyaltyTierPayload,
) {
    return (
        tier.name === draft.name &&
        tier.minLifetimePoints === draft.minLifetimePoints &&
        tier.sortOrder === draft.sortOrder &&
        tier.isActive === draft.isActive
    )
}

export function LoyaltyTiersPanel({
    tiers,
    isLoading,
    savingTierId,
    isRecalculating,
    error,
    onRetry,
    onSave,
    onRecalculate,
}: LoyaltyTiersPanelProps) {
    const [drafts, setDrafts] = useState<
        Record<string, LoyaltyTierPayload>
    >({})
    const previousTiers = useRef<Record<string, LoyaltyTier>>({})

    useEffect(() => {
        setDrafts((current) =>
            Object.fromEntries(
                tiers.map((tier) => {
                    const previousTier = previousTiers.current[tier.id]
                    const currentDraft = current[tier.id]
                    const hadUnsavedChanges =
                        previousTier &&
                        currentDraft &&
                        !isSameDraft(previousTier, currentDraft)

                    return [
                        tier.id,
                        hadUnsavedChanges
                            ? currentDraft
                            : toPayload(tier),
                    ]
                }),
            ),
        )
        previousTiers.current = Object.fromEntries(
            tiers.map((tier) => [tier.id, tier]),
        )
    }, [tiers])

    const hasUnsavedChanges = useMemo(
        () =>
            tiers.some((tier) => {
                const draft = drafts[tier.id]
                return draft ? !isSameDraft(tier, draft) : false
            }),
        [drafts, tiers],
    )

    function updateDraft(
        tierId: string,
        values: Partial<LoyaltyTierPayload>,
    ) {
        setDrafts((current) => ({
            ...current,
            [tierId]: {
                ...current[tierId],
                ...values,
            },
        }))
    }

    function resetDraft(tier: LoyaltyTier) {
        setDrafts((current) => ({
            ...current,
            [tier.id]: toPayload(tier),
        }))
    }

    if (isLoading && tiers.length === 0) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-sm text-alquimia-gray">
                Cargando niveles...
            </div>
        )
    }

    if (tiers.length === 0) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                <p className="text-sm font-medium text-red-700">
                    {error || "No hay niveles configurados en el backend."}
                </p>
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-medium text-red-700 transition hover:bg-red-100"
                >
                    <RefreshCw className="h-4 w-4" />
                    Volver a intentar
                </button>
            </div>
        )
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <header className="flex flex-col gap-4 border-b border-alquimia-border p-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-alquimia-gray">
                        Niveles de fidelidad
                    </p>
                    <h2 className="mt-2 text-xl font-semibold text-alquimia-black">
                        Bronce, Plata, Oro y Platino
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-alquimia-gray">
                        Define desde cuántos puntos acumulados entra un cliente a cada nivel.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onRecalculate}
                    disabled={
                        isRecalculating ||
                        Boolean(savingTierId) ||
                        hasUnsavedChanges
                    }
                    title={
                        hasUnsavedChanges
                            ? "Guarda o descarta los cambios antes de recalcular"
                            : "Aplicar los niveles guardados a todos los clientes"
                    }
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${
                            isRecalculating ? "animate-spin" : ""
                        }`}
                    />
                    {isRecalculating
                        ? "Actualizando clientes..."
                        : "Recalcular clientes"}
                </button>
            </header>

            {error ? (
                <div className="mx-5 mt-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={onRetry}
                        className="shrink-0 font-medium underline underline-offset-4"
                    >
                        Actualizar
                    </button>
                </div>
            ) : null}

            <div className="grid gap-5 p-5 xl:grid-cols-2">
                {tiers.map((tier) => {
                    const draft = drafts[tier.id]
                    const code = tier.code.toUpperCase()

                    if (!draft) return null

                    const hasChanges = !isSameDraft(tier, draft)
                    const isSaving = savingTierId === tier.id

                    return (
                        <article
                            key={tier.id}
                            className="rounded-2xl border border-alquimia-border p-5"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                        tierStyles[code] ??
                                        "bg-alquimia-soft text-alquimia-black"
                                    }`}
                                >
                                    {tierLabels[code] ?? tier.name}
                                </span>

                                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-alquimia-gray">
                                    <input
                                        type="checkbox"
                                        checked={draft.isActive}
                                        onChange={(event) =>
                                            updateDraft(tier.id, {
                                                isActive:
                                                    event.target.checked,
                                            })
                                        }
                                        className="h-4 w-4 accent-alquimia-black"
                                    />
                                    Nivel activo
                                </label>
                            </div>

                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <label className="block">
                                    <span className="text-sm font-medium text-alquimia-black">
                                        Nombre visible
                                    </span>
                                    <input
                                        type="text"
                                        value={draft.name}
                                        maxLength={80}
                                        onChange={(event) =>
                                            updateDraft(tier.id, {
                                                name: event.target.value,
                                            })
                                        }
                                        className="mt-2 h-11 w-full rounded-xl border border-alquimia-border px-3 text-sm text-alquimia-black outline-none transition focus:border-alquimia-black"
                                    />
                                </label>

                                <label className="block">
                                    <span className="text-sm font-medium text-alquimia-black">
                                        Puntos mínimos
                                    </span>
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={draft.minLifetimePoints}
                                        onChange={(event) =>
                                            updateDraft(tier.id, {
                                                minLifetimePoints: Number(
                                                    event.target.value,
                                                ),
                                            })
                                        }
                                        className="mt-2 h-11 w-full rounded-xl border border-alquimia-border px-3 text-sm text-alquimia-black outline-none transition focus:border-alquimia-black"
                                    />
                                </label>
                            </div>

                            <p className="mt-4 text-xs leading-5 text-alquimia-gray">
                                Los clientes con al menos {draft.minLifetimePoints.toLocaleString("es-BO")} puntos acumulados pueden pertenecer a este nivel.
                            </p>

                            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => resetDraft(tier)}
                                    disabled={
                                        !hasChanges ||
                                        Boolean(savingTierId) ||
                                        isRecalculating
                                    }
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <RotateCcw className="h-4 w-4" />
                                    Descartar
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onSave(tier, draft)}
                                    disabled={
                                        !hasChanges ||
                                        Boolean(savingTierId) ||
                                        isRecalculating
                                    }
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-4 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Save className="h-4 w-4" />
                                    {isSaving
                                        ? "Guardando..."
                                        : "Guardar nivel"}
                                </button>
                            </div>
                        </article>
                    )
                })}
            </div>

            <footer className="border-t border-alquimia-border bg-alquimia-soft/50 px-5 py-4 text-sm leading-6 text-alquimia-gray">
                <span className="inline-flex items-start gap-2">
                    <UsersRound className="mt-0.5 h-4 w-4 shrink-0" />
                    Guarda los cambios de cada nivel y después usa “Recalcular clientes”. El sistema revisará las cuentas existentes y moverá únicamente las que correspondan.
                </span>
            </footer>
        </section>
    )
}
