import axios from "axios"
import { useCallback, useEffect, useMemo, useState } from "react"
import {
    getStoreSettings,
    updateStoreSettings,
} from "../services/storeSettingsService"
import type {
    StoreSettings,
    StoreSettingsMessageState,
    StoreSettingsPayload,
} from "../types/storeSettings.types"

const initialForm: StoreSettingsPayload = {
    storeName: "",
    displayName: "",
    currencyCode: "BOB",
    timezone: "America/La_Paz",
    isOpen: true,
    acceptingOrders: true,
    openingTime: "08:00:00",
    closingTime: "22:00:00",
    estimatedPreparationMinutes: 15,
    minimumOrderAmount: 0,
    pickupEnabled: true,
    deliveryEnabled: false,
    qrTransferEnabled: false,
    cashOnPickupEnabled: false,
    cardEnabled: true,
    otherProviderEnabled: false,
    pickupLocationName: "",
    pickupLocationAddress: "",
    closedMessage: "La tienda está cerrada en este momento.",
    pausedOrdersMessage:
        "Los pedidos están pausados temporalmente.",
}

const initialMessageState: StoreSettingsMessageState = {
    isOpen: false,
    type: "success",
    title: "",
    message: "",
}

function normalizeTime(value: string) {
    if (!value) return ""
    return value.length === 5 ? `${value}:00` : value
}

function toForm(settings: StoreSettings): StoreSettingsPayload {
    return {
        storeName: settings.storeName ?? "",
        displayName: settings.displayName ?? "",
        currencyCode: settings.currencyCode ?? "BOB",
        timezone: settings.timezone ?? "America/La_Paz",
        isOpen: Boolean(settings.isOpen),
        acceptingOrders: Boolean(settings.acceptingOrders),
        openingTime: normalizeTime(settings.openingTime || "08:00:00"),
        closingTime: normalizeTime(settings.closingTime || "22:00:00"),
        estimatedPreparationMinutes:
            settings.estimatedPreparationMinutes ?? 15,
        minimumOrderAmount: settings.minimumOrderAmount ?? 0,
        pickupEnabled: Boolean(settings.pickupEnabled),
        deliveryEnabled: Boolean(settings.deliveryEnabled),
        qrTransferEnabled: false,
        cashOnPickupEnabled: false,
        cardEnabled: Boolean(settings.cardEnabled),
        otherProviderEnabled: false,
        pickupLocationName: settings.pickupLocationName ?? "",
        pickupLocationAddress: settings.pickupLocationAddress ?? "",
        closedMessage: settings.closedMessage ?? "",
        pausedOrdersMessage: settings.pausedOrdersMessage ?? "",
    }
}

function getErrorMessage(error: unknown, fallback: string) {
    if (axios.isAxiosError(error)) {
        const responseData = error.response?.data as
            | {
                  message?: string
                  errors?: Array<string | { message?: string }>
              }
            | undefined

        if (responseData?.message?.trim()) {
            return responseData.message
        }

        const firstError = responseData?.errors?.find((item) =>
            typeof item === "string"
                ? item.trim()
                : item.message?.trim(),
        )

        if (typeof firstError === "string") return firstError
        if (firstError?.message) return firstError.message

        if (!error.response) {
            return "No se pudo conectar con el servidor. Revisa tu conexión."
        }

        if (error.response.status === 403) {
            return "Tu cuenta no tiene permisos para administrar la configuración de la tienda."
        }
    }

    if (error instanceof Error && error.message.trim()) {
        return error.message
    }

    return fallback
}

function validateForm(form: StoreSettingsPayload) {
    if (!form.storeName.trim()) {
        return "Ingresa el nombre interno de la tienda."
    }

    if (!form.displayName.trim()) {
        return "Ingresa el nombre que verán los clientes."
    }

    if (!form.currencyCode.trim()) {
        return "Selecciona una moneda."
    }

    if (!form.timezone.trim()) {
        return "Selecciona una zona horaria."
    }

    if (!form.openingTime || !form.closingTime) {
        return "Configura la hora de apertura y cierre."
    }

    if (
        form.estimatedPreparationMinutes < 1 ||
        form.estimatedPreparationMinutes > 240
    ) {
        return "El tiempo estimado debe estar entre 1 y 240 minutos."
    }

    if (form.minimumOrderAmount < 0) {
        return "El monto mínimo no puede ser negativo."
    }

    if (!form.pickupEnabled && !form.deliveryEnabled) {
        return "Habilita al menos una modalidad de entrega."
    }

    if (
        !form.qrTransferEnabled &&
        !form.cashOnPickupEnabled &&
        !form.cardEnabled &&
        !form.otherProviderEnabled
    ) {
        return "Habilita al menos un método de pago."
    }

    if (form.pickupEnabled && !form.pickupLocationName.trim()) {
        return "Ingresa el nombre del punto de recojo."
    }

    if (form.pickupEnabled && !form.pickupLocationAddress.trim()) {
        return "Ingresa la dirección del punto de recojo."
    }

    if (!form.closedMessage.trim()) {
        return "Ingresa el mensaje que se mostrará cuando la tienda esté cerrada."
    }

    if (!form.pausedOrdersMessage.trim()) {
        return "Ingresa el mensaje para cuando los pedidos estén pausados."
    }

    return ""
}

