import type { SectionFormProps } from "./sectionForm.types"

export function TextSectionForm({ cards, controller }: SectionFormProps) {
    const mainCard = cards[0]

    if (!mainCard) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-10 text-center">
                <p className="text-sm font-bold text-alquimia-black">
                    Esta sección de texto todavía no tiene contenido.
                </p>

                <button
                    type="button"
                    onClick={controller.onCreateCard}
                    disabled={controller.isSubmitting}
                    className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Crear contenido
                </button>
            </div>
        )
    }

    const values = controller.getCurrentCardValues(mainCard)
    const languageLabel =
        controller.language === "es" ? "Contenido (Español)" : "Contenido (Inglés)"

    return (
        <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5">
            <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <h3 className="text-base font-bold text-alquimia-black">
                        Texto de la sección
                    </h3>

                    <p className="mt-1 text-sm font-semibold text-alquimia-black">
                        Edita los textos principales para esta sección.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => controller.onSaveCardText(mainCard)}
                    disabled={controller.isSubmitting}
                    className="inline-flex h-9 items-center justify-center rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Guardar texto
                </button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Título
                    </span>

                    <input
                        value={values.title}
                        onChange={(event) =>
                            controller.onUpdateCardField(
                                mainCard.id,
                                "title",
                                event.target.value,
                            )
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                        placeholder={languageLabel}
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Subtítulo
                    </span>

                    <input
                        value={values.subtitle}
                        onChange={(event) =>
                            controller.onUpdateCardField(
                                mainCard.id,
                                "subtitle",
                                event.target.value,
                            )
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                        placeholder={languageLabel}
                    />
                </label>

                <label className="block lg:col-span-2">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Contenido
                    </span>

                    <textarea
                        value={values.content}
                        onChange={(event) =>
                            controller.onUpdateCardField(
                                mainCard.id,
                                "content",
                                event.target.value,
                            )
                        }
                        rows={6}
                        className="w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                        placeholder={languageLabel}
                    />
                </label>
            </div>
        </section>
    )
}