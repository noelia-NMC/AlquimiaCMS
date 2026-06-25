import { apiClient } from "../../../services/apiClient"
import type {
    ApiBuilderMedia,
    ApiMaybeResponse,
    BuilderMedia,
    MediaFormValues,
    OwnerPayload,
} from "../types/section.types"
import { removeEmptyValues, unwrapApiData } from "../utils/apiHelpers"
import { mapApiMedia } from "../utils/sectionMappers"

export interface UploadMediaPayload extends OwnerPayload {
    file: File
    altText: string
    caption: string
    imageRoleId?: string
    displayOrder: number
}

export interface UpdateMediaPayload {
    url: string
    altText: string
    caption: string
    imageRoleId?: string
    displayOrder: number
}

export function createEmptyMediaFormValues(): MediaFormValues {
    return {
        file: null,
        url: "",
        altText: "",
        caption: "",
        imageRoleId: "",
        displayOrder: 1,
    }
}

export function createUploadMediaPayloadFromForm(
    values: MediaFormValues,
    owner: OwnerPayload,
): UploadMediaPayload | null {
    if (!values.file) {
        return null
    }

    const payload: UploadMediaPayload = {
        file: values.file,
        altText: values.altText.trim(),
        caption: values.caption.trim(),
        displayOrder: values.displayOrder,
    }

    if (values.imageRoleId.trim()) {
        payload.imageRoleId = values.imageRoleId.trim()
    }

    if (owner.pageId?.trim()) {
        payload.pageId = owner.pageId.trim()
    }

    if (owner.sectionId?.trim()) {
        payload.sectionId = owner.sectionId.trim()
    }

    if (owner.cardId?.trim()) {
        payload.cardId = owner.cardId.trim()
    }

    return payload
}

export function createUpdateMediaPayloadFromForm(
    values: MediaFormValues,
): UpdateMediaPayload {
    const payload: UpdateMediaPayload = {
        url: values.url.trim(),
        altText: values.altText.trim(),
        caption: values.caption.trim(),
        displayOrder: values.displayOrder,
    }

    if (values.imageRoleId.trim()) {
        payload.imageRoleId = values.imageRoleId.trim()
    }

    return payload
}

export async function uploadMedia(
    payload: UploadMediaPayload,
): Promise<BuilderMedia> {
    const formData = new FormData()

    formData.append("file", payload.file)

    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderMedia>>(
        "/api/cms/media/upload",
        formData,
        {
            params: removeEmptyValues({
                altText: payload.altText,
                caption: payload.caption,
                imageRoleId: payload.imageRoleId,
                displayOrder: payload.displayOrder,
                pageId: payload.pageId,
                sectionId: payload.sectionId,
                cardId: payload.cardId,
            }),
            headers: {
                "Content-Type": "multipart/form-data",
                "X-User": "system",
            },
        },
    )

    return mapApiMedia(unwrapApiData(response.data))
}

export async function updateMedia(
    id: string,
    payload: UpdateMediaPayload,
): Promise<BuilderMedia> {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderMedia>>(
        `/api/cms/images/${id}`,
        removeEmptyValues({
            url: payload.url,
            altText: payload.altText,
            caption: payload.caption,
            imageRoleId: payload.imageRoleId,
            displayOrder: payload.displayOrder,
        }),
        {
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiMedia(unwrapApiData(response.data))
}

export async function assignMedia(
    mediaId: string,
    owner: OwnerPayload,
): Promise<BuilderMedia> {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderMedia>>(
        `/api/cms/images/${mediaId}/assign`,
        removeEmptyValues({
            pageId: owner.pageId,
            sectionId: owner.sectionId,
            cardId: owner.cardId,
        }),
        {
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiMedia(unwrapApiData(response.data))
}

export async function deleteMedia(id: string) {
    await apiClient.delete(`/api/cms/images/${id}`, {
        headers: {
            "X-User": "system",
        },
    })
}