export function useStoreSettings() {
    const [settings, setSettings] = useState<StoreSettings | null>(null)
    const [form, setForm] =
        useState<StoreSettingsPayload>(initialForm)
    const [initialSnapshot, setInitialSnapshot] =
        useState<StoreSettingsPayload>(initialForm)
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState("")
    const [messageState, setMessageState] =
        useState<StoreSettingsMessageState>(initialMessageState)

    const hasChanges = useMemo(
        () => JSON.stringify(form) !== JSON.stringify(initialSnapshot),
        [form, initialSnapshot],
    )

    const showMessage = useCallback(
        (
            type: StoreSettingsMessageState["type"],
            title: string,
            message: string,
        ) => {
            setMessageState({
                isOpen: true,
                type,
                title,
                message,
            })
        },
        [],
    )

    const closeMessage = useCallback(() => {
        setMessageState(initialMessageState)
    }, [])

    const loadSettings = useCallback(async (refresh = false) => {
        if (refresh) setIsRefreshing(true)
        else setIsLoading(true)

        setError("")

        try {
            const response = await getStoreSettings()
            const nextForm = toForm(response)

            setSettings(response)
            setForm(nextForm)
            setInitialSnapshot(nextForm)
        } catch (loadError) {
            setError(
                getErrorMessage(
                    loadError,
                    "No se pudo cargar la configuración de la tienda.",
                ),
            )
        } finally {
            setIsLoading(false)
            setIsRefreshing(false)
        }
    }, [])

    useEffect(() => {
        void loadSettings()
    }, [loadSettings])

    const updateField = useCallback(
        <Key extends keyof StoreSettingsPayload>(
            field: Key,
            value: StoreSettingsPayload[Key],
        ) => {
            setForm((current) => ({
                ...current,
                [field]: value,
            }))
        },
        [],
    )

    const resetChanges = useCallback(() => {
        setForm(initialSnapshot)
    }, [initialSnapshot])

    const saveSettings = useCallback(async () => {
        const validationMessage = validateForm(form)

        if (validationMessage) {
            showMessage(
                "error",
                "Revisa la configuración",
                validationMessage,
            )
            return
        }

        setIsSaving(true)

        try {
            const payload: StoreSettingsPayload = {
                ...form,
                qrTransferEnabled: false,
                cashOnPickupEnabled: false,
                otherProviderEnabled: false,
                storeName: form.storeName.trim(),
                displayName: form.displayName.trim(),
                currencyCode: form.currencyCode.trim().toUpperCase(),
                timezone: form.timezone.trim(),
                openingTime: normalizeTime(form.openingTime),
                closingTime: normalizeTime(form.closingTime),
                minimumOrderAmount: Number(form.minimumOrderAmount),
                estimatedPreparationMinutes: Number(
                    form.estimatedPreparationMinutes,
                ),
                pickupLocationName: form.pickupLocationName.trim(),
                pickupLocationAddress:
                    form.pickupLocationAddress.trim(),
                closedMessage: form.closedMessage.trim(),
                pausedOrdersMessage:
                    form.pausedOrdersMessage.trim(),
            }

            const response = await updateStoreSettings(payload)
            const nextForm = toForm(response)

            setSettings(response)
            setForm(nextForm)
            setInitialSnapshot(nextForm)
            showMessage(
                "success",
                "Configuración guardada",
                "Los parámetros de la tienda se actualizaron correctamente.",
            )
        } catch (saveError) {
            showMessage(
                "error",
                "No se pudo guardar",
                getErrorMessage(
                    saveError,
                    "Ocurrió un error al actualizar la configuración.",
                ),
            )
        } finally {
            setIsSaving(false)
        }
    }, [form, showMessage])

    return {
        settings,
        form,
        isLoading,
        isRefreshing,
        isSaving,
        error,
        hasChanges,
        messageState,
        loadSettings,
        updateField,
        resetChanges,
        saveSettings,
        closeMessage,
    }
}
