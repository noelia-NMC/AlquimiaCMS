export interface ApiResponse<T> {
    success: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
}

export type ApiMaybeResponse<T> = ApiResponse<T> | T

export interface ApiTypeGroup {
    id?: string
    code?: string
    description?: string | null
}

export interface ApiCommonType {
    id?: string
    code?: string
    description?: string | null
    displayOrder?: number | string | null
    isActive?: boolean
}

export interface TypeGroup {
    id: string
    code: string
    description: string
}

export interface CommonType {
    id: string
    code: string
    description: string
    displayOrder: number
    isActive: boolean
}

export interface TypeGroupFormValues {
    code: string
    description: string
}

export interface CommonTypeFormValues {
    code: string
    description: string
    displayOrder: number
    isActive: boolean
}

export type ToastType = "success" | "error"

export interface ToastMessage {
    type: ToastType
    message: string
}