import axios from "axios"
import { useCallback, useEffect, useState } from "react"
import { getCustomers } from "../../customers/services/customersService"
import {
    getLoyaltySettings,
    getLoyaltyTiers,
    getLoyaltyTodaySummary,
    recalculateLoyaltyAccounts,
    updateLoyaltySettings,
    updateLoyaltyTier,
} from "../services/loyaltyService"
import type {
    LoyaltyErrorState,
    LoyaltyLoadingState,
    LoyaltyMessageType,
    LoyaltySection,
    LoyaltySettings,
    LoyaltySettingsPayload,
    LoyaltyTier,
    LoyaltyTierCounts,
    LoyaltyTierPayload,
    LoyaltyTodaySummary,
} from "../types/loyalty.types"

interface MessageState {
    isOpen: boolean
    type: LoyaltyMessageType
    title: string
    message: string
}

const initialMessageState: MessageState = {
    isOpen: false,
    type: "success",
    title: "",
    message: "",
}

const initialTierCounts: LoyaltyTierCounts = {
    BRONZE: 0,
    SILVER: 0,
    GOLD: 0,
    PLATINUM: 0,
}

const initialLoadingState: LoyaltyLoadingState = {
    summary: true,
    tiers: true,
    settings: true,
}

const initialErrorState: LoyaltyErrorState = {
    summary: "",
    tiers: "",
    settings: "",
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
            return "Tu cuenta no tiene permisos para administrar Loyalty."
        }
    }

    if (error instanceof Error && error.message.trim()) {
        return error.message
    }

    return fallback
}

