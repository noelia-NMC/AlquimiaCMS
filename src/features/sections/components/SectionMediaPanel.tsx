import {
    AlertTriangle,
    CheckCircle2,
    Edit3,
    ImageIcon,
    Plus,
    Save,
    Trash2,
    Upload,
    X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import {
    createEmptyMediaFormValues,
    createUpdateMediaPayloadFromForm,
    createUploadMediaPayloadFromForm,
    deleteMedia,
    updateMedia,
    uploadMedia,
} from "../services/mediaService"
import type {
    BuilderMedia,
    CommonTypeOption,
    MediaFormValues,
    OwnerPayload,
} from "../types/section.types"
import { getErrorMessage } from "../utils/apiHelpers"
import { findTypeIdByValue } from "../utils/sectionMappers"

interface SectionMediaPanelProps {
    title: string
    description: string
    owner: OwnerPayload
    media: BuilderMedia[]
    roleMediaTypes: CommonTypeOption[]
    onRefresh: () => Promise<void> | void
}

interface FloatingFeedbackModalProps {
    type: "success" | "error"
    title: string
    description: string
    onClose: () => void
}

function FloatingFeedbackModal({
    type,
    title,
    description,
    onClose,
}: FloatingFeedbackModalProps) {
    const isSuccess = type === "success"
    const Icon = isSuccess ? CheckCircle2 : AlertTriangle

    return (
        <div className="pointer-events-none fixed inset-x-0 top-5 z-120 flex justify-center px-4 sm:inset-x-auto sm:right-5 sm:justify-end">
            <div
                role={isSuccess ? "status" : "alert"}
                className={`pointer-events-auto w-full max-w-md overflow-hidden rounded-2xl border bg-alquimia-white shadow-2xl ${
                    isSuccess
                        ? "border-alquimia-success/30"
                        : "border-alquimia-danger/30"
                }`}
            >
                <div className="flex items-start gap-4 px-5 py-4">
                    <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                            isSuccess
                                ? "bg-alquimia-success/10 text-alquimia-success"
                                : "bg-alquimia-danger/10 text-alquimia-danger"
                        }`}
                    >
                        <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h3
                            className={`text-sm font-bold ${
                                isSuccess
                                    ? "text-alquimia-success"
                                    : "text-alquimia-danger"
                            }`}
                        >
                            {title}
                        </h3>

                        <p className="mt-1 text-sm font-semibold leading-6 text-alquimia-black">
                            {description}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-alquimia-black transition hover:bg-alquimia-cream/50"
                        aria-label="Cerrar mensaje"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="h-1 w-full bg-alquimia-cream/50">
                    <div
                        className={`h-full w-full ${
                            isSuccess
                                ? "bg-alquimia-success"
                                : "bg-alquimia-danger"
                        }`}
                    />
                </div>
            </div>
        </div>
    )
}

function getNextMediaOrder(media: BuilderMedia[]) {
    if (media.length === 0) {
        return 1
    }

    return Math.max(...media.map((item) => item.displayOrder)) + 1
}

function sortMedia(media: BuilderMedia[]) {
    return [...media].sort((firstItem, secondItem) => {
        if (firstItem.displayOrder !== secondItem.displayOrder) {
            return firstItem.displayOrder - secondItem.displayOrder
        }

        return firstItem.url.localeCompare(secondItem.url)
    })
}

function createInitialMediaForm(media: BuilderMedia[]): MediaFormValues {
    return {
        ...createEmptyMediaFormValues(),
        displayOrder: getNextMediaOrder(media),
    }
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



function mapMediaToFormValues(
    media: BuilderMedia,
    roleMediaTypes: CommonTypeOption[],
): MediaFormValues {
    return {
        file: null,
        url: media.url,
        altText: media.altText,
        caption: media.caption,
        imageRoleId:
            media.imageRoleId || findTypeIdByValue(roleMediaTypes, media.imageRole),
        displayOrder: media.displayOrder,
    }
}

function getPreviewUrl(values: MediaFormValues) {
    if (values.file) {
        return URL.createObjectURL(values.file)
    }

    return values.url
}

export function SectionMediaPanel({
    title,
    description,
    owner,
    media,
    roleMediaTypes,
    onRefresh,
}: SectionMediaPanelProps) {
    const [localMedia, setLocalMedia] = useState<BuilderMedia[]>(media)

    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [createValues, setCreateValues] = useState<MediaFormValues>(() =>
        createInitialMediaForm(media),
    )
    const [createPreviewUrl, setCreatePreviewUrl] = useState("")

    const [editingMediaId, setEditingMediaId] = useState<string | null>(null)
    const [editValues, setEditValues] = useState<MediaFormValues | null>(null)
    const [editPreviewUrl, setEditPreviewUrl] = useState("")

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")

    const sortedMedia = useMemo(() => {
        return sortMedia(localMedia)
    }, [localMedia])

    useEffect(() => {
        setLocalMedia(media)
    }, [media])

    useEffect(() => {
        if (!errorMessage && !successMessage) {
            return
        }

        const timeoutId = window.setTimeout(() => {
            setErrorMessage("")
            setSuccessMessage("")
        }, errorMessage ? 4200 : 3000)

        return () => window.clearTimeout(timeoutId)
    }, [errorMessage, successMessage])

    function closeFeedback() {
        setErrorMessage("")
        setSuccessMessage("")
    }

    function resetCreateForm() {
        if (createPreviewUrl) {
            URL.revokeObjectURL(createPreviewUrl)
        }

        setCreateValues(createInitialMediaForm(localMedia))
        setCreatePreviewUrl("")
        setIsCreateOpen(false)
    }

    function updateCreateValue<K extends keyof MediaFormValues>(
        field: K,
        value: MediaFormValues[K],
    ) {
        setCreateValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))
    }

    function updateEditValue<K extends keyof MediaFormValues>(
        field: K,
        value: MediaFormValues[K],
    ) {
        setEditValues((currentValues) => {
            if (!currentValues) {
                return currentValues
            }

            return {
                ...currentValues,
                [field]: value,
            }
        })
    }

    function handleCreateFileChange(file: File | null) {
        if (createPreviewUrl) {
            URL.revokeObjectURL(createPreviewUrl)
        }

        setCreateValues((currentValues) => ({
            ...currentValues,
            file,
        }))

        setCreatePreviewUrl(file ? URL.createObjectURL(file) : "")
    }

    function handleEditFileChange(file: File | null) {
        if (editPreviewUrl) {
            URL.revokeObjectURL(editPreviewUrl)
        }

        setEditValues((currentValues) => {
            if (!currentValues) {
                return currentValues
            }

            return {
                ...currentValues,
                file,
            }
        })

        setEditPreviewUrl(file ? URL.createObjectURL(file) : "")
    }

    async function syncParentSilently() {
        try {
            await onRefresh()
        } catch {
            return
        }
    }

    async function handleUploadMedia() {
        const payload = createUploadMediaPayloadFromForm(createValues, owner)

        if (!payload) {
            setErrorMessage("Selecciona una imagen o video antes de subir.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")
            setSuccessMessage("")

            const uploadedMedia = await uploadMedia(payload)

            setLocalMedia((currentMedia) =>
                sortMedia([...currentMedia, uploadedMedia]),
            )

            resetCreateForm()
            setSuccessMessage("Media subido correctamente.")
            void syncParentSilently()
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo subir el archivo."))
        } finally {
            setIsSubmitting(false)
        }
    }

    function handleStartEdit(mediaItem: BuilderMedia) {
        setErrorMessage("")
        setSuccessMessage("")
        setIsCreateOpen(false)
        setEditingMediaId(mediaItem.id)
        setEditPreviewUrl("")
        setEditValues(mapMediaToFormValues(mediaItem, roleMediaTypes))
    }

    function handleCancelEdit() {
        if (editPreviewUrl) {
            URL.revokeObjectURL(editPreviewUrl)
        }

        setEditingMediaId(null)
        setEditValues(null)
        setEditPreviewUrl("")
    }

    async function handleUpdateMedia(mediaItem: BuilderMedia) {
        if (!editValues) {
            return
        }

        if (!editValues.url.trim() && !editValues.file) {
            setErrorMessage("La URL del media o un nuevo archivo es obligatorio.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")
            setSuccessMessage("")

            if (editValues.file) {
                const payload = createUploadMediaPayloadFromForm(editValues, owner)

                if (!payload) {
                    setErrorMessage("Selecciona una imagen o video válido.")
                    return
                }

                const uploadedMedia = await uploadMedia(payload)

                setLocalMedia((currentMedia) =>
                    sortMedia([
                        ...currentMedia.filter((item) => item.id !== mediaItem.id),
                        uploadedMedia,
                    ]),
                )

                await deleteMedia(mediaItem.id)
            } else {
                const updatedMedia = await updateMedia(
                    mediaItem.id,
                    createUpdateMediaPayloadFromForm(editValues),
                )

                setLocalMedia((currentMedia) =>
                    sortMedia(
                        currentMedia.map((item) =>
                            item.id === mediaItem.id ? updatedMedia : item,
                        ),
                    ),
                )
            }

            handleCancelEdit()
            setSuccessMessage("Media actualizado correctamente.")
            void syncParentSilently()
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo actualizar el media."))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleDeleteMedia(mediaItem: BuilderMedia) {
        const confirmed = window.confirm(
            `¿Seguro que deseas eliminar este archivo "${
                mediaItem.altText || mediaItem.url
            }"?`,
        )

        if (!confirmed) {
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")
            setSuccessMessage("")

            await deleteMedia(mediaItem.id)

            setLocalMedia((currentMedia) =>
                currentMedia.filter((item) => item.id !== mediaItem.id),
            )

            setSuccessMessage("Media eliminado correctamente.")
            void syncParentSilently()
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo eliminar el media."))
        } finally {
            setIsSubmitting(false)
        }
    }

    function renderRoleSelect(
        values: MediaFormValues,
        onValueChange: <K extends keyof MediaFormValues>(
            field: K,
            value: MediaFormValues[K],
        ) => void,
    ) {
        return (
            <label className="block">
                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                    Rol de media
                </span>

                <select
                    value={values.imageRoleId}
                    onChange={(event) =>
                        onValueChange("imageRoleId", event.target.value)
                    }
                    disabled={roleMediaTypes.length === 0}
                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition disabled:cursor-not-allowed disabled:opacity-60 focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                >
                    <option value="">
                        {roleMediaTypes.length === 0
                            ? "Sin roles disponibles"
                            : "Seleccionar rol"}
                    </option>

                    {roleMediaTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                            {type.code}
                        </option>
                    ))}
                </select>
            </label>
        )
    }

    function renderMetadataFields(
        values: MediaFormValues,
        onValueChange: <K extends keyof MediaFormValues>(
            field: K,
            value: MediaFormValues[K],
        ) => void,
        showUrlField: boolean,
    ) {
        return (
            <div className="grid gap-4 lg:grid-cols-2">
                {showUrlField ? (
                    <label className="block lg:col-span-2">
                        <span className="mb-2 block text-xs font-bold text-alquimia-black">
                            URL actual
                        </span>

                        <input
                            value={values.url}
                            onChange={(event) =>
                                onValueChange("url", event.target.value)
                            }
                            className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                            placeholder="Se completará después del upload"
                        />
                    </label>
                ) : null}

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Alt text
                    </span>

                    <input
                        value={values.altText}
                        onChange={(event) =>
                            onValueChange("altText", event.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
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
                            onValueChange("caption", event.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                        placeholder="Texto descriptivo"
                    />
                </label>

                {renderRoleSelect(values, onValueChange)}

                <label className="block">
                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                        Orden
                    </span>

                    <input
                        type="number"
                        min={0}
                        value={values.displayOrder}
                        onChange={(event) =>
                            onValueChange("displayOrder", Number(event.target.value))
                        }
                        className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black outline-none transition focus:border-alquimia-gold focus:ring-4 focus:ring-alquimia-gold/20"
                    />
                </label>
            </div>
        )
    }

    function renderPreview(url: string, altText: string) {
        if (!url) {
            return (
                <div className="flex h-full w-full items-center justify-center text-alquimia-muted">
                    <Upload className="h-8 w-8" />
                </div>
            )
        }

        if (isVideoUrl(url)) {
            return (
                <video
                    src={url}
                    controls
                    className="h-full w-full object-cover"
                />
            )
        }

        return (
            <img
                src={url}
                alt={altText || "Preview"}
                className="h-full w-full object-cover"
            />
        )
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            {errorMessage ? (
                <FloatingFeedbackModal
                    type="error"
                    title="Ocurrió un problema"
                    description={errorMessage}
                    onClose={closeFeedback}
                />
            ) : null}

            {successMessage ? (
                <FloatingFeedbackModal
                    type="success"
                    title="Operación realizada"
                    description={successMessage}
                    onClose={closeFeedback}
                />
            ) : null}

            <div className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-alquimia-muted">
                        Media
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-alquimia-black">
                        {title}
                    </h2>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        {description}
                    </p>

                </div>

                {!isCreateOpen ? (
                    <button
                        type="button"
                        onClick={() => {
                            setIsCreateOpen(true)
                            setEditingMediaId(null)
                            setEditValues(null)
                        }}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Agregar media
                    </button>
                ) : null}
            </div>

            <div className="space-y-5 bg-alquimia-cream/20 px-5 py-5">
                {isCreateOpen ? (
                    <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                        <div className="mb-5 flex items-center justify-between gap-4">
                            <h3 className="text-base font-bold text-alquimia-black">
                                Subir media
                            </h3>

                            <button
                                type="button"
                                onClick={resetCreateForm}
                                disabled={isSubmitting}
                                className="inline-flex h-9 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:opacity-60"
                            >
                                <X className="mr-2 h-4 w-4" />
                                Cancelar
                            </button>
                        </div>

                        <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
                            <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-cream/25 p-4">
                                <div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-alquimia-white">
                                    {renderPreview(
                                        createPreviewUrl,
                                        createValues.altText,
                                    )}
                                </div>

                                <label className="mt-4 block">
                                    <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                        Archivo
                                        <span className="text-alquimia-danger">*</span>
                                    </span>

                                    <input
                                        type="file"
                                        accept="image/*,video/*"
                                        onChange={(event) =>
                                            handleCreateFileChange(
                                                event.target.files?.[0] ?? null,
                                            )
                                        }
                                        className="block w-full text-xs font-bold text-alquimia-black file:mr-4 file:h-10 file:rounded-xl file:border-0 file:bg-alquimia-black file:px-4 file:text-xs file:font-bold file:text-alquimia-white"
                                    />
                                </label>
                            </div>

                            <div>
                                {renderMetadataFields(
                                    createValues,
                                    updateCreateValue,
                                    false,
                                )}

                                <button
                                    type="button"
                                    onClick={handleUploadMedia}
                                    disabled={isSubmitting}
                                    className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Upload className="mr-2 h-4 w-4" />
                                    {isSubmitting ? "Subiendo..." : "Subir media"}
                                </button>
                            </div>
                        </div>
                    </div>
                ) : null}

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {sortedMedia.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white px-5 py-8 text-center md:col-span-2 xl:col-span-3">
                            <ImageIcon className="mx-auto h-7 w-7 text-alquimia-muted" />

                            <p className="mt-3 text-sm font-bold text-alquimia-black">
                                Todavía no hay imágenes o videos propios de esta sección.
                            </p>

                            <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                                Presiona “Agregar media” para cargar el primer archivo
                                usando sectionId.
                            </p>
                        </div>
                    ) : null}

                    {sortedMedia.map((mediaItem) => {
                        const isEditing = editingMediaId === mediaItem.id
                        const previewUrl =
                            isEditing && editValues
                                ? editPreviewUrl || getPreviewUrl(editValues)
                                : mediaItem.url

                        return (
                            <article
                                key={mediaItem.id}
                                className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white"
                            >
                                <div className="flex h-48 items-center justify-center bg-alquimia-cream/25">
                                    {renderPreview(previewUrl, mediaItem.altText)}
                                </div>

                                <div className="space-y-4 p-4">
                                    {isEditing && editValues ? (
                                        <>
                                            <div className="flex items-center justify-between gap-4">
                                                <h3 className="text-sm font-bold text-alquimia-black">
                                                    Editar media
                                                </h3>

                                                <button
                                                    type="button"
                                                    onClick={handleCancelEdit}
                                                    disabled={isSubmitting}
                                                    className="inline-flex h-8 items-center justify-center rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-xs font-bold text-alquimia-black transition hover:bg-alquimia-cream/25 disabled:opacity-60"
                                                >
                                                    <X className="mr-1.5 h-3.5 w-3.5" />
                                                    Cancelar
                                                </button>
                                            </div>

                                            <label className="block">
                                                <span className="mb-2 block text-xs font-bold text-alquimia-black">
                                                    Reemplazar archivo
                                                </span>

                                                <input
                                                    type="file"
                                                    accept="image/*,video/*"
                                                    onChange={(event) =>
                                                        handleEditFileChange(
                                                            event.target.files?.[0] ??
                                                                null,
                                                        )
                                                    }
                                                    className="block w-full text-xs font-bold text-alquimia-black file:mr-4 file:h-10 file:rounded-xl file:border-0 file:bg-alquimia-black file:px-4 file:text-xs file:font-bold file:text-alquimia-white"
                                                />

                                                <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                                                    Si seleccionas un nuevo archivo, se
                                                    reemplazará el media actual.
                                                </p>
                                            </label>

                                            {renderMetadataFields(
                                                editValues,
                                                updateEditValue,
                                                true,
                                            )}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleUpdateMedia(mediaItem)
                                                }
                                                disabled={isSubmitting}
                                                className="inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-4 text-sm font-bold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:opacity-60"
                                            >
                                                <Save className="mr-2 h-4 w-4" />
                                                Guardar
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <div>
                                                <h3 className="line-clamp-1 text-sm font-bold text-alquimia-black">
                                                    {mediaItem.altText || "Sin alt text"}
                                                </h3>

                                                <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-alquimia-muted">
                                                    {mediaItem.caption || "Sin caption"}
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap gap-2 text-xs font-bold">
                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-alquimia-black">
                                                    {mediaItem.mediaType || "MEDIA"}
                                                </span>

                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-alquimia-black">
                                                    {mediaItem.imageRole || "Sin rol"}
                                                </span>

                                                <span className="rounded-full bg-alquimia-cream px-3 py-1 text-alquimia-black">
                                                    Orden {mediaItem.displayOrder}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleStartEdit(mediaItem)
                                                    }
                                                    className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-bold text-alquimia-black transition hover:bg-alquimia-cream/25"
                                                >
                                                    <Edit3 className="mr-2 h-4 w-4" />
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteMedia(mediaItem)
                                                    }
                                                    disabled={isSubmitting}
                                                    className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-4 text-sm font-bold text-alquimia-danger transition hover:brightness-95 disabled:opacity-60"
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Eliminar
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </article>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}