import { useEffect, useState } from "react"
import { LayoutTemplate, LoaderCircle, Save, X } from "lucide-react"
import {
    getProductSectionSettings,
    updateProductSectionSettings,
} from "../../services/productsService"
import type { ProductSectionSettingsPayload } from "../../types/product.types"

interface ProductSectionSettingsModalProps {
    isOpen: boolean
    onClose: () => void
    onNotice: (type: "success" | "error", message: string) => void
}

const emptySettings: ProductSectionSettingsPayload = {
    title: "",
    description: "",
    orderSection: 0,
}

function getErrorMessage(error: unknown) {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = error.response as {
            data?: { message?: string }
            status?: number
        }

        if (response.data?.message) {
            return response.data.message
        }

        if (response.status === 403) {
            return "No tienes permisos para configurar la sección de Productos."
        }
    }

    return error instanceof Error
        ? error.message
        : "No se pudo guardar la configuración."
}

export function ProductSectionSettingsModal({
    isOpen,
    onClose,
    onNotice,
}: ProductSectionSettingsModalProps) {
    const [settings, setSettings] =
        useState<ProductSectionSettingsPayload>(emptySettings)
    const [isLoading, setIsLoading] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState("")

    useEffect(() => {
        if (!isOpen) {
            return
        }

        let isMounted = true

        async function loadSettings() {
            setIsLoading(true)
            setError("")

            try {
                const response = await getProductSectionSettings()

                if (isMounted) {
                    setSettings({
                        title: response.title || "",
                        description: response.description || "",
                        orderSection: Number(response.orderSection ?? 0),
                    })
                }
            } catch (loadError) {
                if (isMounted) {
                    setError(getErrorMessage(loadError))
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        void loadSettings()

        return () => {
            isMounted = false
        }
    }, [isOpen])

    if (!isOpen) {
        return null
    }

    async function handleSave() {
        const title = settings.title.trim()

        if (!title) {
            setError("El título de la sección es obligatorio.")
            return
        }

        if (settings.description.length > 3000) {
            setError("La descripción no puede superar los 3000 caracteres.")
            return
        }

        if (!Number.isInteger(settings.orderSection) || settings.orderSection < 0) {
            setError("La posición debe ser un número entero igual o mayor a 0.")
            return
        }

        setIsSaving(true)
        setError("")

        try {
            await updateProductSectionSettings({
                title,
                description: settings.description,
                orderSection: settings.orderSection,
            })
            onClose()
            onNotice(
                "success",
                "Sección WEB de Productos actualizada correctamente.",
            )
        } catch (saveError) {
            setError(getErrorMessage(saveError))
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-alquimia-black/40 px-4 py-6">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-alquimia-white shadow-2xl">
                <div className="flex items-start justify-between border-b border-alquimia-border px-6 py-5">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-gold/10 text-alquimia-gold">
                            <LayoutTemplate size={19} />
                        </div>
                        <div>
                            <h2 className="text-[17px] font-semibold text-alquimia-black">
                                Sección WEB de Productos
                            </h2>
                            <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                                Configura el encabezado y la posición del bloque completo en la web.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-50"
                        aria-label="Cerrar"
                    >
                        <X size={17} />
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center gap-2 px-6 py-16 text-[13px] text-alquimia-muted">
                        <LoaderCircle size={17} className="animate-spin" />
                        Cargando configuración...
                    </div>
                ) : (
                    <div className="space-y-4 px-6 py-5">
                        {error && (
                            <div className="rounded-xl border border-alquimia-danger/20 bg-alquimia-danger/5 px-4 py-3 text-[12px] font-medium text-alquimia-danger">
                                {error}
                            </div>
                        )}

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Título de la sección*
                            </span>
                            <input
                                type="text"
                                maxLength={180}
                                value={settings.title}
                                onChange={(event) =>
                                    setSettings((current) => ({
                                        ...current,
                                        title: event.target.value,
                                    }))
                                }
                                placeholder="NUESTROS PRODUCTOS"
                                className="mt-2 h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Descripción
                            </span>
                            <textarea
                                rows={4}
                                maxLength={3000}
                                value={settings.description}
                                onChange={(event) =>
                                    setSettings((current) => ({
                                        ...current,
                                        description: event.target.value,
                                    }))
                                }
                                placeholder="Descubre nuestra selección de productos."
                                className="mt-2 w-full resize-y rounded-xl border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                        </label>

                        <label className="block sm:max-w-[220px]">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Posición del bloque*
                            </span>
                            <input
                                type="number"
                                min={0}
                                step={1}
                                value={settings.orderSection}
                                onChange={(event) =>
                                    setSettings((current) => ({
                                        ...current,
                                        orderSection: Number(event.target.value),
                                    }))
                                }
                                className="mt-2 h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                            />
                            <span className="mt-1 block text-[11px] leading-4 text-alquimia-muted">
                                Ordena toda la sección. No cambia el orden individual de los productos.
                            </span>
                        </label>
                    </div>
                )}

                <div className="flex justify-end gap-3 border-t border-alquimia-border px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        className="h-10 rounded-xl border border-alquimia-border px-5 text-[12px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={() => void handleSave()}
                        disabled={isLoading || isSaving}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-alquimia-black px-5 text-[12px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSaving ? (
                            <LoaderCircle size={14} className="animate-spin" />
                        ) : (
                            <Save size={14} />
                        )}
                        {isSaving ? "Guardando..." : "Guardar"}
                    </button>
                </div>
            </div>
        </div>
    )
}
