import { Edit3, Plus, Trash2, X } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import {
    deletePageMedia,
    updatePageMediaContent,
    uploadPageMedia,
    uploadPageReplacementMedia,
} from "../services/pageSectionContentService"
import type {
    BuilderImage,
    CommonTypeOption,
} from "../types/page.types"
import type { MediaContentFormValues } from "../types/pageContent.types"
import { DeleteConfirmationModal } from "./DeleteConfirmationModal"
import { PageContentMediaForm } from "./PageContentMediaForm"
import { PageMediaPreview } from "./PageMediaPreview"

interface PageSectionMediaPanelProps {
    sectionId: string
    media: BuilderImage[]
    roleMediaTypes: CommonTypeOption[]
    onRefresh: () => Promise<void>
    onSuccess: (message: string) => void
    onError: (message: string) => void
}

function createEmptyMediaFormValues(): MediaContentFormValues {
    return {
        url: "",
        altText: "",
        caption: "",
        imageRoleId: "",
        displayOrder: 1,
        file: null,
        previewUrl: "",
    }
}

function createMediaFormValues(media: BuilderImage): MediaContentFormValues {
    return {
        url: media.url,
        altText: media.altText,
        caption: media.caption,
        imageRoleId: media.imageRoleId,
        displayOrder: media.displayOrder || 1,
        file: null,
        previewUrl: "",
    }
}

function sortMedia(mediaItems: BuilderImage[]) {
    return [...mediaItems].sort((firstMedia, secondMedia) => {
        if (firstMedia.displayOrder !== secondMedia.displayOrder) {
            return firstMedia.displayOrder - secondMedia.displayOrder
        }

        return firstMedia.url.localeCompare(secondMedia.url)
    })
}

