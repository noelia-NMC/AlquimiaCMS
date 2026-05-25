import { ChevronDown, Plus, Save, Trash2 } from "lucide-react"
import type { SectionFormProps } from "./sectionForm.types"
import { SectionLinkField } from "./SectionLinkField"
import { SectionMediaField } from "./SectionMediaField"

export function CardsSectionForm({
    cards,
    controller,
}: SectionFormProps) {
    const sortedCards = [...cards].sort(
        (firstCard, secondCard) => firstCard.order - secondCard.order,
    )

    return (
        <div className="space-y-5">
            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={controller.onCreateCard}
                    disabled={controller.isSubmitting}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Plus size={16} />
                    Agregar card
                </button>
            </div>

            {sortedCards.length === 0 ? (
                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-10 text-center">
                    <p className="text-sm font-bold text-alquimia-black">
                        No hay cards registradas.
                    </p>
                </div>
            ) : null}

            {sortedCards.map((card, index) => {
                const values = controller.getCurrentCardValues(card)

                return (
                    <article
                        key={card.id}
                        className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5"
                    >
                        <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <h3 className="text-base font-bold text-alquimia-black">
                                    {index + 1}. Card
                                </h3>

                                <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                    Orden actual: {card.order}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                {controller.language === "es" ? (
                                    <label className="relative">
                                        <select
                                            value={card.isVisible ? "visible" : "hidden"}
                                            onChange={(event) =>
                                                controller.onUpdateCardVisibility(
                                                    card.id,
                                                    event.target.value === "visible",
                                                )
                                            }
                                            className="h-9 appearance-none rounded-md border border-alquimia-border bg-alquimia-white px-3 pr-8 text-[13px] font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                                        >
                                            <option value="visible">Visible</option>
                                            <option value="hidden">Oculto</option>
                                        </select>

                                        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                                    </label>
                                ) : null}

                                <button
                                    type="button"
                                    onClick={() => controller.onSaveCardText(card)}
                                    disabled={controller.isSubmitting}
                                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Save size={14} />
                                    Guardar texto
                                </button>

                                <button
                                    type="button"
                                    onClick={() => controller.onAskDeleteCard(card)}
                                    disabled={controller.isSubmitting}
                                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-[13px] font-bold text-alquimia-danger transition hover:bg-alquimia-danger/15 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Trash2 size={14} />
                                    Quitar
                                </button>
                            </div>
                        </div>

                        <div className="space-y-5">
                            <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5">
                                <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-alquimia-muted">
                                    1. Texto
                                </p>

                                <div className="grid gap-4 lg:grid-cols-2">
                                    <label className="block">
                                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                            Título
                                        </span>

                                        <input
                                            value={values.title}
                                            onChange={(event) =>
                                                controller.onUpdateCardField(
                                                    card.id,
                                                    "title",
                                                    event.target.value,
                                                )
                                            }
                                            className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                            placeholder="Título"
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
                                                    card.id,
                                                    "subtitle",
                                                    event.target.value,
                                                )
                                            }
                                            className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                            placeholder="Subtítulo"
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
                                                    card.id,
                                                    "content",
                                                    event.target.value,
                                                )
                                            }
                                            rows={4}
                                            className="w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 py-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                            placeholder="Contenido"
                                        />
                                    </label>
                                </div>
                            </section>

                            {controller.language === "es" ? (
                                <>
                                    <SectionMediaField
                                        card={card}
                                        controller={controller}
                                        title="2. Imagen / video"
                                        description="Media principal de esta card."
                                    />

                                    <SectionLinkField
                                        card={card}
                                        controller={controller}
                                        title="3. URL / CTA"
                                        description="Link o llamada a la acción de esta card."
                                    />
                                </>
                            ) : null}
                        </div>
                    </article>
                )
            })}
        </div>
    )
}