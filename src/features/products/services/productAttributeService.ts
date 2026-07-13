import { apiClient } from "../../../services/apiClient"

interface ApiResponse<T> {
    success: boolean
    code: string
    message: string
    data: T
    timestamp: string
}

export type ProductAttributeInputType = "TEXT" | "NUMBER" | "BOOLEAN" | "DATE" | "JSON"

export interface ProductAttributeRecord {
    id: string
    productId: string
    code: string
    label: string
    groupCode: string
    inputType: ProductAttributeInputType
    value: string
    unit: string
    isVisible: boolean
    isFilterable: boolean
    displayOrder: number
    translations: Array<{
        id: string
        languageId: string
        languageCode: string
        label: string
        valueText: string
        unit: string
        createdAt: string
        updatedAt: string
    }>
    createdAt: string
    createdBy: string
    updatedAt: string
    updatedBy: string
}

export interface ProductAttributePayload {
    code: string
    label: string
    groupCode: string
    inputType: ProductAttributeInputType
    valueText: string
    valueNumber: number | null
    valueBoolean: boolean
    valueDate: string
    valueJson: string
    unit: string
    isVisible: boolean
    isFilterable: boolean
    displayOrder: number
}

export function createEmptyAttributePayload(): ProductAttributePayload {
    return {
        code: "",
        label: "",
        groupCode: "COFFEE_PROFILE",
        inputType: "TEXT",
        valueText: "",
        valueNumber: null,
        valueBoolean: false,
        valueDate: "",
        valueJson: "",
        unit: "",
        isVisible: true,
        isFilterable: false,
        displayOrder: 0,
    }
}

function cleanText(value?: string | null) {
    const cleaned = String(value ?? "").trim()
    return cleaned === "-" ? "" : cleaned
}

function createAttributeRequest(payload: ProductAttributePayload) {
    const request: Record<string, unknown> = {
        code: cleanText(payload.code).toUpperCase(),
        label: cleanText(payload.label),
        groupCode: cleanText(payload.groupCode).toUpperCase(),
        inputType: payload.inputType,
        unit: cleanText(payload.unit),
        isVisible: Boolean(payload.isVisible),
        isFilterable: Boolean(payload.isFilterable),
        displayOrder: Number(payload.displayOrder ?? 0),
    }

    if (payload.inputType === "TEXT") {
        request.valueText = cleanText(payload.valueText)
    }

    if (payload.inputType === "NUMBER") {
        request.valueNumber =
            payload.valueNumber === null || Number.isNaN(Number(payload.valueNumber))
                ? 0
                : Number(payload.valueNumber)
    }

    if (payload.inputType === "BOOLEAN") {
        request.valueBoolean = Boolean(payload.valueBoolean)
    }

    if (payload.inputType === "DATE") {
        request.valueDate = cleanText(payload.valueDate)
    }

    if (payload.inputType === "JSON") {
        request.valueJson = cleanText(payload.valueJson)
    }

    return request
}

export async function getProductAttributes(productId: string) {
    const response = await apiClient.get<ApiResponse<ProductAttributeRecord[]>>(
        `/api/v1/cms/products/${productId}/attributes`,
    )

    return response.data.data
}

export async function createProductAttribute(
    productId: string,
    payload: ProductAttributePayload,
) {
    const response = await apiClient.post<ApiResponse<ProductAttributeRecord>>(
        `/api/v1/cms/products/${productId}/attributes`,
        createAttributeRequest(payload),
    )

    return response.data.data
}

export async function updateProductAttribute(
    productId: string,
    attributeId: string,
    payload: ProductAttributePayload,
) {
    const response = await apiClient.put<ApiResponse<ProductAttributeRecord>>(
        `/api/v1/cms/products/${productId}/attributes/${attributeId}`,
        createAttributeRequest(payload),
    )

    return response.data.data
}

export async function deleteProductAttribute(productId: string, attributeId: string) {
    await apiClient.delete(`/api/v1/cms/products/${productId}/attributes/${attributeId}`)
}