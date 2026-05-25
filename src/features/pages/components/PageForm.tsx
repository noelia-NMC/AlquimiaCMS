import { ChevronDown } from "lucide-react"
import {
    createPagePathFromName,
    createPageTitleFromName,
} from "../services/pagesService"
import type {
    PageFormValues,
    PageStatus,
    PageStatusOption,
} from "../types/page.types"

interface PageFormProps {
    values: PageFormValues
    submitLabel: string
    statusOptions: PageStatusOption[]
    isSubmitting?: boolean
    onChange: (values: PageFormValues) => void
    onSubmit: () => void
    onCancel: () => void
}

export function PageForm({
    values,
    submitLabel,
    statusOptions,
    isSubmitting = false,
    onChange,
    onSubmit,
    onCancel,
}: PageFormProps) {
    function updateValue(field: keyof PageFormValues, value: string) {
        if (field === "name") {
            const previousGeneratedPath = createPagePathFromName(values.name)
            const previousGeneratedTitle = createPageTitleFromName(values.name)

            const shouldUpdatePath =
                !values.path || values.path === previousGeneratedPath

            const shouldUpdateTitle =
                !values.title || values.title === previousGeneratedTitle

            onChange({
                ...values,
                name: value,
                path: shouldUpdatePath ? createPagePathFromName(value) : values.path,
                title: shouldUpdateTitle ? createPageTitleFromName(value) : values.title,
            })

            return
        }

        onChange({
            ...values,
            [field]: value,
        })
    }

    function updateStatus(value: string) {
        const nextStatus: PageStatus = value === "inactive" ? "inactive" : "active"

        onChange({
            ...values,
            status: nextStatus,
        })
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault()
                onSubmit()
            }}
            className="space-y-8"
        >
            <section className="grid gap-5 lg:grid-cols-2">
                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Name<span className="text-alquimia-danger">*</span>
                    </span>

                    <input
                        value={values.name}
                        onChange={(event) => updateValue("name", event.target.value)}
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Nombre de la página"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Path<span className="text-alquimia-danger">*</span>
                    </span>

                    <input
                        value={values.path}
                        onChange={(event) => updateValue("path", event.target.value)}
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="/inicio"
                    />

                    <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                        Se genera automáticamente desde el nombre, pero puedes ajustarlo.
                    </p>
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Title<span className="text-alquimia-danger">*</span>
                    </span>

                    <input
                        value={values.title}
                        onChange={(event) => updateValue("title", event.target.value)}
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Inicio | Alquimia"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Description<span className="text-alquimia-danger">*</span>
                    </span>

                    <input
                        value={values.description}
                        onChange={(event) =>
                            updateValue("description", event.target.value)
                        }
                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Descripción"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Estado<span className="text-alquimia-danger">*</span>
                    </span>

                    <span className="relative block">
                        <select
                            value={values.status}
                            onChange={(event) => updateStatus(event.target.value)}
                            className="h-12 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        >
                            {statusOptions.map((statusOption) => (
                                <option
                                    key={statusOption.id}
                                    value={statusOption.value}
                                >
                                    {statusOption.label}
                                </option>
                            ))}
                        </select>

                        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                    </span>
                </label>
            </section>

            <div className="flex flex-wrap items-center gap-3">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? "Guardando..." : submitLabel}
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Cancelar
                </button>
            </div>
        </form>
    )
}