export function useLoyaltyManagement() {
    const [activeSection, setActiveSection] =
        useState<LoyaltySection>("summary")
    const [settings, setSettings] =
        useState<LoyaltySettings | null>(null)
    const [tiers, setTiers] = useState<LoyaltyTier[]>([])
    const [todaySummary, setTodaySummary] =
        useState<LoyaltyTodaySummary | null>(null)
    const [totalCustomers, setTotalCustomers] = useState(0)
    const [tierCounts, setTierCounts] =
        useState<LoyaltyTierCounts>(initialTierCounts)
    const [loading, setLoading] =
        useState<LoyaltyLoadingState>(initialLoadingState)
    const [errors, setErrors] =
        useState<LoyaltyErrorState>(initialErrorState)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isSavingSettings, setIsSavingSettings] = useState(false)
    const [savingTierId, setSavingTierId] = useState<string | null>(
        null,
    )
    const [isRecalculating, setIsRecalculating] = useState(false)
    const [pendingRecalculation, setPendingRecalculation] =
        useState(false)
    const [messageState, setMessageState] =
        useState<MessageState>(initialMessageState)

    const showMessage = useCallback(
        (
            type: Exclude<LoyaltyMessageType, "confirm">,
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

    const loadSettings = useCallback(async () => {
        setLoading((current) => ({ ...current, settings: true }))
        setErrors((current) => ({ ...current, settings: "" }))

        try {
            const response = await getLoyaltySettings()
            setSettings(response)
        } catch (error) {
            setErrors((current) => ({
                ...current,
                settings: getErrorMessage(
                    error,
                    "No se pudo cargar la configuración de puntos.",
                ),
            }))
        } finally {
            setLoading((current) => ({
                ...current,
                settings: false,
            }))
        }
    }, [])

    const loadTiers = useCallback(async () => {
        setLoading((current) => ({ ...current, tiers: true }))
        setErrors((current) => ({ ...current, tiers: "" }))

        try {
            const response = await getLoyaltyTiers()
            setTiers(
                [...response.items].sort(
                    (firstTier, secondTier) =>
                        firstTier.sortOrder - secondTier.sortOrder,
                ),
            )
        } catch (error) {
            setErrors((current) => ({
                ...current,
                tiers: getErrorMessage(
                    error,
                    "No se pudieron cargar los niveles de Loyalty.",
                ),
            }))
        } finally {
            setLoading((current) => ({ ...current, tiers: false }))
        }
    }, [])

    const loadSummary = useCallback(async () => {
        setLoading((current) => ({ ...current, summary: true }))
        setErrors((current) => ({ ...current, summary: "" }))

        const results = await Promise.allSettled([
            getLoyaltyTodaySummary(),
            getCustomers({ page: 0, size: 1 }),
            getCustomers({ tierCode: "BRONZE", page: 0, size: 1 }),
            getCustomers({ tierCode: "SILVER", page: 0, size: 1 }),
            getCustomers({ tierCode: "GOLD", page: 0, size: 1 }),
            getCustomers({
                tierCode: "PLATINUM",
                page: 0,
                size: 1,
            }),
        ])

        const [
            todayResult,
            customersResult,
            bronzeResult,
            silverResult,
            goldResult,
            platinumResult,
        ] = results

        if (todayResult.status === "fulfilled") {
            setTodaySummary(todayResult.value)
        }

        if (customersResult.status === "fulfilled") {
            setTotalCustomers(customersResult.value.totalElements)
        }

        setTierCounts((current) => ({
            BRONZE:
                bronzeResult.status === "fulfilled"
                    ? bronzeResult.value.totalElements
                    : current.BRONZE ?? 0,
            SILVER:
                silverResult.status === "fulfilled"
                    ? silverResult.value.totalElements
                    : current.SILVER ?? 0,
            GOLD:
                goldResult.status === "fulfilled"
                    ? goldResult.value.totalElements
                    : current.GOLD ?? 0,
            PLATINUM:
                platinumResult.status === "fulfilled"
                    ? platinumResult.value.totalElements
                    : current.PLATINUM ?? 0,
        }))

        const rejectedResults = results.filter(
            (result) => result.status === "rejected",
        )

        if (rejectedResults.length > 0) {
            const firstRejected = rejectedResults[0]
            const reason =
                firstRejected.status === "rejected"
                    ? firstRejected.reason
                    : undefined

            setErrors((current) => ({
                ...current,
                summary: getErrorMessage(
                    reason,
                    rejectedResults.length === results.length
                        ? "No se pudo cargar el resumen de Loyalty."
                        : "Algunos datos del resumen no pudieron actualizarse.",
                ),
            }))
        }

        setLoading((current) => ({ ...current, summary: false }))
    }, [])

    const loadLoyalty = useCallback(async () => {
        setIsRefreshing(true)

        try {
            await Promise.all([
                loadSettings(),
                loadTiers(),
                loadSummary(),
            ])
        } finally {
            setIsRefreshing(false)
        }
    }, [loadSettings, loadSummary, loadTiers])

    useEffect(() => {
        void loadLoyalty()
    }, [loadLoyalty])

    async function saveSettings(payload: LoyaltySettingsPayload) {
        try {
            setIsSavingSettings(true)
            const response = await updateLoyaltySettings(payload)
            setSettings(response)
            setErrors((current) => ({ ...current, settings: "" }))
            showMessage(
                "success",
                "Configuración guardada",
                "La configuración de puntos por compra y canje se actualizó correctamente.",
            )
        } catch (error) {
            showMessage(
                "error",
                "No se pudo guardar",
                getErrorMessage(
                    error,
                    "No se pudo actualizar la configuración de puntos.",
                ),
            )
        } finally {
            setIsSavingSettings(false)
        }
    }

    function validateTier(
        tier: LoyaltyTier,
        payload: LoyaltyTierPayload,
    ) {
        if (!payload.name.trim()) {
            return "Escribe un nombre para el nivel."
        }

        if (
            !Number.isInteger(payload.minLifetimePoints) ||
            payload.minLifetimePoints < 0
        ) {
            return "Los puntos mínimos deben ser un número entero igual o mayor a cero."
        }

        const updatedTiers = tiers
            .map((currentTier) =>
                currentTier.id === tier.id
                    ? { ...currentTier, ...payload }
                    : currentTier,
            )
            .filter((currentTier) => currentTier.isActive)
            .sort(
                (firstTier, secondTier) =>
                    firstTier.sortOrder - secondTier.sortOrder,
            )

        const tierIndex = updatedTiers.findIndex(
            (currentTier) => currentTier.id === tier.id,
        )

        if (tierIndex === -1) return ""

        const previousTier = updatedTiers[tierIndex - 1]
        const nextTier = updatedTiers[tierIndex + 1]

        if (
            previousTier &&
            payload.minLifetimePoints <=
                previousTier.minLifetimePoints
        ) {
            return `Debe tener más puntos mínimos que ${previousTier.name}.`
        }

        if (
            nextTier &&
            payload.minLifetimePoints >= nextTier.minLifetimePoints
        ) {
            return `Debe tener menos puntos mínimos que ${nextTier.name}.`
        }

        return ""
    }

    async function saveTier(
        tier: LoyaltyTier,
        payload: LoyaltyTierPayload,
    ) {
        const normalizedPayload = {
            ...payload,
            name: payload.name.trim(),
        }
        const validationMessage = validateTier(
            tier,
            normalizedPayload,
        )

        if (validationMessage) {
            showMessage(
                "error",
                "Revisa el nivel",
                validationMessage,
            )
            return
        }

        try {
            setSavingTierId(tier.id)
            const response = await updateLoyaltyTier(
                tier.id,
                normalizedPayload,
            )

            setTiers((currentTiers) =>
                currentTiers
                    .map((currentTier) =>
                        currentTier.id === response.id
                            ? response
                            : currentTier,
                    )
                    .sort(
                        (firstTier, secondTier) =>
                            firstTier.sortOrder - secondTier.sortOrder,
                    ),
            )
            setErrors((current) => ({ ...current, tiers: "" }))

            showMessage(
                "success",
                "Nivel guardado",
                `${response.name} se actualizó correctamente. Recalcula los clientes cuando termines todos los cambios.`,
            )
        } catch (error) {
            showMessage(
                "error",
                "No se pudo guardar",
                getErrorMessage(
                    error,
                    "No se pudo actualizar el nivel.",
                ),
            )
        } finally {
            setSavingTierId(null)
        }
    }

    function requestRecalculation() {
        setPendingRecalculation(true)
        setMessageState({
            isOpen: true,
            type: "confirm",
            title: "Recalcular niveles",
            message:
                "Se revisarán todas las cuentas y se aplicarán los puntos mínimos que ya guardaste. Esta acción no modifica el saldo de los clientes.",
        })
    }

    async function recalculateAccounts() {
        try {
            setIsRecalculating(true)
            const result = await recalculateLoyaltyAccounts()
            await loadSummary()
            showMessage(
                "success",
                "Niveles actualizados",
                `Se revisaron ${result.processedAccounts.toLocaleString(
                    "es-BO",
                )} cuentas y ${result.updatedAccounts.toLocaleString(
                    "es-BO",
                )} cambiaron de nivel.`,
            )
        } catch (error) {
            showMessage(
                "error",
                "No se pudieron actualizar",
                getErrorMessage(
                    error,
                    "No se pudo recalcular el nivel de los clientes.",
                ),
            )
        } finally {
            setIsRecalculating(false)
        }
    }

    function closeMessage() {
        setPendingRecalculation(false)
        setMessageState(initialMessageState)
    }

    function confirmMessage() {
        if (!pendingRecalculation) return

        setPendingRecalculation(false)
        setMessageState(initialMessageState)
        void recalculateAccounts()
    }

    const isBusy =
        isRefreshing ||
        isSavingSettings ||
        Boolean(savingTierId) ||
        isRecalculating

    return {
        activeSection,
        setActiveSection,
        settings,
        tiers,
        todaySummary,
        totalCustomers,
        tierCounts,
        loading,
        errors,
        isRefreshing,
        isSavingSettings,
        savingTierId,
        isRecalculating,
        messageState,
        isBusy,
        loadLoyalty,
        loadSettings,
        loadTiers,
        loadSummary,
        saveSettings,
        saveTier,
        requestRecalculation,
        closeMessage,
        confirmMessage,
    }
}
