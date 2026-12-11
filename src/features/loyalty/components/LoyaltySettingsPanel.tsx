import {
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

const DEFAULT_PURCHASE_AMOUNT = 10
const DEFAULT_REDEMPTION_AMOUNT = 1
const purchasePointPresets = [2, 5, 10]

function parseValue(value: string) {
    return Number(value.trim().replace(",", "."))
}

function normalizeRate(value: number) {
    return Number(value.toFixed(6))
}

function formatInputValue(value: number) {
    return String(Number(value.toFixed(6)))
}

function formatDecimal(value: number) {
    return new Intl.NumberFormat("es-BO", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(value)
}

function ratesAreEqual(firstRate: number, secondRate: number) {
    return Math.abs(firstRate - secondRate) < 0.000001
}

export function LoyaltySettingsPanel({
    settings,
    isLoading,
    isSaving,
    error,
    onRetry,
    onSave,
}: LoyaltySettingsPanelProps) {
    const [purchaseAmount, setPurchaseAmount] = useState("")
    const [purchasePoints, setPurchasePoints] = useState("")
    const [redemptionPoints, setRedemptionPoints] = useState("")
    const [redemptionAmount, setRedemptionAmount] = useState("")
    const [errorMessage, setErrorMessage] = useState("")

    function loadSettingsValues(currentSettings: LoyaltySettings) {
        setPurchaseAmount(String(DEFAULT_PURCHASE_AMOUNT))
        setPurchasePoints(
            formatInputValue(
                currentSettings.purchasePointsPerCurrencyUnit *
                    DEFAULT_PURCHASE_AMOUNT,
            ),
        )
        setRedemptionPoints(
            formatInputValue(
                currentSettings.pointsPerCurrencyUnit *
                    DEFAULT_REDEMPTION_AMOUNT,
            ),
        )
        setRedemptionAmount(String(DEFAULT_REDEMPTION_AMOUNT))
        setErrorMessage("")
    }

    useEffect(() => {
        if (!settings) return

        loadSettingsValues(settings)
    }, [settings])

    const parsedPurchaseAmount = parseValue(purchaseAmount)
    const parsedPurchasePoints = parseValue(purchasePoints)
    const parsedRedemptionPoints = parseValue(redemptionPoints)
    const parsedRedemptionAmount = parseValue(redemptionAmount)

    const hasValidValues =
        Number.isFinite(parsedPurchaseAmount) &&
        parsedPurchaseAmount > 0 &&
        Number.isFinite(parsedPurchasePoints) &&
        parsedPurchasePoints > 0 &&
        Number.isFinite(parsedRedemptionPoints) &&
        parsedRedemptionPoints > 0 &&
        Number.isFinite(parsedRedemptionAmount) &&
        parsedRedemptionAmount > 0

    const purchaseRate = hasValidValues
        ? normalizeRate(parsedPurchasePoints / parsedPurchaseAmount)
        : 0
    const redemptionRate = hasValidValues
        ? normalizeRate(parsedRedemptionPoints / parsedRedemptionAmount)
        : 0

    const hasChanges = useMemo(() => {
        if (!settings || !hasValidValues) return false

        return (
            !ratesAreEqual(
                redemptionRate,
                settings.pointsPerCurrencyUnit,
            ) ||
            !ratesAreEqual(
                purchaseRate,
                settings.purchasePointsPerCurrencyUnit,
            )
        )
    }, [
        hasValidValues,
        purchaseRate,
        redemptionRate,
        settings,
    ])

    function updateValue(
        setter: React.Dispatch<React.SetStateAction<string>>,
        value: string,
    ) {
        setter(value)
        setErrorMessage("")
    }

    function resetForm() {
        if (!settings) return

        loadSettingsValues(settings)
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (!hasValidValues || purchaseRate < 0.01 || redemptionRate < 0.01) {
            setErrorMessage(
                "Completa los cuatro campos con valores mayores a cero. La equivalencia mínima permitida es de 0,01 puntos por cada Bs 1.",
            )
            return
        }

        if (!hasChanges) return

        setErrorMessage("")
        onSave({
            pointsPerCurrencyUnit: redemptionRate,
            purchasePointsPerCurrencyUnit: purchaseRate,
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
                    Define de forma sencilla cuántos puntos gana el cliente y cuántos puede usar como descuento.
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
                                Puntos por compra
                            </h3>
                            <p className="mt-1 text-sm leading-6 text-alquimia-gray">
                                Configura el monto de compra y los puntos que recibirá el cliente.
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <label className="block">
                            <span className="text-xs font-medium uppercase tracking-wide text-alquimia-gray">
                                Por cada compra de
                            </span>
                            <div className="relative mt-2">
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    min="5"
                                    step="5"
                                    value={purchaseAmount}
                                    onChange={(event) =>
                                        updateValue(
                                            setPurchaseAmount,
                                            event.target.value,
                                        )
                                    }
                                    aria-label="Monto de compra en bolivianos"
                                    className="h-12 w-full rounded-xl border border-alquimia-border px-4 pr-12 text-base font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                                />
                                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-alquimia-gray">
                                    Bs
                                </span>
                            </div>
                        </label>

                        <label className="block">
                            <span className="text-xs font-medium uppercase tracking-wide text-alquimia-gray">
                                El cliente gana
                            </span>
                            <div className="relative mt-2">
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    min="0.5"
                                    step="0.5"
                                    value={purchasePoints}
                                    onChange={(event) =>
                                        updateValue(
                                            setPurchasePoints,
                                            event.target.value,
                                        )
                                    }
                                    aria-label="Puntos ganados por la compra"
                                    className="h-12 w-full rounded-xl border border-alquimia-border px-4 pr-20 text-base font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                                />
                                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-alquimia-gray">
                                    puntos
                                </span>
                            </div>
                        </label>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-xs text-alquimia-gray">
                            Opciones rápidas:
                        </span>
                        {purchasePointPresets.map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() =>
                                    updateValue(
                                        setPurchasePoints,
                                        String(preset),
                                    )
                                }
                                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                    parsedPurchasePoints === preset
                                        ? "border-alquimia-black bg-alquimia-black text-alquimia-white"
                                        : "border-alquimia-border text-alquimia-gray hover:border-alquimia-gold hover:text-alquimia-black"
                                }`}
                            >
                                {formatDecimal(preset)} puntos
                            </button>
                        ))}
                    </div>

                    <p className="mt-4 rounded-xl bg-alquimia-soft px-4 py-3 text-sm leading-6 text-alquimia-gray">
                        El monto avanza de Bs 5 en Bs 5 y los puntos de 0,5 en 0,5. También puedes escribir otro valor válido.
                    </p>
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
                                Configura cuántos puntos usa el cliente y cuánto recibe como descuento.
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <label className="block">
                            <span className="text-xs font-medium uppercase tracking-wide text-alquimia-gray">
                                Por cada
                            </span>
                            <div className="relative mt-2">
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    min="0.5"
                                    step="0.5"
                                    value={redemptionPoints}
                                    onChange={(event) =>
                                        updateValue(
                                            setRedemptionPoints,
                                            event.target.value,
                                        )
                                    }
                                    aria-label="Puntos utilizados en el canje"
                                    className="h-12 w-full rounded-xl border border-alquimia-border px-4 pr-20 text-base font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                                />
                                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-alquimia-gray">
                                    puntos
                                </span>
                            </div>
                        </label>

                        <label className="block">
                            <span className="text-xs font-medium uppercase tracking-wide text-alquimia-gray">
                                Recibe un descuento de
                            </span>
                            <div className="relative mt-2">
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    min="0.5"
                                    step="0.5"
                                    value={redemptionAmount}
                                    onChange={(event) =>
                                        updateValue(
                                            setRedemptionAmount,
                                            event.target.value,
                                        )
                                    }
                                    aria-label="Descuento del canje en bolivianos"
                                    className="h-12 w-full rounded-xl border border-alquimia-border px-4 pr-12 text-base font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                                />
                                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-alquimia-gray">
                                    Bs
                                </span>
                            </div>
                        </label>
                    </div>

                    <p className="mt-4 rounded-xl bg-alquimia-soft px-4 py-3 text-sm leading-6 text-alquimia-gray">
                        Los dos valores son configurables. Ejemplo: 100 puntos pueden equivaler a Bs 10 de descuento.
                    </p>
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