export function PageSectionMediaPanel({
    sectionId,
    media,
    roleMediaTypes,
    onRefresh,
    onSuccess,
    onError,
}: PageSectionMediaPanelProps) {
    const [mediaForms, setMediaForms] = useState<
        Record<string, MediaContentFormValues>
    >({})
    const [newMediaValues, setNewMediaValues] =
        useState<MediaContentFormValues>(createEmptyMediaFormValues())

    const [editingMediaId, setEditingMediaId] = useState<string | null>(null)
    const [mediaToDelete, setMediaToDelete] = useState<BuilderImage | null>(null)
    const [isAddingMedia, setIsAddingMedia] = useState(false)
    const [savingId, setSavingId] = useState("")

    const sortedMedia = useMemo(() => sortMedia(media), [media])

    useEffect(() => {
        const nextForms = media.reduce<Record<string, MediaContentFormValues>>(
            (accumulator, mediaItem) => {
                accumulator[mediaItem.id] = createMediaFormValues(mediaItem)
                return accumulator
            },
            {},
        )

        setMediaForms(nextForms)
    }, [media])

    function updateMediaForm(
        mediaId: string,
        field: keyof MediaContentFormValues,
        value: string | number | File | null,
    ) {
        setMediaForms((currentForms) => ({
            ...currentForms,
            [mediaId]: {
                ...currentForms[mediaId],
                [field]: value,
            },
        }))
    }

    function updateNewMediaForm(
        field: keyof MediaContentFormValues,
        value: string | number | File | null,
    ) {
        setNewMediaValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))
    }

    function handleExistingMediaFileChange(mediaId: string, file: File | null) {
        setMediaForms((currentForms) => {
            const currentForm = currentForms[mediaId]

            if (!currentForm) {
                return currentForms
            }

            if (currentForm.previewUrl) {
                URL.revokeObjectURL(currentForm.previewUrl)
            }

            return {
                ...currentForms,
                [mediaId]: {
                    ...currentForm,
                    file,
                    previewUrl: file ? URL.createObjectURL(file) : "",
                },
            }
        })
    }

    function handleNewMediaFileChange(file: File | null) {
        setNewMediaValues((currentValues) => {
            if (currentValues.previewUrl) {
                URL.revokeObjectURL(currentValues.previewUrl)
            }

            return {
                ...currentValues,
                file,
                previewUrl: file ? URL.createObjectURL(file) : "",
            }
        })
    }

    async function handleCreateMedia() {
        if (!newMediaValues.file) {
            onError("Selecciona una imagen o video para subir.")
            return
        }

        try {
            setSavingId("new-media")

            await uploadPageMedia({
                sectionId,
                file: newMediaValues.file,
                altText: newMediaValues.altText,
                caption: newMediaValues.caption,
                imageRoleId: newMediaValues.imageRoleId || undefined,
                displayOrder: newMediaValues.displayOrder,
            })

            if (newMediaValues.previewUrl) {
                URL.revokeObjectURL(newMediaValues.previewUrl)
            }

            setIsAddingMedia(false)
            setNewMediaValues(createEmptyMediaFormValues())
            onSuccess("Media agregada correctamente.")
            await onRefresh()
        } catch {
            onError("No se pudo subir la media.")
        } finally {
            setSavingId("")
        }
    }

    async function handleSaveMedia(mediaId: string) {
        const values = mediaForms[mediaId]

        if (!values) {
            return
        }

        try {
            setSavingId(mediaId)

            if (values.file) {
                await uploadPageReplacementMedia({
                    sectionId,
                    file: values.file,
                    altText: values.altText,
                    caption: values.caption,
                    imageRoleId: values.imageRoleId || undefined,
                    displayOrder: values.displayOrder,
                })

                await deletePageMedia(mediaId)

                onSuccess("Media reemplazada correctamente.")
            } else {
                await updatePageMediaContent(mediaId, {
                    url: values.url,
                    altText: values.altText,
                    caption: values.caption,
                    imageRoleId: values.imageRoleId || undefined,
                    displayOrder: values.displayOrder,
                })

                onSuccess("Media actualizada correctamente.")
            }

            setEditingMediaId(null)
            await onRefresh()
        } catch {
            onError("No se pudo guardar la media.")
        } finally {
            setSavingId("")
        }
    }

    async function handleConfirmDeleteMedia() {
        if (!mediaToDelete) {
            return
        }

        try {
            setSavingId(mediaToDelete.id)

            await deletePageMedia(mediaToDelete.id)

            setMediaToDelete(null)
            setEditingMediaId(null)
            onSuccess("Media eliminada correctamente.")
            await onRefresh()
        } catch {
            onError("No se pudo eliminar la media.")
        } finally {
            setSavingId("")
        }
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-alquimia-border px-6 py-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-alquimia-muted">
                        Media propia de section
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                        Imágenes o videos de la sección
                    </h2>

                    <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                        Esta media pertenece directamente a la section y se guarda
                        usando sectionId.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setIsAddingMedia((currentValue) => !currentValue)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    {isAddingMedia ? (
                        <>
                            <X className="h-4 w-4" />
                            Cerrar
                        </>
                    ) : (
                        <>
                            <Plus className="h-4 w-4" />
                            Agregar media
                        </>
                    )}
                </button>
            </div>

            <div className="space-y-4 bg-alquimia-cream/20 p-4 sm:p-6">
                {isAddingMedia ? (
                    <article className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                        <h3 className="text-base font-bold text-alquimia-black">
                            Nueva media de sección
                        </h3>

                        <PageContentMediaForm
                            values={newMediaValues}
                            roleMediaTypes={roleMediaTypes}
                            submitLabel="Subir media"
                            isSaving={savingId === "new-media"}
                            requiresFile
                            onChange={updateNewMediaForm}
                            onFileChange={handleNewMediaFileChange}
                            onSubmit={handleCreateMedia}
                        />
                    </article>
                ) : null}

                {sortedMedia.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white px-5 py-8 text-center">
                        <p className="text-sm font-bold text-alquimia-black">
                            Esta sección no tiene media propia.
                        </p>
                    </div>
                ) : null}

                {sortedMedia.map((mediaItem) => {
                    const values = mediaForms[mediaItem.id]
                    const isEditing = editingMediaId === mediaItem.id

                    if (!values) {
                        return null
                    }

                    return (
                        <article
                            key={mediaItem.id}
                            className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm"
                        >
                            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                                <div className="flex min-w-0 flex-col gap-4 md:flex-row md:items-center">
                                    <PageMediaPreview
                                        media={mediaItem}
                                        previewUrl={values.previewUrl}
                                        previewMimeType={values.file?.type}
                                    />

                                    <div className="min-w-0">
                                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-alquimia-muted">
                                            Media de sección
                                        </p>

                                        <h3 className="mt-1 text-base font-bold text-alquimia-black">
                                            {values.altText ||
                                                values.caption ||
                                                "Media sin alt text"}
                                        </h3>

                                        <p className="mt-1 break-all text-sm font-semibold text-alquimia-muted">
                                            {values.file
                                                ? values.file.name
                                                : values.url || "Sin URL"}
                                        </p>

                                        <div className="mt-3 flex flex-wrap gap-2">
                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                {mediaItem.mediaType || "MEDIA"}
                                            </span>

                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                Orden {values.displayOrder}
                                            </span>

                                            {values.file ? (
                                                <span className="rounded-full bg-alquimia-success/10 px-3 py-1 text-xs font-bold text-alquimia-success">
                                                    Archivo nuevo seleccionado
                                                </span>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-3 xl:justify-end">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setEditingMediaId(
                                                isEditing ? null : mediaItem.id,
                                            )
                                        }
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                    >
                                        {isEditing ? (
                                            <>
                                                <X className="h-4 w-4" />
                                                Cerrar
                                            </>
                                        ) : (
                                            <>
                                                <Edit3 className="h-4 w-4" />
                                                Editar
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setMediaToDelete(mediaItem)}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-sm font-bold text-alquimia-danger transition hover:brightness-95"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        Eliminar
                                    </button>
                                </div>
                            </div>

                            {isEditing ? (
                                <PageContentMediaForm
                                    values={values}
                                    roleMediaTypes={roleMediaTypes}
                                    submitLabel={
                                        values.file
                                            ? "Reemplazar media"
                                            : "Guardar media"
                                    }
                                    isSaving={savingId === mediaItem.id}
                                    onChange={(field, value) =>
                                        updateMediaForm(mediaItem.id, field, value)
                                    }
                                    onFileChange={(file) =>
                                        handleExistingMediaFileChange(
                                            mediaItem.id,
                                            file,
                                        )
                                    }
                                    onSubmit={() => handleSaveMedia(mediaItem.id)}
                                />
                            ) : null}
                        </article>
                    )
                })}
            </div>

            <DeleteConfirmationModal
                isOpen={Boolean(mediaToDelete)}
                title="Eliminar media"
                description="Esta acción eliminará la imagen o video seleccionado de la sección."
                confirmLabel="Eliminar media"
                cancelLabel="Cancelar"
                onConfirm={handleConfirmDeleteMedia}
                onCancel={() => setMediaToDelete(null)}
            />
        </section>
    )
}