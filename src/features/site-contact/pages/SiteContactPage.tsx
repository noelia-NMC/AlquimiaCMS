import { useEffect, useState } from "react"
import {
    AtSign,
    Edit3,
    Eye,
    EyeOff,
    GalleryHorizontalEnd,
    Globe2,
    ImageIcon,
    Link2,
    MapPin,
    MessageCircleMore,
    Plus,
    RefreshCw,
    Settings2,
    Star,
    Trash2,
} from "lucide-react"
import { ContactGeneralPanel } from "../components/ContactGeneralPanel"
import {
    ChannelEditorModal,
    GalleryEditorModal,
    LocationEditorModal,
    SocialEditorModal,
} from "../components/ContactEditorModals"
import {
    ContactDeleteModal,
    ContactNoticeModal,
} from "../components/ContactUi"
import { useSiteContact } from "../hooks/useSiteContact"
import type {
    ContactChannelDraft,
    ContactGalleryDraft,
    ContactGeneralDraft,
    ContactLocationDraft,
    ContactSection,
    ContactSocialDraft,
} from "../types/siteContact.types"
import {
    channelTypeLabels,
    createEmptyChannelDraft,
    createEmptyGalleryDraft,
    createEmptyLocationDraft,
    createEmptySocialDraft,
    createGeneralDraft,
    formatContactDate,
    mapChannelToDraft,
    mapGalleryToDraft,
    mapLocationToDraft,
    mapSocialToDraft,
    socialPlatformLabels,
    validateChannelDraft,
    validateGalleryDraft,
    validateGeneralDraft,
    validateLocationDraft,
    validateSocialDraft,
} from "../utils/siteContactHelpers"

const sections: Array<{
    id: ContactSection
    label: string
    icon: typeof Settings2
}> = [
    { id: "GENERAL", label: "Configuración", icon: Settings2 },
    { id: "CHANNELS", label: "Canales", icon: MessageCircleMore },
    { id: "SOCIAL", label: "Redes sociales", icon: AtSign },
    { id: "LOCATIONS", label: "Ubicaciones", icon: MapPin },
    { id: "GALLERY", label: "Galería", icon: GalleryHorizontalEnd },
]

