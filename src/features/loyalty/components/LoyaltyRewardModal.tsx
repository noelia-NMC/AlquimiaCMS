import { X } from "lucide-react"
import { useEffect, useState } from "react"
import type {
    LoyaltyReward,
    LoyaltyRewardFormErrors,
    LoyaltyRewardFormValues,
    LoyaltyRewardStatus,
} from "../types/loyalty.types"

interface LoyaltyRewardModalProps {
    isOpen: boolean
    reward: LoyaltyReward | null
    onClose: () => void
    onSubmit: (values: LoyaltyRewardFormValues) => void
}

const initialValues: LoyaltyRewardFormValues = {
    name: "",
    pointsRequired: "",
    description: "",
    status: "active",
}

export function LoyaltyRewardModal({
    isOpen,
    reward,
    onClose,
    onSubmit,
}: LoyaltyRewardModalProps) {
    const [values, setValues] =
        useState<LoyaltyRewardFormValues>(initialValues)

    const [errors, setErrors] =
        useState<LoyaltyRewardFormErrors>({})

    useEffect(() => {
        if (!isOpen) return

        if (reward) {
            setValues({
                name: reward.name,
                description: reward.description,
                pointsRequired: String(reward.pointsRequired),
                status: reward.status,
            })
        } else {
            setValues(initialValues)
        }

        setErrors({})
    }, [isOpen, reward])

    useEffect(() => {
        if (!isOpen) return

        const previousOverflow = document.body.style.overflow

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
            }
        }

        document.body.style.overflow = "hidden"
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [isOpen, onClose])

    if (!isOpen) return null

    function handleChange(
        field: keyof LoyaltyRewardFormValues,
        value: string,
    ) {
        setValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))

        if (field in errors) {
            setErrors((currentErrors) => ({
                ...currentErrors,
                [field]: undefined,
            }))
        }
    }

    function validateForm() {
        const nextErrors: LoyaltyRewardFormErrors = {}
        const points = Number(values.pointsRequired)

        if (!values.name.trim()) {
            nextErrors.name =
                "Ingresa el nombre de la recompensa."
        } else if (values.name.trim().length < 3) {
            nextErrors.name =
                "El nombre debe tener al menos 3 caracteres."
        }

        if (!values.pointsRequired) {
            nextErrors.pointsRequired =
                "Ingresa los puntos requeridos."
        } else if (!Number.isInteger(points) || points < 1) {
            nextErrors.pointsRequired =
                "Los puntos deben ser un número entero mayor a cero."
        }

        if (!values.description.trim()) {
            nextErrors.description =
                "Ingresa una descripción para la recompensa."
        } else if (values.description.trim().length < 10) {
            nextErrors.description =
                "La descripción debe tener al menos 10 caracteres."
        }

        setErrors(nextErrors)

        return Object.keys(nextErrors).length === 0
    }

    function handleSubmit(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault()

        if (!validateForm()) return

        onSubmit({
            ...values,
            name: values.name.trim(),
            description: values.description.trim(),
        })
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/40 px-4 py-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <section className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-alquimia-white shadow-xl">
                <header className="flex items-start justify-between gap-4 border-b border-alquimia-border p-6">
                    <div>
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-alquimia-black">
                            Loyalty
                        </p>

                        <h2 className="text-2xl font-semibold text-alquimia-black">
                            {reward
                                ? "Editar recompensa"
                                : "Crear recompensa"}
                        </h2>

                        <p className="mt-2 text-sm text-alquimia-gray">
                            Agrega un beneficio para que los clientes
                            puedan canjearlo con puntos.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="rounded-xl p-2 text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="space-y-5 overflow-y-auto p-6">
                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-alquimia-black">
                                Nombre*
                            </span>

                            <input
                                value={values.name}
                                onChange={(event) =>
                                    handleChange(
                                        "name",
                                        event.target.value,
                                    )
                                }
                                placeholder="Café gratis"
                                className={`h-12 w-full rounded-xl border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray ${
                                    errors.name
                                        ? "border-alquimia-danger"
                                        : "border-alquimia-border"
                                }`}
                            />

                            {errors.name ? (
                                <span className="mt-2 block text-xs text-alquimia-danger">
                                    {errors.name}
                                </span>
                            ) : null}
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-alquimia-black">
                                Puntos requeridos*
                            </span>

                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={values.pointsRequired}
                                onChange={(event) =>
                                    handleChange(
                                        "pointsRequired",
                                        event.target.value,
                                    )
                                }
                                placeholder="500"
                                className={`h-12 w-full rounded-xl border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray ${
                                    errors.pointsRequired
                                        ? "border-alquimia-danger"
                                        : "border-alquimia-border"
                                }`}
                            />

                            {errors.pointsRequired ? (
                                <span className="mt-2 block text-xs text-alquimia-danger">
                                    {errors.pointsRequired}
                                </span>
                            ) : null}
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-alquimia-black">
                                Estado*
                            </span>

                            <select
                                value={values.status}
                                onChange={(event) =>
                                    handleChange(
                                        "status",
                                        event.target
                                            .value as LoyaltyRewardStatus,
                                    )
                                }
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none"
                            >
                                <option value="active">
                                    Activo
                                </option>
                                <option value="draft">
                                    Borrador
                                </option>
                                <option value="expired">
                                    Expirado
                                </option>
                            </select>
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-alquimia-black">
                                Descripción*
                            </span>

                            <textarea
                                value={values.description}
                                onChange={(event) =>
                                    handleChange(
                                        "description",
                                        event.target.value,
                                    )
                                }
                                placeholder="Describe el beneficio disponible para el cliente."
                                rows={4}
                                className={`w-full resize-none rounded-xl border bg-alquimia-white px-4 py-3 text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray ${
                                    errors.description
                                        ? "border-alquimia-danger"
                                        : "border-alquimia-border"
                                }`}
                            />

                            {errors.description ? (
                                <span className="mt-2 block text-xs text-alquimia-danger">
                                    {errors.description}
                                </span>
                            ) : null}
                        </label>
                    </div>

                    <footer className="flex flex-col-reverse gap-3 border-t border-alquimia-border p-6 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-11 rounded-xl border border-alquimia-border px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="h-11 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                        >
                            {reward
                                ? "Guardar cambios"
                                : "Crear recompensa"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    )
}