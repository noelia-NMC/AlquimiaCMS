import {
    ArrowDownToLine,
    Coins,
    RefreshCw,
    RotateCcw,
    Save,
    ShoppingBag,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import type {
    LoyaltySettings,
    LoyaltySettingsPayload,
} from "../types/loyalty.types"

interface LoyaltySettingsPanelProps {
    settings: LoyaltySettings | null
    isLoading: boolean
    isSaving: boolean
    error: string
    onRetry: () => void
    onSave: (payload: LoyaltySettingsPayload) => void
}

function parseRate(value: string) {
    return Number(value.trim().replace(",", "."))
}

function parsePositiveValue(value: string) {
    const parsed = Number(value.trim().replace(",", "."))
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
}

function formatDecimal(value: number) {
    return new Intl.NumberFormat("es-BO", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(value)
}

const redemptionPresets = [10, 50, 100, 1000]
const purchasePresets = [0.5, 1, 2, 5]

export function LoyaltySettingsPanel({
    settings,
    isLoading,
    isSaving,
    error,
    onRetry,
    onSave,
}: LoyaltySettingsPanelProps) {
    const [redemptionRate, setRedemptionRate] = useState("")
    const [purchaseRate, setPurchaseRate] = useState("")
    const [purchaseSimulator, setPurchaseSimulator] = useState("50")
    const [redemptionSimulator, setRedemptionSimulator] = useState("1000")
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        if (!settings) return

        setRedemptionRate(String(settings.pointsPerCurrencyUnit))
        setPurchaseRate(
            String(settings.purchasePointsPerCurrencyUnit),
        )
        setErrorMessage("")
    }, [settings])

    const parsedRedemptionRate = parseRate(redemptionRate)
    const parsedPurchaseRate = parseRate(purchaseRate)
    const purchaseAmount = parsePositiveValue(purchaseSimulator)
    const pointsToRedeem = parsePositiveValue(redemptionSimulator)

    const hasValidRates =
        Number.isFinite(parsedRedemptionRate) &&
        parsedRedemptionRate >= 0.01 &&
        Number.isFinite(parsedPurchaseRate) &&
        parsedPurchaseRate >= 0.01

    const hasChanges = useMemo(() => {
        if (!settings || !hasValidRates) return false

        return (
            parsedRedemptionRate !== settings.pointsPerCurrencyUnit ||
            parsedPurchaseRate !==
                settings.purchasePointsPerCurrencyUnit
        )
    }, [
        hasValidRates,
        parsedPurchaseRate,
        parsedRedemptionRate,
        settings,
    ])

    const earnedPoints = hasValidRates
        ? purchaseAmount * parsedPurchaseRate
        : 0

    const discountAmount = hasValidRates
        ? pointsToRedeem / parsedRedemptionRate
        : 0

    function updateRedemptionRate(value: string) {
        setRedemptionRate(value)
        setErrorMessage("")
    }

    function updatePurchaseRate(value: string) {
        setPurchaseRate(value)
        setErrorMessage("")
    }

    function resetForm() {
        if (!settings) return

        setRedemptionRate(String(settings.pointsPerCurrencyUnit))
        setPurchaseRate(
            String(settings.purchasePointsPerCurrencyUnit),
        )
        setErrorMessage("")
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()

        const pointsPerCurrencyUnit = parseRate(redemptionRate)
        const purchasePointsPerCurrencyUnit = parseRate(purchaseRate)

        if (
            !Number.isFinite(pointsPerCurrencyUnit) ||
            pointsPerCurrencyUnit < 0.01 ||
            !Number.isFinite(purchasePointsPerCurrencyUnit) ||
            purchasePointsPerCurrencyUnit < 0.01
        ) {
            setErrorMessage(
                "La ganancia y el canje deben ser números iguales o mayores a 0,01.",
            )
            return
        }

        if (!hasChanges) return

        setErrorMessage("")
        onSave({
            pointsPerCurrencyUnit,
            purchasePointsPerCurrencyUnit,
        })
    }

    if (isLoading && !settings) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-8 text-sm text-alquimia-gray">
                Cargando configuración...
            </div>
        )
    }

    if (!settings) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                <p className="text-sm font-medium text-red-700">
                    {error ||
                        "No se pudo cargar la configuración de puntos."}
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
        <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm"
        >
            <header className="border-b border-alquimia-border p-5">
                <p className="text-xs uppercase tracking-[0.25em] text-alquimia-gray">
                    Configuración de puntos
                </p>
                <h2 className="mt-2 text-xl font-semibold text-alquimia-black">
                    Ganancia y canje
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-alquimia-gray">
                    Configura cuánto gana un cliente por sus compras y cuánto valen sus puntos al usarlos como descuento.
                </p>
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
                <section className="rounded-2xl border border-alquimia-border p-5">
                    <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                            <ShoppingBag className="h-5 w-5" />
                        </span>
                        <div>
                            <h3 className="text-base font-semibold text-alquimia-black">
                                Ganancia por compra
                            </h3>
                            <p className="mt-1 text-sm leading-6 text-alquimia-gray">
                                Por cada Bs 1 gastado, el cliente recibe la cantidad de puntos que definas aquí.
                            </p>
                        </div>
                    </div>

                    <label className="mt-5 block">
                        <span className="text-xs font-medium uppercase tracking-wide text-alquimia-gray">
                            Por cada Bs 1 gana
                        </span>
                        <div className="relative mt-2">
                            <input
                                type="text"
                                inputMode="decimal"
                                value={purchaseRate}
                                onChange={(event) =>
                                    updatePurchaseRate(event.target.value)
                                }
                                aria-label="Puntos ganados por cada boliviano"
                                className="h-12 w-full rounded-xl border border-alquimia-border px-4 pr-20 text-base font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                            />
                            <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-alquimia-gray">
                                puntos
                            </span>
                        </div>
                    </label>

                    <div className="mt-3 flex flex-wrap gap-2">
                        {purchasePresets.map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() =>
                                    updatePurchaseRate(String(preset))
                                }
                                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                    parsedPurchaseRate === preset
                                        ? "border-alquimia-black bg-alquimia-black text-alquimia-white"
                                        : "border-alquimia-border text-alquimia-gray hover:border-alquimia-gold hover:text-alquimia-black"
                                }`}
                            >
                                {formatDecimal(preset)} pts
                            </button>
                        ))}
                    </div>

                    <div className="mt-5 rounded-xl bg-alquimia-soft p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-alquimia-black">
                            <Coins className="h-4 w-4" />
                            Simulador de ganancia
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                            <label className="min-w-0 flex-1">
                                <span className="mb-1 block text-xs text-alquimia-gray">
                                    Compra de
                                </span>
                                <div className="relative">
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={purchaseSimulator}
                                        onChange={(event) =>
                                            setPurchaseSimulator(event.target.value)
                                        }
                                        className="h-10 w-full rounded-lg border border-alquimia-border bg-alquimia-white px-3 pr-10 text-sm outline-none focus:border-alquimia-gold"
                                    />
                                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-alquimia-gray">
                                        Bs
                                    </span>
                                </div>
                            </label>
                            <ArrowDownToLine className="mt-5 h-4 w-4 shrink-0 text-alquimia-gray" />
                            <div className="min-w-0 flex-1">
                                <span className="mb-1 block text-xs text-alquimia-gray">
                                    Cliente gana
                                </span>
                                <div className="flex h-10 items-center rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-sm font-semibold text-alquimia-black">
                                    {formatDecimal(earnedPoints)} puntos
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="rounded-2xl border border-alquimia-border p-5">
                    <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                            <Coins className="h-5 w-5" />
                        </span>
                        <div>
                            <h3 className="text-base font-semibold text-alquimia-black">
                                Canje de puntos
                            </h3>
                            <p className="mt-1 text-sm leading-6 text-alquimia-gray">
                                Define cuántos puntos necesita el cliente para obtener Bs 1 de descuento.
                            </p>
                        </div>
                    </div>

                    <label className="mt-5 block">
                        <span className="text-xs font-medium uppercase tracking-wide text-alquimia-gray">
                            Bs 1 de descuento cuesta
                        </span>
                        <div className="relative mt-2">
                            <input
                                type="text"
                                inputMode="decimal"
                                value={redemptionRate}
                                onChange={(event) =>
                                    updateRedemptionRate(event.target.value)
                                }
                                aria-label="Puntos necesarios para descontar un boliviano"
                                className="h-12 w-full rounded-xl border border-alquimia-border px-4 pr-20 text-base font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                            />
                            <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-alquimia-gray">
                                puntos
                            </span>
                        </div>
                    </label>

                    <div className="mt-3 flex flex-wrap gap-2">
                        {redemptionPresets.map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() =>
                                    updateRedemptionRate(String(preset))
                                }
                                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                    parsedRedemptionRate === preset
                                        ? "border-alquimia-black bg-alquimia-black text-alquimia-white"
                                        : "border-alquimia-border text-alquimia-gray hover:border-alquimia-gold hover:text-alquimia-black"
                                }`}
                            >
                                {formatDecimal(preset)} pts = Bs 1
                            </button>
                        ))}
                    </div>

                    <div className="mt-5 rounded-xl bg-alquimia-soft p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-alquimia-black">
                            <RotateCcw className="h-4 w-4" />
                            Simulador de canje
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                            <label className="min-w-0 flex-1">
                                <span className="mb-1 block text-xs text-alquimia-gray">
                                    Usa
                                </span>
                                <div className="relative">
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={redemptionSimulator}
                                        onChange={(event) =>
                                            setRedemptionSimulator(event.target.value)
                                        }
                                        className="h-10 w-full rounded-lg border border-alquimia-border bg-alquimia-white px-3 pr-16 text-sm outline-none focus:border-alquimia-gold"
                                    />
                                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-alquimia-gray">
                                        puntos
                                    </span>
                                </div>
                            </label>
                            <ArrowDownToLine className="mt-5 h-4 w-4 shrink-0 text-alquimia-gray" />
                            <div className="min-w-0 flex-1">
                                <span className="mb-1 block text-xs text-alquimia-gray">
                                    Descuento
                                </span>
                                <div className="flex h-10 items-center rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-sm font-semibold text-alquimia-black">
                                    Bs {formatDecimal(discountAmount)}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <div className="mx-5 mb-5 rounded-xl border border-alquimia-border bg-alquimia-soft/60 px-4 py-3 text-sm leading-6 text-alquimia-gray">
                <strong className="text-alquimia-black">Importante:</strong>{" "}
                la ganancia global se usa al registrar compras presenciales mediante QR o código. Las compras de la app o web conservan los puntos configurados en cada producto o presentación.
            </div>

            {errorMessage ? (
                <p
                    role="alert"
                    className="mx-5 mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {errorMessage}
                </p>
            ) : null}

            <footer className="flex flex-col-reverse gap-3 border-t border-alquimia-border p-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-alquimia-gray">
                    {hasChanges
                        ? "Hay cambios pendientes por guardar."
                        : "La configuración está actualizada."}
                </p>
                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={resetForm}
                        disabled={isSaving || !hasChanges}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RotateCcw className="h-4 w-4" />
                        Descartar cambios
                    </button>
                    <button
                        type="submit"
                        disabled={isSaving || !hasChanges}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Save className="h-4 w-4" />
                        {isSaving
                            ? "Guardando..."
                            : "Guardar configuración"}
                    </button>
                </div>
            </footer>
        </form>
    )
}
