import { Save } from "lucide-react"
import type { SectionFormProps } from "./sectionForm.types"
import { SectionLinkField } from "./SectionLinkField"
import { SectionMediaField } from "./SectionMediaField"

export function DefaultSectionForm({
    cards,
    controller,
}: SectionFormProps) {
    const mainCard = cards[0]

    if (!mainCard) {
        return (
            <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-10 text-center">
                <p className="text-sm font-bold text-alquimia-black">
                    Esta sección todavía no tiene contenido.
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

    return (
        <div className="space-y-5">
            <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5">
                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <h3 className="text-sm font-bold text-alquimia-black">
                        1. Contenido
                    </h3>

                    <button
                        type="button"
                        onClick={() => controller.onSaveCardText(mainCard)}
                        disabled={controller.isSubmitting}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Save size={14} />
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
                            rows={5}
                            className="w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                        />
                    </label>
                </div>
            </section>

            {controller.language === "es" ? (
                <>
                    <SectionMediaField
                        card={mainCard}
                        controller={controller}
                        title="2. Imagen / video"
                        description="Media principal de esta sección."
                    />

                    <SectionLinkField
                        card={mainCard}
                        controller={controller}
                        title="3. URL / CTA"
                        description="Link principal de esta sección."
                    />
                </>
            ) : null}
        </div>
    )
}