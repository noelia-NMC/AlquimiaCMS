import {
    AlertTriangle,
    Building2,
    Clock3,
    MapPin,
    MapPinned,
    MessageSquareText,
    PackageCheck,
    RefreshCw,
    RotateCcw,
    Save,
    Settings2,
    ShoppingBag,
    Store,
    WalletCards,
} from "lucide-react"
import { useState, type ReactNode } from "react"
import { useSearchParams } from "react-router"
import { SiteContactPage } from "../../site-contact/pages/SiteContactPage"
import { StoreLocationMapModal } from "../components/StoreLocationMapModal"
import { StoreSettingsMessageModal } from "../components/StoreSettingsMessageModal"
import { StoreSettingsToggle } from "../components/StoreSettingsToggle"
import { useStoreSettings } from "../hooks/useStoreSettings"

const inputClassName =
    "h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-3.5 text-sm text-alquimia-black outline-none transition placeholder:text-alquimia-gray/70 focus:border-alquimia-black focus:ring-2 focus:ring-alquimia-black/10 disabled:cursor-not-allowed disabled:bg-alquimia-soft"

const textareaClassName =
    "min-h-28 w-full resize-y rounded-xl border border-alquimia-border bg-alquimia-white px-3.5 py-3 text-sm leading-6 text-alquimia-black outline-none transition placeholder:text-alquimia-gray/70 focus:border-alquimia-black focus:ring-2 focus:ring-alquimia-black/10 disabled:cursor-not-allowed disabled:bg-alquimia-soft"

function toTimeInput(value: string) {
    return value?.slice(0, 5) ?? ""
}

function formatServerTime(value?: string) {
    if (!value) return "Sin información"

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value

    return new Intl.DateTimeFormat("es-BO", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date)
}

function SettingsSection({
    icon: Icon,
    title,
    description,
    children,
}: {
    icon: typeof Store
    title: string
    description: string
    children: ReactNode
}) {
    return (
        <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-[0_8px_24px_rgba(0,0,0,0.035)]">
            <header className="flex items-start gap-3 border-b border-alquimia-border px-5 py-4 sm:px-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-gold/10 text-alquimia-gold">
                    <Icon className="h-[18px] w-[18px]" />
                </div>
                <div>
                    <h2 className="text-lg font-semibold text-alquimia-black">
                        {title}
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-alquimia-gray">
                        {description}
                    </p>
                </div>
            </header>
            <div className="p-5 sm:p-6">{children}</div>
        </section>
    )
}

function FieldLabel({
    label,
    help,
    children,
}: {
    label: string
    help?: string
    children: ReactNode
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-medium text-alquimia-black">
                {label}
            </span>
            {children}
            {help ? (
                <span className="mt-2 block text-xs leading-5 text-alquimia-gray">
                    {help}
                </span>
            ) : null}
        </label>
    )
}

