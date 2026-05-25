import { ChevronDown, ImageIcon, Upload } from "lucide-react"
import type { SectionCard } from "../../types/page.types"
import type { SectionFormController } from "./sectionForm.types"
import {
    createEmptyMediaValues,
    getFirstImage,
    isVideoMedia,
} from "./sectionFormUtils"

interface SectionMediaFieldProps {
    card: SectionCard
    controller: SectionFormController
    title: string
    description: string
}

export function SectionMediaField({
    card,
    controller,
    title,
    description,
}: SectionMediaFieldProps) {
    const currentImage = getFirstImage(card)
    const mediaDraft =
        controller.mediaDraftsByCardId[card.id] ?? createEmptyMediaValues()
    const mediaPreviewUrl = mediaDraft.previewUrl || currentImage?.url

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
                        onClick={() => controller.onSaveMedia(card)}
                        disabled={controller.isSubmitting}
                        className="inline-flex h-9 items-center justify-center rounded-md bg-alquimia-black px-4 text-[13px] font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Guardar media
                    </button>

                    {currentImage ? (
                        <button
                            type="button"
                            onClick={() => controller.onDeleteMedia(card)}
                            disabled={controller.isSubmitting}
                            className="inline-flex h-9 items-center justify-center rounded-md border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-[13px] font-bold text-alquimia-danger transition hover:bg-alquimia-danger/15 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Eliminar media
                        </button>
                    ) : null}
                </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
                <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-alquimia-border bg-alquimia-cream/25 px-5 py-6 text-center transition hover:bg-alquimia-cream/50">
                    <input
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={(event) => {
                            const file = event.target.files?.[0] ?? null

                            controller.onUpdateMediaDraft(card.id, "file", file)

                            if (file) {
                                controller.onUpdateMediaDraft(
                                    card.id,
                                    "previewUrl",
                                    URL.createObjectURL(file),
                                )
                            }
                        }}
                    />

                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-alquimia-black text-alquimia-white">
                        <Upload className="h-5 w-5" />
                    </div>

                    <p className="mt-3 text-sm font-bold text-alquimia-black">
                        Arrastra tus archivos o Examinar
                    </p>
                </label>

                <div className="space-y-4">
                    <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-cream/25">
                        {mediaPreviewUrl ? (
                            isVideoMedia(currentImage, mediaPreviewUrl) ? (
                                <video
                                    src={mediaPreviewUrl}
                                    controls
                                    className="h-44 w-full object-cover"
                                />
                            ) : (
                                <img
                                    src={mediaPreviewUrl}
                                    alt={mediaDraft.altText || "Preview"}
                                    className="h-44 w-full object-cover"
                                />
                            )
                        ) : (
                            <div className="flex h-44 flex-col items-center justify-center text-alquimia-black">
                                <ImageIcon className="h-8 w-8" />

                                <p className="mt-2 text-sm font-bold">
                                    Sin imagen seleccionada
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Alt text
                            </span>

                            <input
                                value={mediaDraft.altText}
                                onChange={(event) =>
                                    controller.onUpdateMediaDraft(
                                        card.id,
                                        "altText",
                                        event.target.value,
                                    )
                                }
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                placeholder="Texto alternativo"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Caption
                            </span>

                            <input
                                value={mediaDraft.caption}
                                onChange={(event) =>
                                    controller.onUpdateMediaDraft(
                                        card.id,
                                        "caption",
                                        event.target.value,
                                    )
                                }
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                placeholder="Descripción corta"
                            />
                        </label>

                        <label className="block md:col-span-2">
                            <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                Rol de media
                            </span>

                            <span className="relative block">
                                <select
                                    value={mediaDraft.imageRoleId}
                                    onChange={(event) =>
                                        controller.onUpdateMediaDraft(
                                            card.id,
                                            "imageRoleId",
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 w-full appearance-none rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-3 pr-10 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:bg-alquimia-white"
                                >
                                    {controller.roleMediaTypes.length === 0 ? (
                                        <option value="">Sin roles configurados</option>
                                    ) : null}

                                    {controller.roleMediaTypes.map((role) => (
                                        <option key={role.id} value={role.id}>
                                            {role.code}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />
                            </span>
                        </label>
                    </div>
                </div>
            </div>
        </section>
    )
}