import {
    FileVideo,
    Image as ImageIcon,
    Pencil,
    Plus,
    Save,
    Trash2,
    Upload,
    X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import type {
    BuilderMedia,
    CommonTypeOption,
    MediaFormValues,
    OwnerPayload,
} from "../types/card.types"
import { getErrorMessage } from "../utils/cardApiHelpers"
import {
    createEmptyMediaFormValues,
    createUpdateMediaPayloadFromForm,
    createUploadMediaPayloadFromForm,
    deleteMedia,
    mapMediaToFormValues,
    updateMedia,
    uploadMedia,
} from "../services/cardMediaService"

interface CardMediaPanelProps {
    media: BuilderMedia[]
    owner: OwnerPayload
    roleMediaTypes: CommonTypeOption[]
    onRefresh: () => Promise<void>
}

function sortMedia(media: BuilderMedia[]) {
    return [...media].sort((firstMedia, secondMedia) => {
        if (firstMedia.displayOrder !== secondMedia.displayOrder) {
            return firstMedia.displayOrder - secondMedia.displayOrder
        }

        return firstMedia.url.localeCompare(secondMedia.url)
    })
}

function mergeMedia(
    incomingMedia: BuilderMedia[],
    currentMedia: BuilderMedia[],
) {
    const mediaMap = new Map<string, BuilderMedia>()

    incomingMedia.forEach((item) => {
        if (item.id) {
            mediaMap.set(item.id, item)
        }
    })

    currentMedia.forEach((item) => {
        if (item.id) {
            mediaMap.set(item.id, item)
        }
    })

    return sortMedia(Array.from(mediaMap.values()))
}

function isVideoUrl(url: string) {
    const normalizedUrl = url.trim().toLowerCase()

    return (
        normalizedUrl.endsWith(".mp4") ||
        normalizedUrl.endsWith(".webm") ||
        normalizedUrl.endsWith(".mov") ||
        normalizedUrl.includes(".mp4?") ||
        normalizedUrl.includes(".webm?") ||
        normalizedUrl.includes(".mov?")
    )
}

function isVideoMedia(media: BuilderMedia) {
    const mediaType = media.mediaType.trim().toUpperCase()

    return mediaType.includes("VIDEO") || isVideoUrl(media.url)
}

function getMediaTitle(media: BuilderMedia) {
    return media.altText || media.caption || "Media sin alt text"
}

function getRoleLabel(roleMediaTypes: CommonTypeOption[], imageRoleId: string) {
    if (!imageRoleId) {
        return "Sin role"
    }

    const foundRole = roleMediaTypes.find((type) => {
        return (
            type.id === imageRoleId ||
            type.code === imageRoleId ||
            type.description === imageRoleId
        )
    })

    return foundRole?.code ?? imageRoleId
}

export function CardMediaPanel({
    media,
    owner,
    roleMediaTypes,
    onRefresh,
}: CardMediaPanelProps) {
    const [localMedia, setLocalMedia] = useState<BuilderMedia[]>(media)
    const [deletedMediaIds, setDeletedMediaIds] = useState<Set<string>>(
        () => new Set(),
    )

    const [values, setValues] = useState<MediaFormValues>(
        createEmptyMediaFormValues(),
    )
    const [editingMediaId, setEditingMediaId] = useState<string | null>(null)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    const isEditing = Boolean(editingMediaId)

    const selectedPreviewUrl = useMemo(() => {
        if (values.file) {
            return URL.createObjectURL(values.file)
        }

        return values.url
    }, [values.file, values.url])

    const isSelectedPreviewVideo = useMemo(() => {
        if (values.file) {
            return values.file.type.startsWith("video/")
        }

        return isVideoUrl(selectedPreviewUrl)
    }, [selectedPreviewUrl, values.file])

    useEffect(() => {
        setLocalMedia((currentMedia) => {
            const filteredIncomingMedia = media.filter(
                (item) => !deletedMediaIds.has(item.id),
            )

            const filteredCurrentMedia = currentMedia.filter(
                (item) => !deletedMediaIds.has(item.id),
            )

            return mergeMedia(filteredIncomingMedia, filteredCurrentMedia)
        })
    }, [deletedMediaIds, media])

    useEffect(() => {
        return () => {
            if (selectedPreviewUrl.startsWith("blob:")) {
                URL.revokeObjectURL(selectedPreviewUrl)
            }
        }
    }, [selectedPreviewUrl])

    function updateValue<K extends keyof MediaFormValues>(
        field: K,
        value: MediaFormValues[K],
    ) {
        setValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))
    }

    function handleOpenCreateForm() {
        setValues({
            ...createEmptyMediaFormValues(),
            displayOrder: localMedia.length + 1,
            imageRoleId: roleMediaTypes[0]?.id ?? "",
        })
        setEditingMediaId(null)
        setErrorMessage("")
        setIsFormOpen(true)
    }

    function handleOpenEditForm(currentMedia: BuilderMedia) {
        const formValues = mapMediaToFormValues(currentMedia)

        setValues({
            ...formValues,
            imageRoleId: formValues.imageRoleId || roleMediaTypes[0]?.id || "",
        })
        setEditingMediaId(currentMedia.id)
        setErrorMessage("")
        setIsFormOpen(true)
    }

    function handleCloseForm() {
        setValues(createEmptyMediaFormValues())
        setEditingMediaId(null)
        setErrorMessage("")
        setIsFormOpen(false)
    }

    async function syncParentSilently() {
        try {
            await onRefresh()
        } catch {
            return
        }
    }

    async function handleSubmit() {
        if (!owner.cardId) {
            setErrorMessage("No se recibió el cardId para guardar el media.")
            return
        }

        if (!isEditing && !values.file) {
            setErrorMessage("Selecciona una imagen o video para subir.")
            return
        }

        if (isEditing && !editingMediaId) {
            setErrorMessage("No se recibió el id del media a editar.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            if (isEditing && editingMediaId) {
                if (values.file) {
                    const uploadPayload = createUploadMediaPayloadFromForm(
                        values,
                        {
                            cardId: owner.cardId,
                        },
                    )

                    if (!uploadPayload) {
                        setErrorMessage("Selecciona una imagen o video válido.")
                        return
                    }

                    const uploadedMedia = await uploadMedia(uploadPayload)

                    setDeletedMediaIds((currentIds) => {
                        const nextIds = new Set(currentIds)
                        nextIds.add(editingMediaId)
                        nextIds.delete(uploadedMedia.id)
                        return nextIds
                    })

                    setLocalMedia((currentMedia) =>
                        mergeMedia(
                            [uploadedMedia],
                            currentMedia.filter(
                                (item) => item.id !== editingMediaId,
                            ),
                        ),
                    )

                    await deleteMedia(editingMediaId)
                } else {
                    const updatedMedia = await updateMedia(
                        editingMediaId,
                        createUpdateMediaPayloadFromForm(values),
                    )

                    setLocalMedia((currentMedia) =>
                        sortMedia(
                            currentMedia.map((item) =>
                                item.id === editingMediaId ? updatedMedia : item,
                            ),
                        ),
                    )
                }
            } else {
                const uploadPayload = createUploadMediaPayloadFromForm(values, {
                    cardId: owner.cardId,
                })

                if (!uploadPayload) {
                    setErrorMessage("Selecciona una imagen o video válido.")
                    return
                }

                const uploadedMedia = await uploadMedia(uploadPayload)

                setDeletedMediaIds((currentIds) => {
                    const nextIds = new Set(currentIds)
                    nextIds.delete(uploadedMedia.id)
                    return nextIds
                })

                setLocalMedia((currentMedia) =>
                    mergeMedia([uploadedMedia], currentMedia),
                )
            }

            handleCloseForm()
            void syncParentSilently()
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo guardar el media."))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleDelete(mediaId: string) {
        const mediaToRestore = localMedia.find((item) => item.id === mediaId)

        try {
            setErrorMessage("")
            setDeletedMediaIds((currentIds) => {
                const nextIds = new Set(currentIds)
                nextIds.add(mediaId)
                return nextIds
            })

            setLocalMedia((currentMedia) =>
                currentMedia.filter((item) => item.id !== mediaId),
            )

            await deleteMedia(mediaId)
            void syncParentSilently()
        } catch (error) {
            if (mediaToRestore) {
                setDeletedMediaIds((currentIds) => {
                    const nextIds = new Set(currentIds)
                    nextIds.delete(mediaId)
                    return nextIds
                })

                setLocalMedia((currentMedia) =>
                    mergeMedia([mediaToRestore], currentMedia),
                )
            }

            setErrorMessage(getErrorMessage(error, "No se pudo eliminar el media."))
        }
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-alquimia-muted">
                        Media
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                        Imágenes o videos de la card
                    </h2>

                    <p className="mt-2 text-sm font-semibold leading-6 text-alquimia-black">
                        Sube imágenes o videos propios de esta card. Se guardan
                        usando el parámetro cardId.
                    </p>
                </div>

                {!isFormOpen ? (
                    <button
                        type="button"
                        onClick={handleOpenCreateForm}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Agregar media
                    </button>
                ) : null}
            </div>

            <div className="space-y-5 bg-alquimia-cream/20 px-5 py-5">
                {errorMessage ? (
                    <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                        {errorMessage}
                    </div>
                ) : null}

                {isFormOpen ? (
                    <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                        <div className="mb-5 flex items-center justify-between gap-4">
                            <h3 className="text-base font-bold text-alquimia-black">
                                {isEditing ? "Editar media" : "Agregar media"}
                            </h3>

                            <button
                                type="button"
                                onClick={handleCloseForm}
                                disabled={isSubmitting}
                                className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <X className="h-4 w-4" />
                                Cancelar
                            </button>
                        </div>

                        <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
                            <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-cream/25 p-4">
                                <div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-alquimia-white">
                                    {selectedPreviewUrl ? (
                                        isSelectedPreviewVideo ? (
                                            <video
                                                src={selectedPreviewUrl}
                                                controls
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <img
                                                src={selectedPreviewUrl}
                                                alt={values.altText || "Preview"}
                                                className="h-full w-full object-cover"
                                            />
                                        )
                                    ) : (
                                        <div className="text-center text-alquimia-muted">
                                            <Upload className="mx-auto h-8 w-8" />
                                            <p className="mt-2 text-xs font-bold">
                                                Selecciona imagen o video
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <label className="mt-4 block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Archivo
                                        {!isEditing ? (
                                            <span className="text-alquimia-danger">*</span>
                                        ) : null}
                                    </span>

                                    <input
                                        type="file"
                                        accept="image/*,video/*"
                                        onChange={(event) =>
                                            updateValue(
                                                "file",
                                                event.target.files?.[0] ?? null,
                                            )
                                        }
                                        className="block w-full text-xs font-bold text-alquimia-black file:mr-4 file:h-10 file:rounded-xl file:border-0 file:bg-alquimia-black file:px-4 file:text-xs file:font-bold file:text-alquimia-white"
                                    />

                                    {isEditing ? (
                                        <p className="mt-2 text-xs font-semibold leading-5 text-alquimia-muted">
                                            Si seleccionas un nuevo archivo, se reemplazará
                                            el media actual.
                                        </p>
                                    ) : null}
                                </label>
                            </div>

                            <div className="grid gap-5 lg:grid-cols-2">
                                <label className="block lg:col-span-2">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        URL actual
                                    </span>

                                    <input
                                        value={values.url}
                                        onChange={(event) =>
                                            updateValue("url", event.target.value)
                                        }
                                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                        placeholder="Se completa después del upload"
                                    />
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Alt text
                                    </span>

                                    <input
                                        value={values.altText}
                                        onChange={(event) =>
                                            updateValue("altText", event.target.value)
                                        }
                                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                        placeholder="Descripción alternativa"
                                    />
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Caption
                                    </span>

                                    <input
                                        value={values.caption}
                                        onChange={(event) =>
                                            updateValue("caption", event.target.value)
                                        }
                                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                        placeholder="Texto descriptivo"
                                    />
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Role media
                                    </span>

                                    <select
                                        value={values.imageRoleId}
                                        onChange={(event) =>
                                            updateValue(
                                                "imageRoleId",
                                                event.target.value,
                                            )
                                        }
                                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                    >
                                        <option value="">Sin role</option>
                                        {roleMediaTypes.map((type) => (
                                            <option key={type.id} value={type.id}>
                                                {type.code}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Orden
                                    </span>

                                    <input
                                        type="number"
                                        min={0}
                                        value={values.displayOrder}
                                        onChange={(event) =>
                                            updateValue(
                                                "displayOrder",
                                                Number(event.target.value),
                                            )
                                        }
                                        className="h-12 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                                    />
                                </label>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save className="mr-2 h-4 w-4" />
                            {isSubmitting ? "Guardando..." : "Guardar media"}
                        </button>
                    </div>
                ) : null}

                {localMedia.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white px-5 py-8 text-center">
                        <ImageIcon className="mx-auto h-8 w-8 text-alquimia-muted" />
                        <p className="mt-3 text-sm font-bold text-alquimia-black">
                            Todavía no hay media para esta card.
                        </p>
                    </div>
                ) : null}

                <div className="grid gap-4 lg:grid-cols-2">
                    {localMedia.map((item) => {
                        const isVideo = isVideoMedia(item)

                        return (
                            <article
                                key={item.id}
                                className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm"
                            >
                                <div className="flex aspect-video items-center justify-center overflow-hidden bg-alquimia-cream/25">
                                    {item.url ? (
                                        isVideo ? (
                                            <video
                                                src={item.url}
                                                controls
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <img
                                                src={item.url}
                                                alt={item.altText || "Media"}
                                                className="h-full w-full object-cover"
                                            />
                                        )
                                    ) : (
                                        <div className="text-center text-alquimia-muted">
                                            {isVideo ? (
                                                <FileVideo className="mx-auto h-8 w-8" />
                                            ) : (
                                                <ImageIcon className="mx-auto h-8 w-8" />
                                            )}

                                            <p className="mt-2 text-xs font-bold">
                                                Sin URL
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="p-5">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-bold text-alquimia-black">
                                                {getMediaTitle(item)}
                                            </h3>

                                            <p className="mt-2 truncate text-xs font-semibold text-alquimia-muted">
                                                {item.url}
                                            </p>

                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                    Orden {item.displayOrder}
                                                </span>

                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                    {item.mediaType || "IMAGE"}
                                                </span>

                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                    {getRoleLabel(
                                                        roleMediaTypes,
                                                        item.imageRoleId ||
                                                            item.imageRole,
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleOpenEditForm(item)
                                                }
                                                className="inline-flex h-9 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                            >
                                                <Pencil className="mr-2 h-3.5 w-3.5" />
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(item.id)
                                                }
                                                className="inline-flex h-9 items-center justify-center rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-3 text-xs font-bold text-alquimia-danger transition hover:brightness-95"
                                            >
                                                <Trash2 className="mr-2 h-3.5 w-3.5" />
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}