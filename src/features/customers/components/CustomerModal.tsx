import { X } from "lucide-react"
import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import type {
    AppCustomer,
    CustomerFormValues,
    CustomerSegment,
    CustomerStatus,
} from "../types/customer.types"

interface CustomerModalProps {
    isOpen: boolean
    customer: AppCustomer | null
    onClose: () => void
    onSubmit: (values: CustomerFormValues) => void
}

const initialValues: CustomerFormValues = {
    fullName: "",
    email: "",
    phone: "",
    segment: "regular",
    status: "active",
}

export function CustomerModal({
    isOpen,
    customer,
    onClose,
    onSubmit,
}: CustomerModalProps) {
    const [values, setValues] = useState<CustomerFormValues>(initialValues)

    useEffect(() => {
        if (!isOpen) return

        if (customer) {
            setValues({
                fullName: customer.fullName,
                email: customer.email,
                phone: customer.phone,
                segment: customer.segment,
                status: customer.status,
            })
            return
        }

        setValues(initialValues)
    }, [customer, isOpen])

    if (!isOpen) return null

    function handleChange(field: keyof CustomerFormValues, value: string) {
        setValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (!values.fullName.trim() || !values.email.trim() || !values.phone.trim()) {
            return
        }

        onSubmit(values)
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/40 px-4">
            <section className="w-full max-w-2xl overflow-hidden rounded-2xl bg-alquimia-white shadow-xl">
                <header className="flex items-start justify-between gap-4 border-b border-alquimia-border p-6">
                    <div>
                        <p className="mb-2 text-xs uppercase tracking-[0.35em] text-alquimia-black">
                            Clientes
                        </p>

                        <h2 className="text-2xl font-semibold text-alquimia-black">
                            {customer ? "Editar cliente" : "Crear cliente"}
                        </h2>

                        <p className="mt-2 text-sm text-alquimia-gray">
                            Gestiona la información del cliente registrado en la app.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-2 text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-5 p-6">
                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-alquimia-black">
                                Nombre completo*
                            </span>
                            <input
                                value={values.fullName}
                                onChange={(event) =>
                                    handleChange("fullName", event.target.value)
                                }
                                placeholder="María Fernanda"
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-alquimia-black">
                                Email*
                            </span>
                            <input
                                value={values.email}
                                onChange={(event) =>
                                    handleChange("email", event.target.value)
                                }
                                placeholder="cliente@email.com"
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-alquimia-black">
                                Teléfono*
                            </span>
                            <input
                                value={values.phone}
                                onChange={(event) =>
                                    handleChange("phone", event.target.value)
                                }
                                placeholder="+591 70707070"
                                className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none placeholder:text-alquimia-gray"
                            />
                        </label>

                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="block">
                                <span className="mb-2 block text-sm font-medium text-alquimia-black">
                                    Segmento*
                                </span>
                                <select
                                    value={values.segment}
                                    onChange={(event) =>
                                        handleChange(
                                            "segment",
                                            event.target.value as CustomerSegment,
                                        )
                                    }
                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none"
                                >
                                    <option value="regular">Regular</option>
                                    <option value="frequent">Frecuente</option>
                                    <option value="vip">VIP</option>
                                </select>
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
                                            event.target.value as CustomerStatus,
                                        )
                                    }
                                    className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none"
                                >
                                    <option value="active">Activo</option>
                                    <option value="inactive">Inactivo</option>
                                    <option value="blocked">Bloqueado</option>
                                </select>
                            </label>
                        </div>
                    </div>

                    <footer className="flex justify-end gap-3 border-t border-alquimia-border p-6">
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
                            {customer ? "Guardar cambios" : "Crear cliente"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    )
}