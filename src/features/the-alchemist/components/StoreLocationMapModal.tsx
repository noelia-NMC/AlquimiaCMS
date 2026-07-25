import { ExternalLink, MapPin, X } from "lucide-react"
import { useEffect, useMemo } from "react"

interface StoreLocationMapModalProps {
    isOpen: boolean
    locationName: string
    address: string
    onClose: () => void
}

export function StoreLocationMapModal({
    isOpen,
    locationName,
    address,
    onClose,
}: StoreLocationMapModalProps) {
    const normalizedAddress = address.trim()
    const normalizedLocationName = locationName.trim()

    const searchQuery = useMemo(() => {
        return [normalizedLocationName, normalizedAddress]
            .filter(Boolean)
            .join(", ")
    }, [normalizedAddress, normalizedLocationName])

    const embedUrl = useMemo(() => {
        if (!searchQuery) return ""

        return `https://www.google.com/maps?q=${encodeURIComponent(
            searchQuery,
        )}&output=embed`
    }, [searchQuery])

    const mapsUrl = useMemo(() => {
        if (!searchQuery) return ""

        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            searchQuery,
        )}`
    }, [searchQuery])

    useEffect(() => {
        if (!isOpen) return

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") onClose()
        }

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [isOpen, onClose])

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-alquimia-black/45 px-4 py-6 backdrop-blur-[2px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="store-location-map-title"
                className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-alquimia-border bg-alquimia-white shadow-[0_24px_80px_rgba(0,0,0,0.22)]"
            >
                <header className="flex items-start justify-between gap-4 border-b border-alquimia-border px-5 py-4 sm:px-6 sm:py-5">
                    <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-alquimia-gold/10 text-alquimia-gold">
                            <MapPin className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <h2
                                id="store-location-map-title"
                                className="text-lg font-semibold text-alquimia-black sm:text-xl"
                            >
                                Ubicación del punto de recojo
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-alquimia-gray">
                                Vista previa de la dirección registrada.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar mapa"
                        className="rounded-xl p-2 text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="overflow-y-auto p-5 sm:p-6">
                    {embedUrl ? (
                        <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-soft">
                            <iframe
                                title="Mapa del punto de recojo"
                                src={embedUrl}
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="h-[340px] w-full border-0 sm:h-[420px]"
                            />
                        </div>
                    ) : (
                        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-alquimia-border bg-alquimia-soft px-6 text-center">
                            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-alquimia-white text-alquimia-gold shadow-sm">
                                <MapPin className="h-6 w-6" />
                            </span>
                            <h3 className="mt-4 text-base font-semibold text-alquimia-black">
                                Agrega una dirección
                            </h3>
                            <p className="mt-2 max-w-md text-sm leading-6 text-alquimia-gray">
                                Escribe la dirección del punto de recojo para ver
                                su ubicación en el mapa.
                            </p>
                        </div>
                    )}

                    <div className="mt-5 rounded-2xl border border-alquimia-border bg-alquimia-soft/70 p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-alquimia-white text-alquimia-gold">
                                <MapPin className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <p className="font-semibold text-alquimia-black">
                                    {normalizedLocationName ||
                                        "Punto de recojo"}
                                </p>
                                <p className="mt-1 break-words text-sm leading-6 text-alquimia-gray">
                                    {normalizedAddress ||
                                        "Todavía no se registró una dirección."}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <footer className="flex flex-col-reverse gap-3 border-t border-alquimia-border px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white px-5 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        Cerrar
                    </button>
                    <a
                        href={mapsUrl || undefined}
                        target="_blank"
                        rel="noreferrer"
                        aria-disabled={!mapsUrl}
                        onClick={(event) => {
                            if (!mapsUrl) event.preventDefault()
                        }}
                        className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium transition ${
                            mapsUrl
                                ? "bg-alquimia-black text-alquimia-white hover:bg-alquimia-black/90"
                                : "cursor-not-allowed bg-alquimia-black/40 text-alquimia-white"
                        }`}
                    >
                        <ExternalLink className="h-4 w-4" />
                        Abrir en Google Maps
                    </a>
                </footer>
            </section>
        </div>
    )
}
