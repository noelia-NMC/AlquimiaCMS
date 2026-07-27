export interface StoreSettings {
    id: string
    code: string
    storeName: string
    displayName: string
    currencyCode: string
    timezone: string
    isOpen: boolean
    acceptingOrders: boolean
    openingTime: string
    closingTime: string
    withinBusinessHours: boolean
    canPlaceOrders: boolean
    unavailableReason: string | null
    unavailableMessage: string | null
    estimatedPreparationMinutes: number
    minimumOrderAmount: number
    pickupEnabled: boolean
    deliveryEnabled: boolean
    qrTransferEnabled: boolean
    cashOnPickupEnabled: boolean
    cardEnabled: boolean
    otherProviderEnabled: boolean
    availableFulfillmentTypes: string[]
    availablePaymentMethods: string[]
    pickupLocationName: string
    pickupLocationAddress: string
    closedMessage: string
    pausedOrdersMessage: string
    serverTime: string
    createdAt: string
    updatedAt: string
}

export interface StoreSettingsPayload {
    storeName: string
    displayName: string
    currencyCode: string
    timezone: string
    isOpen: boolean
    acceptingOrders: boolean
    openingTime: string
    closingTime: string
    estimatedPreparationMinutes: number
    minimumOrderAmount: number
    pickupEnabled: boolean
    deliveryEnabled: boolean
    qrTransferEnabled: boolean
    cashOnPickupEnabled: boolean
    cardEnabled: boolean
    otherProviderEnabled: boolean
    pickupLocationName: string
    pickupLocationAddress: string
    closedMessage: string
    pausedOrdersMessage: string
}

export type StoreSettingsMessageType = "success" | "error"

export interface StoreSettingsMessageState {
    isOpen: boolean
    type: StoreSettingsMessageType
    title: string
    message: string
}
