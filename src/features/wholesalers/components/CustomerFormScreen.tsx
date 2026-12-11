import { ArrowLeft } from "lucide-react"

import type {
    Dispatch,
    SetStateAction,
} from "react"

import type {
    CustomerScreen,
} from "../hooks/useWholesalersManagement"

import type {
    WholesaleCustomerForm,
    WholesaleCustomerStatus,
} from "../types/wholesaler.types"

import {
    Field,
    inputClass,
} from "./WholesaleUi"

export function CustomerFormScreen({
    mode,
    form,
    onChange,
    onBack,
    onSave,
}: {
    mode: CustomerScreen
    form: WholesaleCustomerForm
    onChange: Dispatch<
        SetStateAction<WholesaleCustomerForm>
    >
    onBack: () => void
    onSave: () => void
}) {
    const set = <K extends keyof WholesaleCustomerForm>(
        key: K,
        value: WholesaleCustomerForm[K],
    ) =>
        onChange((current) => ({
            ...current,
            [key]: value,
        }))

    return (
        <section className="space-y-5">
            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="grid h-10 w-10 place-items-center rounded-full border border-alquimia-border bg-white"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div>
                        <h1 className="text-2xl font-semibold text-alquimia-black">
                            {mode === "create"
                                ? "Agregar mayorista"
                                : "Editar mayorista"}
                        </h1>

                        <p className="mt-1 text-sm text-alquimia-muted">
                            Registra los datos del cliente y su negocio.
                        </p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="rounded-xl border border-alquimia-border bg-white px-5 py-2.5 text-sm font-semibold"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onSave}
                        className="rounded-xl bg-alquimia-black px-5 py-2.5 text-sm font-semibold text-white"
                    >
                        Guardar
                    </button>
                </div>
            </div>

            <div className="space-y-5 rounded-2xl border border-alquimia-border bg-white p-6 shadow-sm">
                <h2 className="font-semibold">
                    Datos personales y acceso
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                    <Field
                        label="Nombre"
                        required
                    >
                        <input
                            className={inputClass}
                            value={form.firstName}
                            onChange={(e) =>
                                set(
                                    "firstName",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Apellido">
                        <input
                            className={inputClass}
                            value={form.lastName}
                            onChange={(e) =>
                                set(
                                    "lastName",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field
                        label="Correo"
                        required
                    >
                        <input
                            type="email"
                            className={inputClass}
                            value={form.email}
                            onChange={(e) =>
                                set(
                                    "email",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Teléfono">
                        <input
                            className={inputClass}
                            value={form.phone}
                            onChange={(e) =>
                                set(
                                    "phone",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Usuario">
                        <input
                            className={inputClass}
                            value={form.username}
                            onChange={(e) =>
                                set(
                                    "username",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field
                        label={
                            mode === "create"
                                ? "Contraseña"
                                : "Nueva contraseña (opcional)"
                        }
                        required={mode === "create"}
                    >
                        <input
                            type="password"
                            autoComplete="new-password"
                            className={inputClass}
                            value={form.password}
                            onChange={(e) =>
                                set(
                                    "password",
                                    e.target.value,
                                )
                            }
                            placeholder={
                                mode === "edit"
                                    ? "Déjala vacía para conservar la contraseña actual"
                                    : undefined
                            }
                        />

                        {mode === "edit" ? (
                            <p className="text-xs font-normal text-alquimia-muted">
                                Solo se actualizará si escribes una nueva contraseña de al menos 8 caracteres.
                            </p>
                        ) : null}
                    </Field>
                </div>
            </div>

            <div className="space-y-5 rounded-2xl border border-alquimia-border bg-white p-6 shadow-sm">
                <h2 className="font-semibold">
                    Datos del negocio
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                    <Field
                        label="Nombre comercial"
                        required
                    >
                        <input
                            className={inputClass}
                            value={form.businessName}
                            onChange={(e) =>
                                set(
                                    "businessName",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="NIT">
                        <input
                            className={inputClass}
                            value={form.businessNit}
                            onChange={(e) =>
                                set(
                                    "businessNit",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Nombre de contacto">
                        <input
                            className={inputClass}
                            value={form.contactName}
                            onChange={(e) =>
                                set(
                                    "contactName",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Teléfono de contacto">
                        <input
                            className={inputClass}
                            value={form.contactPhone}
                            onChange={(e) =>
                                set(
                                    "contactPhone",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Correo de contacto">
                        <input
                            type="email"
                            className={inputClass}
                            value={form.contactEmail}
                            onChange={(e) =>
                                set(
                                    "contactEmail",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Estado">
                        <select
                            className={inputClass}
                            value={form.status}
                            onChange={(e) => {
                                const status =
                                    e.target
                                        .value as WholesaleCustomerStatus

                                onChange((current) => ({
                                    ...current,
                                    status,
                                    isActive:
                                        status === "ACTIVE",
                                }))
                            }}
                        >
                            <option value="ACTIVE">
                                Activo
                            </option>

                            <option value="INACTIVE">
                                Inactivo
                            </option>

                            <option value="SUSPENDED">
                                Suspendido
                            </option>
                        </select>
                    </Field>
                </div>
            </div>

            <div className="space-y-5 rounded-2xl border border-alquimia-border bg-white p-6 shadow-sm">
                <h2 className="font-semibold">
                    Direcciones
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Dirección de facturación">
                        <input
                            className={inputClass}
                            value={form.billingAddress}
                            onChange={(e) =>
                                set(
                                    "billingAddress",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Dirección de entrega">
                        <input
                            className={inputClass}
                            value={form.shippingAddress}
                            onChange={(e) =>
                                set(
                                    "shippingAddress",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Ciudad">
                        <input
                            className={inputClass}
                            value={form.city}
                            onChange={(e) =>
                                set(
                                    "city",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field label="Departamento">
                        <input
                            className={inputClass}
                            value={form.department}
                            onChange={(e) =>
                                set(
                                    "department",
                                    e.target.value,
                                )
                            }
                        />
                    </Field>
                </div>

                <Field label="Notas">
                    <textarea
                        className={inputClass}
                        rows={4}
                        value={form.notes}
                        onChange={(e) =>
                            set(
                                "notes",
                                e.target.value,
                            )
                        }
                    />
                </Field>
            </div>
        </section>
    )
}