function VisibilityBadge({ visible }: { visible: boolean }) {
    return (
        <span
            className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-medium ${
                visible
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-100 text-slate-600"
            }`}
        >
            {visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {visible ? "Visible" : "Oculto"}
        </span>
    )
}

function RowActions({
    onEdit,
    onDelete,
}: {
    onEdit: () => void
    onDelete: () => void
}) {
    return (
        <div className="flex shrink-0 items-center gap-2">
            <button
                type="button"
                onClick={onEdit}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-xs font-medium text-alquimia-black transition hover:bg-alquimia-soft"
            >
                <Edit3 className="h-3.5 w-3.5" />
                Editar
            </button>
            <button
                type="button"
                onClick={onDelete}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100"
                aria-label="Eliminar"
            >
                <Trash2 className="h-4 w-4" />
            </button>
        </div>
    )
}

function SectionHeader({
    title,
    description,
    buttonLabel,
    onAdd,
}: {
    title: string
    description: string
    buttonLabel: string
    onAdd: () => void
}) {
    return (
        <header className="flex flex-col gap-4 border-b border-alquimia-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
                <h2 className="text-lg font-semibold text-alquimia-black">{title}</h2>
                <p className="mt-1 text-sm leading-6 text-alquimia-gray">{description}</p>
            </div>
            <button
                type="button"
                onClick={onAdd}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-4 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
            >
                <Plus className="h-4 w-4" />
                {buttonLabel}
            </button>
        </header>
    )
}

function EmptyCollection({
    icon: Icon,
    title,
    description,
}: {
    icon: typeof ImageIcon
    title: string
    description: string
}) {
    return (
        <div className="px-5 py-14 text-center sm:px-6">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-alquimia-soft text-alquimia-gold">
                <Icon className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-semibold text-alquimia-black">{title}</p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-alquimia-gray">
                {description}
            </p>
        </div>
    )
}

export function SiteContactPage() {
    const contactManager = useSiteContact()
    const [activeSection, setActiveSection] = useState<ContactSection>("GENERAL")
    const [generalDraft, setGeneralDraft] = useState<ContactGeneralDraft>({
        title: "",
        socialTitle: "",
        galleryTitle: "",
        isActive: true,
        mapEnabled: true,
        mapZoom: "13",
        englishTitle: "",
        englishSocialTitle: "",
        englishGalleryTitle: "",
    })
    const [channelDraft, setChannelDraft] = useState<ContactChannelDraft>(() =>
        createEmptyChannelDraft(),
    )
    const [socialDraft, setSocialDraft] = useState<ContactSocialDraft>(() =>
        createEmptySocialDraft(),
    )
    const [locationDraft, setLocationDraft] = useState<ContactLocationDraft>(() =>
        createEmptyLocationDraft(),
    )
    const [galleryDraft, setGalleryDraft] = useState<ContactGalleryDraft>(() =>
        createEmptyGalleryDraft(),
    )
    const [activeEditor, setActiveEditor] = useState<
        "CHANNEL" | "SOCIAL" | "LOCATION" | "GALLERY" | null
    >(null)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [formError, setFormError] = useState("")

    useEffect(() => {
        if (contactManager.contact) {
            setGeneralDraft(createGeneralDraft(contactManager.contact))
        }
    }, [contactManager.contact])

    if (contactManager.isLoading && !contactManager.contact) {
        return (
            <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-white">
                <div className="text-center">
                    <RefreshCw className="mx-auto h-7 w-7 animate-spin text-alquimia-gold" />
                    <p className="mt-4 text-sm text-alquimia-gray">
                        Cargando Contacto WEB...
                    </p>
                </div>
            </div>
        )
    }

    const contact = contactManager.contact

    if (!contact) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-7 text-center">
                <h2 className="text-xl font-semibold text-alquimia-black">
                    No se pudo cargar Contacto WEB
                </h2>
                <p className="mt-2 text-sm text-alquimia-gray">
                    Revisa la conexión con el backend o vuelve a intentarlo.
                </p>
                <button
                    type="button"
                    onClick={() => void contactManager.loadContact()}
                    className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white"
                >
                    <RefreshCw className="h-4 w-4" />
                    Reintentar
                </button>
                <ContactNoticeModal
                    notice={contactManager.notice}
                    onClose={contactManager.closeNotice}
                />
            </div>
        )
    }

    const countBySection: Record<ContactSection, number | null> = {
        GENERAL: null,
        CHANNELS: contact.channels.length,
        SOCIAL: contact.socialLinks.length,
        LOCATIONS: contact.locations.length,
        GALLERY: contact.gallery.length,
    }
    const nextChannelOrder = contact.channels.length + 1
    const nextSocialOrder = contact.socialLinks.length + 1
    const nextLocationOrder = contact.locations.length + 1
    const nextGalleryOrder = contact.gallery.length + 1

    function closeEditor() {
        if (contactManager.isSaving) {
            return
        }

        setActiveEditor(null)
        setEditingId(null)
        setFormError("")
    }

    function openNewChannel() {
        setChannelDraft(createEmptyChannelDraft(nextChannelOrder))
        setEditingId(null)
        setFormError("")
        setActiveEditor("CHANNEL")
    }

    function openNewSocial() {
        setSocialDraft(createEmptySocialDraft(nextSocialOrder))
        setEditingId(null)
        setFormError("")
        setActiveEditor("SOCIAL")
    }

    function openNewLocation() {
        setLocationDraft(createEmptyLocationDraft(nextLocationOrder))
        setEditingId(null)
        setFormError("")
        setActiveEditor("LOCATION")
    }

    function openNewGallery() {
        setGalleryDraft(createEmptyGalleryDraft(nextGalleryOrder))
        setEditingId(null)
        setFormError("")
        setActiveEditor("GALLERY")
    }

    async function handleSaveGeneral() {
        const validation = validateGeneralDraft(generalDraft)

        if (validation) {
            setFormError(validation)
            return
        }

        setFormError("")
        await contactManager.saveGeneral(generalDraft)
    }

    async function handleSaveChannel() {
        const validation = validateChannelDraft(channelDraft)

        if (validation) {
            setFormError(validation)
            return
        }

        setFormError("")
        const success = await contactManager.saveChannel(
            channelDraft,
            editingId || undefined,
        )

        if (success) {
            closeEditor()
        }
    }

    async function handleSaveSocial() {
        const validation = validateSocialDraft(socialDraft)

        if (validation) {
            setFormError(validation)
            return
        }

        setFormError("")
        const success = await contactManager.saveSocial(
            socialDraft,
            editingId || undefined,
        )

        if (success) {
            closeEditor()
        }
    }

    async function handleSaveLocation() {
        const validation = validateLocationDraft(locationDraft)

        if (validation) {
            setFormError(validation)
            return
        }

        setFormError("")
        const success = await contactManager.saveLocation(
            locationDraft,
            editingId || undefined,
        )

        if (success) {
            closeEditor()
        }
    }

    async function handleSaveGallery() {
        const validation = validateGalleryDraft(galleryDraft)

        if (validation) {
            setFormError(validation)
            return
        }

        setFormError("")
        const success = await contactManager.saveGallery(
            galleryDraft,
            editingId || undefined,
        )

        if (success) {
            closeEditor()
        }
    }

    return (
        <div className="space-y-6 overflow-hidden pb-8">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="mb-3 text-sm text-alquimia-gray">
                        The Alchemist / Contacto WEB
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight text-alquimia-black">
                        Contacto WEB
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-alquimia-gray">
                        Administra los títulos, canales, redes sociales, ubicaciones y fotografías que aparecen en la sección pública de contacto.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void contactManager.loadContact(true)}
                    disabled={contactManager.isRefreshing || contactManager.isSaving}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${contactManager.isRefreshing ? "animate-spin" : ""}`}
                    />
                    Actualizar
                </button>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-[0_8px_22px_rgba(0,0,0,0.035)]">
                    <div className="flex items-center justify-between gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-gold/10 text-alquimia-gold">
                            <Globe2 className="h-5 w-5" />
                        </span>
                        <VisibilityBadge visible={contact.isActive} />
                    </div>
                    <p className="mt-5 text-sm text-alquimia-gray">Sección pública</p>
                    <p className="mt-1 text-lg font-semibold text-alquimia-black">
                        {contact.isActive ? "Activa" : "Desactivada"}
                    </p>
                </div>
                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-[0_8px_22px_rgba(0,0,0,0.035)]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                        <MessageCircleMore className="h-5 w-5" />
                    </span>
                    <p className="mt-5 text-sm text-alquimia-gray">Canales y redes</p>
                    <p className="mt-1 text-lg font-semibold text-alquimia-black">
                        {contact.channels.length + contact.socialLinks.length} registros
                    </p>
                </div>
                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-[0_8px_22px_rgba(0,0,0,0.035)]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                        <MapPin className="h-5 w-5" />
                    </span>
                    <p className="mt-5 text-sm text-alquimia-gray">Mapa público</p>
                    <p className="mt-1 text-lg font-semibold text-alquimia-black">
                        {contact.mapEnabled ? `${contact.locations.length} ubicaciones` : "Desactivado"}
                    </p>
                </div>
                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-[0_8px_22px_rgba(0,0,0,0.035)]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                        <ImageIcon className="h-5 w-5" />
                    </span>
                    <p className="mt-5 text-sm text-alquimia-gray">Galería</p>
                    <p className="mt-1 text-lg font-semibold text-alquimia-black">
                        {contact.gallery.length} imágenes
                    </p>
                </div>
            </section>

            <div className="overflow-x-auto rounded-2xl border border-alquimia-border bg-alquimia-white p-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.025)]">
                <nav className="flex min-w-max gap-1" aria-label="Secciones de Contacto WEB">
                    {sections.map((section) => {
                        const Icon = section.icon
                        const count = countBySection[section.id]
                        const selected = activeSection === section.id

                        return (
                            <button
                                key={section.id}
                                type="button"
                                onClick={() => {
                                    setActiveSection(section.id)
                                    setFormError("")
                                }}
                                className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium transition ${
                                    selected
                                        ? "bg-alquimia-black text-alquimia-white"
                                        : "text-alquimia-gray hover:bg-alquimia-soft hover:text-alquimia-black"
                                }`}
                            >
                                <Icon className="h-4 w-4" />
                                {section.label}
                                {count !== null ? (
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[11px] ${
                                            selected
                                                ? "bg-alquimia-white/15 text-alquimia-white"
                                                : "bg-alquimia-soft text-alquimia-gray"
                                        }`}
                                    >
                                        {count}
                                    </span>
                                ) : null}
                            </button>
                        )
                    })}
                </nav>
            </div>

            {activeSection === "GENERAL" ? (
                <ContactGeneralPanel
                    draft={generalDraft}
                    setDraft={setGeneralDraft}
                    error={formError}
                    isSaving={contactManager.isSaving}
                    onSave={() => void handleSaveGeneral()}
                />
            ) : null}

            {activeSection === "CHANNELS" ? (
                <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-[0_8px_24px_rgba(0,0,0,0.035)]">
                    <SectionHeader
                        title="Canales de contacto"
                        description="Correo, teléfono, WhatsApp, dirección, sitio web y otros medios de atención."
                        buttonLabel="Agregar canal"
                        onAdd={openNewChannel}
                    />
                    {contact.channels.length === 0 ? (
                        <EmptyCollection
                            icon={MessageCircleMore}
                            title="Todavía no hay canales"
                            description="Agrega el correo, teléfono, WhatsApp o dirección que verá el cliente."
                        />
                    ) : (
                        <div className="divide-y divide-alquimia-border px-5 sm:px-6">
                            {contact.channels.map((channel) => (
                                <article
                                    key={channel.id}
                                    className="grid gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-full bg-alquimia-gold/10 px-3 py-1 text-xs font-semibold text-alquimia-gold">
                                                {channelTypeLabels[channel.channelType]}
                                            </span>
                                            <VisibilityBadge visible={channel.isVisible} />
                                            <span className="text-xs text-alquimia-gray">
                                                Orden {channel.displayOrder}
                                            </span>
                                        </div>
                                        <h3 className="mt-3 truncate text-sm font-semibold text-alquimia-black">
                                            {channel.label}
                                        </h3>
                                        <p className="mt-1 break-words text-sm text-alquimia-gray">
                                            {channel.value}
                                        </p>
                                        {channel.url ? (
                                            <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-alquimia-gray">
                                                <Link2 className="h-3.5 w-3.5 shrink-0" />
                                                <span className="truncate">{channel.url}</span>
                                            </p>
                                        ) : null}
                                    </div>
                                    <RowActions
                                        onEdit={() => {
                                            setChannelDraft(mapChannelToDraft(channel))
                                            setEditingId(channel.id)
                                            setFormError("")
                                            setActiveEditor("CHANNEL")
                                        }}
                                        onDelete={() =>
                                            contactManager.setDeleteTarget({
                                                kind: "CHANNEL",
                                                id: channel.id,
                                                label: channel.label,
                                            })
                                        }
                                    />
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            ) : null}

            {activeSection === "SOCIAL" ? (
                <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-[0_8px_24px_rgba(0,0,0,0.035)]">
                    <SectionHeader
                        title="Redes sociales"
                        description="Perfiles oficiales que se mostrarán ordenados en la página pública."
                        buttonLabel="Agregar red"
                        onAdd={openNewSocial}
                    />
                    {contact.socialLinks.length === 0 ? (
                        <EmptyCollection
                            icon={AtSign}
                            title="Todavía no hay redes sociales"
                            description="Agrega Instagram, Facebook, TikTok u otra cuenta oficial de Alquimia."
                        />
                    ) : (
                        <div className="divide-y divide-alquimia-border px-5 sm:px-6">
                            {contact.socialLinks.map((link) => (
                                <article
                                    key={link.id}
                                    className="grid gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-full bg-alquimia-gold/10 px-3 py-1 text-xs font-semibold text-alquimia-gold">
                                                {socialPlatformLabels[link.platform]}
                                            </span>
                                            <VisibilityBadge visible={link.isVisible} />
                                            <span className="text-xs text-alquimia-gray">
                                                Orden {link.displayOrder}
                                            </span>
                                        </div>
                                        <h3 className="mt-3 truncate text-sm font-semibold text-alquimia-black">
                                            {link.displayName}
                                        </h3>
                                        <p className="mt-1 truncate text-sm text-alquimia-gray">
                                            {link.handle || "Sin usuario visible"}
                                        </p>
                                        <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-alquimia-gold hover:underline"
                                        >
                                            <Link2 className="h-3.5 w-3.5 shrink-0" />
                                            <span className="truncate">{link.url}</span>
                                        </a>
                                    </div>
                                    <RowActions
                                        onEdit={() => {
                                            setSocialDraft(mapSocialToDraft(link))
                                            setEditingId(link.id)
                                            setFormError("")
                                            setActiveEditor("SOCIAL")
                                        }}
                                        onDelete={() =>
                                            contactManager.setDeleteTarget({
                                                kind: "SOCIAL",
                                                id: link.id,
                                                label: link.displayName,
                                            })
                                        }
                                    />
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            ) : null}

            {activeSection === "LOCATIONS" ? (
                <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-[0_8px_24px_rgba(0,0,0,0.035)]">
                    <SectionHeader
                        title="Ubicaciones del mapa"
                        description="Marcadores y direcciones físicas que aparecerán cuando el mapa esté activo."
                        buttonLabel="Agregar ubicación"
                        onAdd={openNewLocation}
                    />
                    {contact.locations.length === 0 ? (
                        <EmptyCollection
                            icon={MapPin}
                            title="Todavía no hay ubicaciones"
                            description="Agrega al menos una dirección para que el mapa público tenga un marcador."
                        />
                    ) : (
                        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                            {contact.locations.map((location) => (
                                <article
                                    key={location.id}
                                    className="flex min-w-0 flex-col rounded-2xl border border-alquimia-border bg-alquimia-white p-5 transition hover:border-alquimia-gold/50"
                                >
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilityBadge visible={location.isVisible} />
                                        {location.isPrimary ? (
                                            <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-alquimia-gold/30 bg-alquimia-gold/10 px-3 text-xs font-medium text-alquimia-gold">
                                                <Star className="h-3.5 w-3.5" />
                                                Principal
                                            </span>
                                        ) : null}
                                    </div>
                                    <h3 className="mt-4 text-base font-semibold text-alquimia-black">
                                        {location.name}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-alquimia-gray">
                                        {location.address}
                                    </p>
                                    <p className="mt-3 text-xs text-alquimia-gray">
                                        {location.latitude}, {location.longitude} · Orden {location.displayOrder}
                                    </p>
                                    <div className="mt-auto flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between">
                                        {location.mapsUrl ? (
                                            <a
                                                href={location.mapsUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 text-xs font-medium text-alquimia-gold hover:underline"
                                            >
                                                <Link2 className="h-3.5 w-3.5" />
                                                Abrir mapa
                                            </a>
                                        ) : (
                                            <span className="text-xs text-alquimia-gray">Sin enlace externo</span>
                                        )}
                                        <RowActions
                                            onEdit={() => {
                                                setLocationDraft(mapLocationToDraft(location))
                                                setEditingId(location.id)
                                                setFormError("")
                                                setActiveEditor("LOCATION")
                                            }}
                                            onDelete={() =>
                                                contactManager.setDeleteTarget({
                                                    kind: "LOCATION",
                                                    id: location.id,
                                                    label: location.name,
                                                })
                                            }
                                        />
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            ) : null}

            {activeSection === "GALLERY" ? (
                <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-[0_8px_24px_rgba(0,0,0,0.035)]">
                    <SectionHeader
                        title="Galería de fotos"
                        description="Imágenes públicas de Alquimia, independientes de la galería antigua de páginas."
                        buttonLabel="Agregar imagen"
                        onAdd={openNewGallery}
                    />
                    {contact.gallery.length === 0 ? (
                        <EmptyCollection
                            icon={ImageIcon}
                            title="Todavía no hay fotografías"
                            description="Sube la primera imagen que aparecerá en la sección pública de Contacto."
                        />
                    ) : (
                        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
                            {contact.gallery.map((item) => (
                                <article
                                    key={item.id}
                                    className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white transition hover:border-alquimia-gold/50"
                                >
                                    <div className="aspect-[4/3] overflow-hidden bg-alquimia-soft">
                                        {item.media?.url ? (
                                            <img
                                                src={item.media.url}
                                                alt={item.altText}
                                                className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-alquimia-gray">
                                                <ImageIcon className="h-8 w-8" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <VisibilityBadge visible={item.isVisible} />
                                            <span className="text-xs text-alquimia-gray">
                                                Orden {item.displayOrder}
                                            </span>
                                        </div>
                                        <h3 className="mt-3 line-clamp-2 text-sm font-semibold leading-5 text-alquimia-black">
                                            {item.altText || "Imagen sin texto alternativo"}
                                        </h3>
                                        <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-alquimia-gray">
                                            {item.caption || "Sin pie de foto"}
                                        </p>
                                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-alquimia-border pt-4">
                                            <span className="truncate text-[11px] text-alquimia-gray">
                                                {item.media?.originalFileName || item.media?.fileName || "Media Asset"}
                                            </span>
                                            <RowActions
                                                onEdit={() => {
                                                    setGalleryDraft(mapGalleryToDraft(item))
                                                    setEditingId(item.id)
                                                    setFormError("")
                                                    setActiveEditor("GALLERY")
                                                }}
                                                onDelete={() =>
                                                    contactManager.setDeleteTarget({
                                                        kind: "GALLERY",
                                                        id: item.id,
                                                        label: item.altText || "la imagen seleccionada",
                                                    })
                                                }
                                            />
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            ) : null}

            <p className="text-right text-xs text-alquimia-gray">
                Última actualización: {formatContactDate(contact.updatedAt)}
            </p>

            {activeEditor === "CHANNEL" ? (
                <ChannelEditorModal
                    draft={channelDraft}
                    setDraft={setChannelDraft}
                    editing={Boolean(editingId)}
                    error={formError}
                    isSaving={contactManager.isSaving}
                    onClose={closeEditor}
                    onSave={() => void handleSaveChannel()}
                />
            ) : null}
            {activeEditor === "SOCIAL" ? (
                <SocialEditorModal
                    draft={socialDraft}
                    setDraft={setSocialDraft}
                    editing={Boolean(editingId)}
                    error={formError}
                    isSaving={contactManager.isSaving}
                    onClose={closeEditor}
                    onSave={() => void handleSaveSocial()}
                />
            ) : null}
            {activeEditor === "LOCATION" ? (
                <LocationEditorModal
                    draft={locationDraft}
                    setDraft={setLocationDraft}
                    editing={Boolean(editingId)}
                    error={formError}
                    isSaving={contactManager.isSaving}
                    onClose={closeEditor}
                    onSave={() => void handleSaveLocation()}
                />
            ) : null}
            {activeEditor === "GALLERY" ? (
                <GalleryEditorModal
                    draft={galleryDraft}
                    setDraft={setGalleryDraft}
                    editing={Boolean(editingId)}
                    error={formError}
                    isSaving={contactManager.isSaving}
                    onClose={closeEditor}
                    onSave={() => void handleSaveGallery()}
                />
            ) : null}

            <ContactDeleteModal
                target={contactManager.deleteTarget}
                isSaving={contactManager.isSaving}
                onCancel={() => contactManager.setDeleteTarget(null)}
                onConfirm={() => void contactManager.confirmDelete()}
            />
            <ContactNoticeModal
                notice={contactManager.notice}
                onClose={contactManager.closeNotice}
            />
        </div>
    )
}