function StoreSettingsPage() {
    const store = useStoreSettings()
    const [isMapOpen, setIsMapOpen] = useState(false)
    const disabled = store.isLoading || store.isSaving

    if (store.isLoading) {
        return (
            <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-white">
                <div className="text-center">
                    <RefreshCw className="mx-auto h-7 w-7 animate-spin text-alquimia-gold" />
                    <p className="mt-4 text-sm text-alquimia-gray">
                        Cargando configuración de la tienda...
                    </p>
                </div>
            </div>
        )
    }

    if (store.error && !store.settings) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-7 text-center">
                <AlertTriangle className="mx-auto h-8 w-8 text-red-600" />
                <h1 className="mt-4 text-xl font-semibold text-alquimia-black">
                    No se pudo cargar The Alchemist
                </h1>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-alquimia-gray">
                    {store.error}
                </p>
                <button
                    type="button"
                    onClick={() => void store.loadSettings()}
                    className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    <RefreshCw className="h-4 w-4" />
                    Reintentar
                </button>
            </div>
        )
    }

    const statusLabel = store.settings?.canPlaceOrders
        ? "Disponible para pedidos"
        : store.form.isOpen
          ? "Pedidos no disponibles"
          : "Tienda cerrada"

    const statusClassName = store.settings?.canPlaceOrders
        ? "bg-emerald-100 text-emerald-700"
        : "bg-amber-100 text-amber-700"

    return (
        <div className="space-y-6 overflow-hidden pb-8">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="mb-3 text-sm text-alquimia-gray">
                        Alquimia CMS / Configuración empresarial
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight text-alquimia-black">
                        The Alchemist
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-alquimia-gray">
                        Administra la disponibilidad, los horarios, los mensajes y
                        las opciones de compra desde un solo lugar.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void store.loadSettings(true)}
                    disabled={store.isRefreshing || store.isSaving}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${
                            store.isRefreshing ? "animate-spin" : ""
                        }`}
                    />
                    Actualizar
                </button>
            </section>

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-[0_8px_22px_rgba(0,0,0,0.035)]">
                    <div className="flex items-center justify-between gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-gold/10 text-alquimia-gold">
                            <Store className="h-5 w-5" />
                        </span>
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClassName}`}
                        >
                            {statusLabel}
                        </span>
                    </div>
                    <p className="mt-5 text-sm font-medium text-alquimia-gray">
                        Estado actual
                    </p>
                    <p className="mt-1 text-lg font-semibold text-alquimia-black">
                        {store.settings?.canPlaceOrders
                            ? "Operación normal"
                            : store.settings?.unavailableMessage ||
                              "No se reciben pedidos"}
                    </p>
                </div>

                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-[0_8px_22px_rgba(0,0,0,0.035)]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                        <Clock3 className="h-5 w-5" />
                    </span>
                    <p className="mt-5 text-sm font-medium text-alquimia-gray">
                        Horario configurado
                    </p>
                    <p className="mt-1 text-lg font-semibold text-alquimia-black">
                        {toTimeInput(store.form.openingTime)} — {" "}
                        {toTimeInput(store.form.closingTime)}
                    </p>
                </div>

                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-[0_8px_22px_rgba(0,0,0,0.035)]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                        <ShoppingBag className="h-5 w-5" />
                    </span>
                    <p className="mt-5 text-sm font-medium text-alquimia-gray">
                        Preparación estimada
                    </p>
                    <p className="mt-1 text-lg font-semibold text-alquimia-black">
                        {store.form.estimatedPreparationMinutes} minutos
                    </p>
                </div>

                <div className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-[0_8px_22px_rgba(0,0,0,0.035)]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                        <Settings2 className="h-5 w-5" />
                    </span>
                    <p className="mt-5 text-sm font-medium text-alquimia-gray">
                        Hora del servidor
                    </p>
                    <p className="mt-1 text-sm font-semibold leading-6 text-alquimia-black">
                        {formatServerTime(store.settings?.serverTime)}
                    </p>
                </div>
            </section>

            {store.error ? (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{store.error}</span>
                </div>
            ) : null}

            <div className="grid gap-6 xl:grid-cols-2">
                <SettingsSection
                    icon={Building2}
                    title="Información general"
                    description="Datos base que identifican a la tienda en el CMS, la web y la aplicación."
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FieldLabel label="Nombre interno">
                            <input
                                type="text"
                                value={store.form.storeName}
                                disabled={disabled}
                                maxLength={180}
                                onChange={(event) =>
                                    store.updateField(
                                        "storeName",
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                                placeholder="Alquimia Coffee Lab"
                            />
                        </FieldLabel>

                        <FieldLabel
                            label="Nombre visible"
                            help="Este nombre puede mostrarse a los clientes."
                        >
                            <input
                                type="text"
                                value={store.form.displayName}
                                disabled={disabled}
                                maxLength={180}
                                onChange={(event) =>
                                    store.updateField(
                                        "displayName",
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                                placeholder="Alquimia Coffee Lab"
                            />
                        </FieldLabel>

                        <FieldLabel label="Moneda">
                            <select
                                value={store.form.currencyCode}
                                disabled={disabled}
                                onChange={(event) =>
                                    store.updateField(
                                        "currencyCode",
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                            >
                                <option value="BOB">BOB — Bolivianos</option>
                                <option value="USD">USD — Dólares</option>
                            </select>
                        </FieldLabel>

                        <FieldLabel
                            label="Zona horaria"
                            help="Bolivia utiliza America/La_Paz (UTC-04:00)."
                        >
                            <select
                                value={store.form.timezone}
                                disabled={disabled}
                                onChange={(event) =>
                                    store.updateField(
                                        "timezone",
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                            >
                                <option value="America/La_Paz">
                                    America/La_Paz — UTC-04:00
                                </option>
                                <option value="America/Lima">
                                    America/Lima — UTC-05:00
                                </option>
                                <option value="America/Santiago">
                                    America/Santiago
                                </option>
                                <option value="UTC">UTC</option>
                            </select>
                        </FieldLabel>
                    </div>
                </SettingsSection>

                <SettingsSection
                    icon={Store}
                    title="Estado operativo"
                    description="Controla si la tienda está abierta y si puede recibir pedidos en este momento."
                >
                    <div className="space-y-4">
                        <StoreSettingsToggle
                            title="Tienda abierta"
                            description="Desactívalo para cerrar la operación general de la tienda."
                            checked={store.form.isOpen}
                            disabled={disabled}
                            onChange={(checked) =>
                                store.updateField("isOpen", checked)
                            }
                        />
                        <StoreSettingsToggle
                            title="Aceptar pedidos"
                            description="Permite pausar nuevas compras sin marcar la tienda como cerrada."
                            checked={store.form.acceptingOrders}
                            disabled={disabled || !store.form.isOpen}
                            onChange={(checked) =>
                                store.updateField(
                                    "acceptingOrders",
                                    checked,
                                )
                            }
                        />

                    </div>
                </SettingsSection>

                <SettingsSection
                    icon={Clock3}
                    title="Horario de atención"
                    description="Define el horario general utilizado para habilitar o bloquear pedidos."
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FieldLabel label="Hora de apertura">
                            <input
                                type="time"
                                value={toTimeInput(store.form.openingTime)}
                                disabled={disabled}
                                onChange={(event) =>
                                    store.updateField(
                                        "openingTime",
                                        `${event.target.value}:00`,
                                    )
                                }
                                className={inputClassName}
                            />
                        </FieldLabel>

                        <FieldLabel label="Hora de cierre">
                            <input
                                type="time"
                                value={toTimeInput(store.form.closingTime)}
                                disabled={disabled}
                                onChange={(event) =>
                                    store.updateField(
                                        "closingTime",
                                        `${event.target.value}:00`,
                                    )
                                }
                                className={inputClassName}
                            />
                        </FieldLabel>
                    </div>

                </SettingsSection>

                <SettingsSection
                    icon={PackageCheck}
                    title="Parámetros de pedidos"
                    description="Configura el tiempo estimado y el monto mínimo requerido para realizar una compra."
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FieldLabel
                            label="Preparación estimada"
                            help="Valor permitido: de 1 a 240 minutos."
                        >
                            <div className="relative">
                                <input
                                    type="number"
                                    min={1}
                                    max={240}
                                    value={
                                        store.form
                                            .estimatedPreparationMinutes
                                    }
                                    disabled={disabled}
                                    onChange={(event) =>
                                        store.updateField(
                                            "estimatedPreparationMinutes",
                                            Number(event.target.value),
                                        )
                                    }
                                    className={`${inputClassName} pr-20`}
                                />
                                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-alquimia-gray">
                                    minutos
                                </span>
                            </div>
                        </FieldLabel>

                        <FieldLabel
                            label="Monto mínimo"
                            help="Usa 0 si no existe un pedido mínimo."
                        >
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-alquimia-gray">
                                    Bs
                                </span>
                                <input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={store.form.minimumOrderAmount}
                                    disabled={disabled}
                                    onChange={(event) =>
                                        store.updateField(
                                            "minimumOrderAmount",
                                            Number(event.target.value),
                                        )
                                    }
                                    className={`${inputClassName} pl-9`}
                                />
                            </div>
                        </FieldLabel>
                    </div>
                </SettingsSection>

                <SettingsSection
                    icon={MessageSquareText}
                    title="Mensajes automáticos"
                    description="Textos que verán los clientes cuando el checkout no esté disponible."
                >
                    <div className="space-y-5">
                        <FieldLabel
                            label="Mensaje de tienda cerrada"
                            help={`${store.form.closedMessage.length}/500 caracteres`}
                        >
                            <textarea
                                value={store.form.closedMessage}
                                disabled={disabled}
                                maxLength={500}
                                onChange={(event) =>
                                    store.updateField(
                                        "closedMessage",
                                        event.target.value,
                                    )
                                }
                                className={textareaClassName}
                                placeholder="La tienda está cerrada en este momento."
                            />
                        </FieldLabel>

                        <FieldLabel
                            label="Mensaje de pedidos pausados"
                            help={`${store.form.pausedOrdersMessage.length}/500 caracteres`}
                        >
                            <textarea
                                value={store.form.pausedOrdersMessage}
                                disabled={disabled}
                                maxLength={500}
                                onChange={(event) =>
                                    store.updateField(
                                        "pausedOrdersMessage",
                                        event.target.value,
                                    )
                                }
                                className={textareaClassName}
                                placeholder="Los pedidos están pausados temporalmente."
                            />
                        </FieldLabel>
                    </div>
                </SettingsSection>

                <SettingsSection
                    icon={MapPin}
                    title="Entrega y ubicación"
                    description="Administra las modalidades disponibles y la información del punto de recojo."
                >
                    <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <StoreSettingsToggle
                                title="Recojo en tienda"
                                description="Permite seleccionar pickup al finalizar la compra."
                                checked={store.form.pickupEnabled}
                                disabled={disabled}
                                onChange={(checked) =>
                                    store.updateField(
                                        "pickupEnabled",
                                        checked,
                                    )
                                }
                            />
                            <StoreSettingsToggle
                                title="Delivery"
                                description="Permite solicitar entrega a domicilio."
                                checked={store.form.deliveryEnabled}
                                disabled={disabled}
                                onChange={(checked) =>
                                    store.updateField(
                                        "deliveryEnabled",
                                        checked,
                                    )
                                }
                            />
                        </div>

                        <div className="grid gap-5 pt-1 sm:grid-cols-2">
                            <FieldLabel label="Nombre del punto de recojo">
                                <input
                                    type="text"
                                    value={store.form.pickupLocationName}
                                    disabled={disabled}
                                    maxLength={180}
                                    onChange={(event) =>
                                        store.updateField(
                                            "pickupLocationName",
                                            event.target.value,
                                        )
                                    }
                                    className={inputClassName}
                                    placeholder="Alquimia Coffee Lab"
                                />
                            </FieldLabel>

                            <FieldLabel label="Dirección">
                                <input
                                    type="text"
                                    value={
                                        store.form.pickupLocationAddress
                                    }
                                    disabled={disabled}
                                    maxLength={300}
                                    onChange={(event) =>
                                        store.updateField(
                                            "pickupLocationAddress",
                                            event.target.value,
                                        )
                                    }
                                    className={inputClassName}
                                    placeholder="Santa Cruz de la Sierra, Bolivia"
                                />
                            </FieldLabel>
                        </div>

                        <div className="flex flex-col gap-3 rounded-2xl border border-alquimia-border bg-alquimia-soft/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-start gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-white text-alquimia-gold shadow-sm">
                                    <MapPinned className="h-5 w-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-alquimia-black">
                                        Vista previa de la ubicación
                                    </p>
                                    <p className="mt-1 truncate text-xs leading-5 text-alquimia-gray sm:max-w-md">
                                        {store.form.pickupLocationAddress.trim() ||
                                            "Escribe una dirección para visualizarla en el mapa."}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsMapOpen(true)}
                                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-medium text-alquimia-black transition hover:border-alquimia-black/20 hover:bg-alquimia-white/70"
                            >
                                <MapPin className="h-4 w-4" />
                                Ver en el mapa
                            </button>
                        </div>
                    </div>
                </SettingsSection>

                <div className="xl:col-span-2">
                    <SettingsSection
                        icon={WalletCards}
                        title="Métodos de pago"
                        description="Selecciona las opciones disponibles para completar una compra."
                    >
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            <StoreSettingsToggle
                                title="QR o transferencia"
                                description="Pago mediante QR bancario o transferencia."
                                checked={false}
                                disabled
                                onChange={() => undefined}
                            />
                            <StoreSettingsToggle
                                title="Efectivo al recoger"
                                description="Pago presencial al retirar el pedido."
                                checked={false}
                                disabled
                                onChange={() => undefined}
                            />
                            <StoreSettingsToggle
                                title="Tarjeta (Stripe)"
                                description="Pago con tarjeta mediante el proveedor configurado."
                                checked={store.form.cardEnabled}
                                disabled={disabled}
                                onChange={(checked) =>
                                    store.updateField(
                                        "cardEnabled",
                                        checked,
                                    )
                                }
                            />
                            <StoreSettingsToggle
                                title="Otro proveedor"
                                description="Habilita una pasarela o alternativa adicional."
                                checked={false}
                                disabled
                                onChange={() => undefined}
                            />
                        </div>

                    </SettingsSection>
                </div>
            </div>

            <div className="sticky bottom-4 z-30 rounded-2xl border border-alquimia-border bg-alquimia-white/95 px-4 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.10)] backdrop-blur sm:px-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-alquimia-black">
                            {store.hasChanges
                                ? "Tienes cambios sin guardar"
                                : "Configuración actualizada"}
                        </p>
                        <p className="mt-0.5 text-xs text-alquimia-gray">
                            {store.hasChanges
                                ? "Guarda para aplicar la nueva configuración."
                                : "No existen modificaciones pendientes."}
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={store.resetChanges}
                            disabled={!store.hasChanges || store.isSaving}
                            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Descartar
                        </button>
                        <button
                            type="button"
                            onClick={() => void store.saveSettings()}
                            disabled={!store.hasChanges || store.isSaving}
                            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                        >
                            {store.isSaving ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                            ) : (
                                <Save className="h-4 w-4" />
                            )}
                            {store.isSaving
                                ? "Guardando..."
                                : "Guardar cambios"}
                        </button>
                    </div>
                </div>
            </div>

            <StoreLocationMapModal
                isOpen={isMapOpen}
                locationName={store.form.pickupLocationName}
                address={store.form.pickupLocationAddress}
                onClose={() => setIsMapOpen(false)}
            />

            <StoreSettingsMessageModal
                isOpen={store.messageState.isOpen}
                type={store.messageState.type}
                title={store.messageState.title}
                message={store.messageState.message}
                onClose={store.closeMessage}
            />
        </div>
    )
}

export function TheAlchemistPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const activeTab = searchParams.get("tab") === "contact" ? "contact" : "store"

    function selectTab(tab: "store" | "contact") {
        if (tab === "contact") {
            setSearchParams({ tab: "contact" })
            return
        }

        setSearchParams({})
    }

    return (
        <div className="space-y-5">
            <nav className="rounded-2xl border border-alquimia-border bg-alquimia-white p-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.025)]">
                <div className="grid gap-1 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => selectTab("store")}
                        className={`flex min-h-14 items-center gap-3 rounded-xl px-4 text-left transition ${
                            activeTab === "store"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-gray hover:bg-alquimia-soft hover:text-alquimia-black"
                        }`}
                    >
                        <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                activeTab === "store"
                                    ? "bg-alquimia-white/10"
                                    : "bg-alquimia-soft"
                            }`}
                        >
                            <Settings2 className="h-4 w-4" />
                        </span>
                        <span>
                            <span className="block text-sm font-semibold">
                                Configuración de tienda
                            </span>
                            <span
                                className={`mt-0.5 block text-xs ${
                                    activeTab === "store"
                                        ? "text-alquimia-white/65"
                                        : "text-alquimia-gray"
                                }`}
                            >
                                Horarios, pedidos, mensajes y pagos
                            </span>
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => selectTab("contact")}
                        className={`flex min-h-14 items-center gap-3 rounded-xl px-4 text-left transition ${
                            activeTab === "contact"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-gray hover:bg-alquimia-soft hover:text-alquimia-black"
                        }`}
                    >
                        <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                activeTab === "contact"
                                    ? "bg-alquimia-white/10"
                                    : "bg-alquimia-soft"
                            }`}
                        >
                            <MessageSquareText className="h-4 w-4" />
                        </span>
                        <span>
                            <span className="block text-sm font-semibold">
                                Contacto WEB
                            </span>
                            <span
                                className={`mt-0.5 block text-xs ${
                                    activeTab === "contact"
                                        ? "text-alquimia-white/65"
                                        : "text-alquimia-gray"
                                }`}
                            >
                                Canales, redes, ubicaciones y galería
                            </span>
                        </span>
                    </button>
                </div>
            </nav>

            {activeTab === "contact" ? <SiteContactPage /> : <StoreSettingsPage />}
        </div>
    )
}
