import { ChevronDown, LinkIcon } from "lucide-react"
import type { SectionCard } from "../../types/page.types"
import type { SectionFormController } from "./sectionForm.types"
import { createEmptyLinkValues, getFirstLink } from "./sectionFormUtils"

interface SectionLinkFieldProps {
    card: SectionCard
    controller: SectionFormController
    title: string
    description: string
    labelTitle?: string
    urlTitle?: string
}

export function SectionLinkField({
    card,
    controller,
    title,
    description,
    labelTitle = "Texto del botón",
    urlTitle = "URL",
}: SectionLinkFieldProps) {
    const currentLink = getFirstLink(card)
    const linkDraft =
        controller.linkDraftsByCardId[card.id] ?? createEmptyLinkValues()

    return (
        <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5">
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <h3 className="text-sm font-bold text-alquimia-black">
                        {title}
                    </h3>

                    <p className="mt-1 text-sm font-semibold text-alquimia-black">
                        {description}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => controller.onSaveLink(card)}
                        disabled={controller.isSubmitting}
                        className="inline-flex h-9 items-center justify-center rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Guardar URL
                    </button>

                    {currentLink ? (
                        <button
                            type="button"
                            onClick={() => controller.onDeleteLink(card)}
                            disabled={controller.isSubmitting}
                            className="inline-flex h-9 items-center justify-center rounded-md border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-[13px] font-bold text-alquimia-danger transition hover:bg-alquimia-danger/15 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Eliminar URL
                        </button>
                    ) : null}
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        {labelTitle}
                    </span>

                    <input
                        value={linkDraft.label}
                        onChange={(event) =>
                            controller.onUpdateLinkDraft(
                                card.id,
                                "label",
                                event.target.value,
                            )
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                        placeholder="Ver más"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        {urlTitle}
                    </span>

                    <div className="relative">
                        <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                        <input
                            value={linkDraft.url}
                            onChange={(event) =>
                                controller.onUpdateLinkDraft(
                                    card.id,
                                    "url",
                                    event.target.value,
                                )
                            }
                            className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                            placeholder="https://..."
                        />
                    </div>
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Tipo de link
                    </span>

                    <span className="relative block">
                        <select
                            value={linkDraft.linkTypeId}
                            onChange={(event) =>
                                controller.onUpdateLinkDraft(
                                    card.id,
                                    "linkTypeId",
                                    event.target.value,
                                )
                            }
                            className="h-11 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                        >
                            <option value="">Sin tipo</option>

                            {controller.linkTypes.map((type) => (
                                <option key={type.id} value={type.id}>
                                    {type.code}
                                </option>
                            ))}
                        </select>

                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                    </span>
                </label>

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Target
                    </span>

                    <span className="relative block">
                        <select
                            value={linkDraft.linkTargetId}
                            onChange={(event) =>
                                controller.onUpdateLinkDraft(
                                    card.id,
                                    "linkTargetId",
                                    event.target.value,
                                )
                            }
                            className="h-11 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                        >
                            <option value="">Sin target</option>

                            {controller.linkTargetTypes.map((target) => (
                                <option key={target.id} value={target.id}>
                                    {target.code}
                                </option>
                            ))}
                        </select>

                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                    </span>
                </label>
            </div>
        </section>
    )
}