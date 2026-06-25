import type { ContactPayload } from "../../types/contact.types"

interface ContactFormProps {
    contact: ContactPayload
    query: string
    isSaving: boolean
    error: string
    onEmailChange: (value: string) => void
    onLinkedFieldChange: (
        field: keyof Omit<ContactPayload, "email">,
        key: "value" | "link",
        value: string,
    ) => void
    onSave: () => void
}

const contactRows: Array<{
    field: keyof Omit<ContactPayload, "email">
    label: string
}> = [
    {
        field: "whatsapp",
        label: "WhatsApp*",
    },
    {
        field: "address",
        label: "Dirección*",
    },
    {
        field: "instagram",
        label: "Instagram*",
    },
    {
        field: "tiktok",
        label: "TikTok*",
    },
    {
        field: "facebook",
        label: "Facebook*",
    },
]

function shouldShowField(query: string, label: string) {
    const cleanQuery = query.trim().toLowerCase()

    if (!cleanQuery) {
        return true
    }

    return label.toLowerCase().includes(cleanQuery)
}

export function ContactForm({
    contact,
    query,
    isSaving,
    error,
    onEmailChange,
    onLinkedFieldChange,
    onSave,
}: ContactFormProps) {
    const showEmail = shouldShowField(query, "Correo")

    return (
        <section className="border border-alquimia-border bg-alquimia-white px-5 py-5 font-alquimia-sans">
            <div className="space-y-4">
                {error && (
                    <div className="rounded-md border border-alquimia-danger/20 bg-alquimia-danger/5 px-3 py-2 text-[13px] font-medium text-alquimia-danger">
                        {error}
                    </div>
                )}

                {showEmail && (
                    <label className="block">
                        <span className="text-[13px] font-medium text-alquimia-black">
                            Correo*
                        </span>

                        <input
                            type="email"
                            value={contact.email}
                            onChange={(event) => onEmailChange(event.target.value)}
                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                        />
                    </label>
                )}

                {contactRows
                    .filter((row) => shouldShowField(query, row.label))
                    .map((row) => (
                        <div
                            key={row.field}
                            className="grid gap-4 md:grid-cols-2"
                        >
                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    {row.label}
                                </span>

                                <input
                                    type="text"
                                    value={contact[row.field].value}
                                    onChange={(event) =>
                                        onLinkedFieldChange(row.field, "value", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <span className="text-[13px] font-medium text-alquimia-black">
                                    Link
                                </span>

                                <input
                                    type="text"
                                    value={contact[row.field].link}
                                    onChange={(event) =>
                                        onLinkedFieldChange(row.field, "link", event.target.value)
                                    }
                                    className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </label>
                        </div>
                    ))}

                <div className="flex justify-end border-t border-alquimia-border pt-4">
                    <button
                        type="button"
                        onClick={onSave}
                        disabled={isSaving}
                        className="inline-flex h-9 items-center justify-center rounded-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSaving ? "Guardando..." : "Guardar cambios"}
                    </button>
                </div>
            </div>
        </section>
    )
}