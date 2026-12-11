import { Languages, Map, Save, Settings2 } from "lucide-react"
import type { Dispatch, SetStateAction } from "react"
import type { ContactGeneralDraft } from "../types/siteContact.types"
import {
    ContactField,
    ContactToggle,
    contactInputClass,
} from "./ContactUi"

export function ContactGeneralPanel({
    draft,
    setDraft,
    error,
    isSaving,
    onSave,
}: {
    draft: ContactGeneralDraft
    setDraft: Dispatch<SetStateAction<ContactGeneralDraft>>
    error: string
    isSaving: boolean
    onSave: () => void
}) {
    const set = <K extends keyof ContactGeneralDraft>(
        field: K,
        value: ContactGeneralDraft[K],
    ) => setDraft((current) => ({ ...current, [field]: value }))

    return (
        <div className="space-y-5">
            {error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            ) : null}

            <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-[0_8px_24px_rgba(0,0,0,0.035)]">
                <header className="flex items-start gap-3 border-b border-alquimia-border px-5 py-4 sm:px-6">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-gold/10 text-alquimia-gold">
                        <Settings2 className="h-5 w-5" />
                    </span>
                    <div>
                        <h2 className="text-lg font-semibold text-alquimia-black">
                            Títulos y visibilidad
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-alquimia-gray">
                            Configura el contenido base en español y la disponibilidad de la sección pública.
                        </p>
                    </div>
                </header>
                <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
                    <ContactField label="Título principal" required>
                        <input
                            type="text"
                            maxLength={160}
                            value={draft.title}
                            onChange={(event) => set("title", event.target.value)}
                            className={contactInputClass}
                            placeholder="CONTÁCTANOS"
                        />
                    </ContactField>
                    <ContactField label="Título de redes" required>
                        <input
                            type="text"
                            maxLength={160}
                            value={draft.socialTitle}
                            onChange={(event) => set("socialTitle", event.target.value)}
                            className={contactInputClass}
                            placeholder="SÍGUENOS EN"
                        />
                    </ContactField>
                    <ContactField label="Título de galería" required>
                        <input
                            type="text"
                            maxLength={160}
                            value={draft.galleryTitle}
                            onChange={(event) => set("galleryTitle", event.target.value)}
                            className={contactInputClass}
                            placeholder="GALERÍA DE FOTOS"
                        />
                    </ContactField>
                    <div className="sm:col-span-2 xl:col-span-3">
                        <ContactToggle
                            title="Contacto visible en la página web"
                            description="Al desactivar esta opción, la sección completa deja de mostrarse públicamente."
                            checked={draft.isActive}
                            disabled={isSaving}
                            onChange={(checked) => set("isActive", checked)}
                        />
                    </div>
                </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-[0_8px_24px_rgba(0,0,0,0.035)]">
                <header className="flex items-start gap-3 border-b border-alquimia-border px-5 py-4 sm:px-6">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                        <Languages className="h-5 w-5" />
                    </span>
                    <div>
                        <h2 className="text-lg font-semibold text-alquimia-black">
                            Traducción en inglés
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-alquimia-gray">
                            Los campos vacíos usarán el texto base en español. Si dejas los tres vacíos, se eliminará la traducción inglesa existente.
                        </p>
                    </div>
                </header>
                <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
                    <ContactField label="Título principal en inglés">
                        <input
                            type="text"
                            maxLength={160}
                            value={draft.englishTitle}
                            onChange={(event) => set("englishTitle", event.target.value)}
                            className={contactInputClass}
                            placeholder="CONTACT US"
                        />
                    </ContactField>
                    <ContactField label="Título de redes en inglés">
                        <input
                            type="text"
                            maxLength={160}
                            value={draft.englishSocialTitle}
                            onChange={(event) => set("englishSocialTitle", event.target.value)}
                            className={contactInputClass}
                            placeholder="FOLLOW US"
                        />
                    </ContactField>
                    <ContactField label="Título de galería en inglés">
                        <input
                            type="text"
                            maxLength={160}
                            value={draft.englishGalleryTitle}
                            onChange={(event) => set("englishGalleryTitle", event.target.value)}
                            className={contactInputClass}
                            placeholder="PHOTO GALLERY"
                        />
                    </ContactField>
                </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-[0_8px_24px_rgba(0,0,0,0.035)]">
                <header className="flex items-start gap-3 border-b border-alquimia-border px-5 py-4 sm:px-6">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                        <Map className="h-5 w-5" />
                    </span>
                    <div>
                        <h2 className="text-lg font-semibold text-alquimia-black">
                            Configuración del mapa
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-alquimia-gray">
                            Controla si se muestran las ubicaciones y el nivel de acercamiento inicial.
                        </p>
                    </div>
                </header>
                <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                    <ContactToggle
                        title="Mostrar mapa público"
                        description="Si se desactiva, el sitio no devolverá ninguna ubicación aunque existan marcadores guardados."
                        checked={draft.mapEnabled}
                        disabled={isSaving}
                        onChange={(checked) => set("mapEnabled", checked)}
                    />
                    <ContactField
                        label="Zoom inicial"
                        help="Valor permitido entre 1 y 20. Para una ciudad normalmente se usa 12 o 13."
                        required
                    >
                        <input
                            type="number"
                            min={1}
                            max={20}
                            step={1}
                            value={draft.mapZoom}
                            onChange={(event) => set("mapZoom", event.target.value)}
                            className={contactInputClass}
                        />
                    </ContactField>
                </div>
            </section>

            <div className="sticky bottom-4 z-20 rounded-2xl border border-alquimia-border bg-alquimia-white/95 px-4 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.10)] backdrop-blur sm:px-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-alquimia-black">
                            Configuración general de Contacto WEB
                        </p>
                        <p className="mt-0.5 text-xs text-alquimia-gray">
                            El guardado actualizará los títulos, el idioma inglés y el mapa.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onSave}
                        disabled={isSaving}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-wait disabled:opacity-60"
                    >
                        <Save className="h-4 w-4" />
                        {isSaving ? "Guardando..." : "Guardar configuración"}
                    </button>
                </div>
            </div>
        </div>
    )
}
