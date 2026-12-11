import { useEffect, useState, type Dispatch, type SetStateAction } from "react"
import { ImagePlus, Upload } from "lucide-react"
import type {
    ContactChannelDraft,
    ContactGalleryDraft,
    ContactLocationDraft,
    ContactSocialDraft,
} from "../types/siteContact.types"
import {
    channelTypeLabels,
    socialPlatformLabels,
} from "../utils/siteContactHelpers"
import {
    ContactField,
    ContactModalShell,
    ContactToggle,
    contactInputClass,
    contactTextareaClass,
} from "./ContactUi"

export function ChannelEditorModal({
    draft,
    setDraft,
    editing,
    error,
    isSaving,
    onClose,
    onSave,
}: {
    draft: ContactChannelDraft
    setDraft: Dispatch<SetStateAction<ContactChannelDraft>>
    editing: boolean
    error: string
    isSaving: boolean
    onClose: () => void
    onSave: () => void
}) {
    const set = <K extends keyof ContactChannelDraft>(
        field: K,
        value: ContactChannelDraft[K],
    ) => setDraft((current) => ({ ...current, [field]: value }))

    return (
        <ContactModalShell
            title={editing ? "Editar canal" : "Agregar canal"}
            description="Configura el dato visible y la acción que abrirá la página web."
            error={error}
            isSaving={isSaving}
            saveLabel={editing ? "Guardar cambios" : "Agregar canal"}
            onClose={onClose}
            onSave={onSave}
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <ContactField label="Tipo de canal" required>
                    <select
                        value={draft.channelType}
                        onChange={(event) =>
                            set(
                                "channelType",
                                event.target.value as ContactChannelDraft["channelType"],
                            )
                        }
                        className={contactInputClass}
                    >
                        {Object.entries(channelTypeLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </ContactField>
                <ContactField label="Orden">
                    <input
                        type="number"
                        min={0}
                        value={draft.displayOrder}
                        onChange={(event) => set("displayOrder", event.target.value)}
                        className={contactInputClass}
                    />
                </ContactField>
                <ContactField label="Etiqueta visible" required>
                    <input
                        type="text"
                        maxLength={180}
                        value={draft.label}
                        onChange={(event) => set("label", event.target.value)}
                        className={contactInputClass}
                        placeholder="HOLA@ALQUIMIACOFFEE.COM"
                    />
                </ContactField>
                <ContactField label="Valor limpio" required>
                    <input
                        type="text"
                        maxLength={500}
                        value={draft.value}
                        onChange={(event) => set("value", event.target.value)}
                        className={contactInputClass}
                        placeholder="hola@alquimiacoffee.com"
                    />
                </ContactField>
                <div className="sm:col-span-2">
                    <ContactField
                        label="Acción o enlace"
                        help="Ejemplos: mailto:correo@dominio.com, tel:+591..., https://wa.me/... o un enlace de Maps."
                    >
                        <input
                            type="text"
                            maxLength={1000}
                            value={draft.url}
                            onChange={(event) => set("url", event.target.value)}
                            className={contactInputClass}
                            placeholder="mailto:hola@alquimiacoffee.com"
                        />
                    </ContactField>
                </div>
                <div className="sm:col-span-2">
                    <ContactToggle
                        title="Canal visible"
                        description="Los canales ocultos permanecen en el CMS pero no aparecen en la web."
                        checked={draft.isVisible}
                        disabled={isSaving}
                        onChange={(checked) => set("isVisible", checked)}
                    />
                </div>
            </div>
        </ContactModalShell>
    )
}

export function SocialEditorModal({
    draft,
    setDraft,
    editing,
    error,
    isSaving,
    onClose,
    onSave,
}: {
    draft: ContactSocialDraft
    setDraft: Dispatch<SetStateAction<ContactSocialDraft>>
    editing: boolean
    error: string
    isSaving: boolean
    onClose: () => void
    onSave: () => void
}) {
    const set = <K extends keyof ContactSocialDraft>(
        field: K,
        value: ContactSocialDraft[K],
    ) => setDraft((current) => ({ ...current, [field]: value }))

    return (
        <ContactModalShell
            title={editing ? "Editar red social" : "Agregar red social"}
            description="Agrega el perfil oficial que se mostrará en la sección de Contacto."
            error={error}
            isSaving={isSaving}
            saveLabel={editing ? "Guardar cambios" : "Agregar red"}
            onClose={onClose}
            onSave={onSave}
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <ContactField label="Plataforma" required>
                    <select
                        value={draft.platform}
                        onChange={(event) =>
                            set(
                                "platform",
                                event.target.value as ContactSocialDraft["platform"],
                            )
                        }
                        className={contactInputClass}
                    >
                        {Object.entries(socialPlatformLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </ContactField>
                <ContactField label="Orden">
                    <input
                        type="number"
                        min={0}
                        value={draft.displayOrder}
                        onChange={(event) => set("displayOrder", event.target.value)}
                        className={contactInputClass}
                    />
                </ContactField>
                <ContactField label="Nombre mostrado" required>
                    <input
                        type="text"
                        maxLength={180}
                        value={draft.displayName}
                        onChange={(event) => set("displayName", event.target.value)}
                        className={contactInputClass}
                        placeholder="Alquimia Specialty Coffee"
                    />
                </ContactField>
                <ContactField label="Usuario o handle">
                    <input
                        type="text"
                        maxLength={180}
                        value={draft.handle}
                        onChange={(event) => set("handle", event.target.value)}
                        className={contactInputClass}
                        placeholder="@alquimiaspecialtycoffee"
                    />
                </ContactField>
                <div className="sm:col-span-2">
                    <ContactField label="Enlace completo" required>
                        <input
                            type="url"
                            maxLength={1000}
                            value={draft.url}
                            onChange={(event) => set("url", event.target.value)}
                            className={contactInputClass}
                            placeholder="https://www.instagram.com/alquimiaspecialtycoffee"
                        />
                    </ContactField>
                </div>
                <div className="sm:col-span-2">
                    <ContactToggle
                        title="Red social visible"
                        description="Al ocultarla deja de aparecer públicamente, pero sus datos se conservan."
                        checked={draft.isVisible}
                        disabled={isSaving}
                        onChange={(checked) => set("isVisible", checked)}
                    />
                </div>
            </div>
        </ContactModalShell>
    )
}

export function LocationEditorModal({
    draft,
    setDraft,
    editing,
    error,
    isSaving,
    onClose,
    onSave,
}: {
    draft: ContactLocationDraft
    setDraft: Dispatch<SetStateAction<ContactLocationDraft>>
    editing: boolean
    error: string
    isSaving: boolean
    onClose: () => void
    onSave: () => void
}) {
    const set = <K extends keyof ContactLocationDraft>(
        field: K,
        value: ContactLocationDraft[K],
    ) => setDraft((current) => ({ ...current, [field]: value }))

    return (
        <ContactModalShell
            title={editing ? "Editar ubicación" : "Agregar ubicación"}
            description="Configura el marcador que aparecerá en el mapa público."
            error={error}
            isSaving={isSaving}
            saveLabel={editing ? "Guardar cambios" : "Agregar ubicación"}
            onClose={onClose}
            onSave={onSave}
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <ContactField label="Orden">
                    <input
                        type="number"
                        min={0}
                        value={draft.displayOrder}
                        onChange={(event) => set("displayOrder", event.target.value)}
                        className={contactInputClass}
                    />
                </ContactField>
                <div className="sm:col-span-2">
                    <ContactField label="Nombre" required>
                        <input
                            type="text"
                            maxLength={180}
                            value={draft.name}
                            onChange={(event) => set("name", event.target.value)}
                            className={contactInputClass}
                            placeholder="Alquimia Specialty Coffee Shop"
                        />
                    </ContactField>
                </div>
                <div className="sm:col-span-2">
                    <ContactField label="Dirección" required>
                        <textarea
                            maxLength={500}
                            value={draft.address}
                            onChange={(event) => set("address", event.target.value)}
                            className={contactTextareaClass}
                            placeholder="Av. San Martín, Santa Cruz de la Sierra"
                        />
                    </ContactField>
                </div>
                <ContactField label="Latitud" required>
                    <input
                        type="number"
                        step="any"
                        min={-90}
                        max={90}
                        value={draft.latitude}
                        onChange={(event) => set("latitude", event.target.value)}
                        className={contactInputClass}
                        placeholder="-17.7833"
                    />
                </ContactField>
                <ContactField label="Longitud" required>
                    <input
                        type="number"
                        step="any"
                        min={-180}
                        max={180}
                        value={draft.longitude}
                        onChange={(event) => set("longitude", event.target.value)}
                        className={contactInputClass}
                        placeholder="-63.1821"
                    />
                </ContactField>
                <div className="sm:col-span-2">
                    <ContactField label="Enlace de Google Maps">
                        <input
                            type="url"
                            maxLength={1000}
                            value={draft.mapsUrl}
                            onChange={(event) => set("mapsUrl", event.target.value)}
                            className={contactInputClass}
                            placeholder="https://maps.app.goo.gl/..."
                        />
                    </ContactField>
                </div>
                <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
                    <ContactToggle
                        title="Ubicación visible"
                        description="El marcador será enviado a la página pública."
                        checked={draft.isVisible}
                        disabled={isSaving}
                        onChange={(checked) => set("isVisible", checked)}
                    />
                    <ContactToggle
                        title="Ubicación principal"
                        description="Al marcarla, el backend quitará esta condición de la ubicación anterior."
                        checked={draft.isPrimary}
                        disabled={isSaving}
                        onChange={(checked) => set("isPrimary", checked)}
                    />
                </div>
            </div>
        </ContactModalShell>
    )
}

export function GalleryEditorModal({
    draft,
    setDraft,
    editing,
    error,
    isSaving,
    onClose,
    onSave,
}: {
    draft: ContactGalleryDraft
    setDraft: Dispatch<SetStateAction<ContactGalleryDraft>>
    editing: boolean
    error: string
    isSaving: boolean
    onClose: () => void
    onSave: () => void
}) {
    const [preview, setPreview] = useState("")

    useEffect(() => {
        if (!draft.file) {
            setPreview(draft.media?.url || "")
            return
        }

        const url = URL.createObjectURL(draft.file)
        setPreview(url)

        return () => URL.revokeObjectURL(url)
    }, [draft.file, draft.media?.url])

    const set = <K extends keyof ContactGalleryDraft>(
        field: K,
        value: ContactGalleryDraft[K],
    ) => setDraft((current) => ({ ...current, [field]: value }))

    return (
        <ContactModalShell
            title={editing ? "Editar imagen" : "Agregar imagen"}
            description="La imagen se subirá a Media Assets y quedará asociada a la galería de Contacto."
            error={error}
            isSaving={isSaving}
            saveLabel={editing ? "Guardar cambios" : "Agregar a galería"}
            onClose={onClose}
            onSave={onSave}
        >
            <div className="space-y-5">
                <div className="overflow-hidden rounded-2xl border border-dashed border-alquimia-border bg-alquimia-soft/60">
                    <div className="relative flex min-h-56 items-center justify-center overflow-hidden">
                        {preview ? (
                            <img
                                src={preview}
                                alt={draft.altText || "Vista previa"}
                                className="h-64 w-full object-cover"
                            />
                        ) : (
                            <div className="px-6 py-10 text-center">
                                <ImagePlus className="mx-auto h-9 w-9 text-alquimia-gold" />
                                <p className="mt-3 text-sm font-medium text-alquimia-black">
                                    Selecciona una imagen
                                </p>
                                <p className="mt-1 text-xs text-alquimia-gray">
                                    JPG, PNG o WebP de hasta 15 MB
                                </p>
                            </div>
                        )}
                    </div>
                    <div className="border-t border-alquimia-border bg-alquimia-white p-4">
                        <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-alquimia-border px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft">
                            <Upload className="h-4 w-4" />
                            {preview ? "Cambiar imagen" : "Seleccionar imagen"}
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                className="hidden"
                                onChange={(event) => set("file", event.target.files?.[0] || null)}
                            />
                        </label>
                        {draft.file ? (
                            <p className="mt-2 truncate text-xs text-alquimia-gray">
                                {draft.file.name} · {Math.max(1, Math.round(draft.file.size / 1024))} kB
                            </p>
                        ) : null}
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <ContactField label="Texto alternativo" required>
                        <input
                            type="text"
                            maxLength={255}
                            value={draft.altText}
                            onChange={(event) => set("altText", event.target.value)}
                            className={contactInputClass}
                            placeholder="Interior de Alquimia Specialty Coffee"
                        />
                    </ContactField>
                    <ContactField label="Orden">
                        <input
                            type="number"
                            min={0}
                            value={draft.displayOrder}
                            onChange={(event) => set("displayOrder", event.target.value)}
                            className={contactInputClass}
                        />
                    </ContactField>
                    <div className="sm:col-span-2">
                        <ContactField label="Pie de foto">
                            <textarea
                                maxLength={500}
                                value={draft.caption}
                                onChange={(event) => set("caption", event.target.value)}
                                className={contactTextareaClass}
                                placeholder="Descripción opcional de la fotografía"
                            />
                        </ContactField>
                    </div>
                    <div className="sm:col-span-2">
                        <ContactToggle
                            title="Imagen visible"
                            description="Las imágenes ocultas se conservan en el CMS, pero no aparecen en la galería pública."
                            checked={draft.isVisible}
                            disabled={isSaving}
                            onChange={(checked) => set("isVisible", checked)}
                        />
                    </div>
                </div>
            </div>
        </ContactModalShell>
    )
}
