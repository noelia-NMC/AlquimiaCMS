import { apiClient } from "../../../services/apiClient"
import type {
    ActionFormValues,
    ApiBuilderAction,
    ApiMaybeResponse,
    ApiResponse,
    ApiTranslation,
    BuilderAction,
    OwnerPayload,
} from "../types/section.types"
import { removeEmptyValues, unwrapApiData } from "../utils/apiHelpers"
import { mapApiAction, mapApiActionTranslation } from "../utils/sectionMappers"

function createActionPayload(values: ActionFormValues) {
    return removeEmptyValues({
        label: values.label.trim(),
        url: values.url.trim(),
        actionTypeId: values.actionTypeId,
        linkTypeId: values.linkTypeId,
        linkTargetId: values.linkTargetId,
        displayOrder: values.displayOrder,
    })
}

function createOwnerParams(owner?: OwnerPayload) {
    return removeEmptyValues({
        pageId: owner?.pageId,
        sectionId: owner?.sectionId,
        cardId: owner?.cardId,
    })
}

export function createEmptyActionFormValues(): ActionFormValues {
    return {
        label: "",
        labelEs: "",
        url: "",
        actionTypeId: "",
        linkTypeId: "",
        linkTargetId: "",
        displayOrder: 1,
    }
}

export function mapActionToFormValues(action: BuilderAction): ActionFormValues {
    return {
        label: action.label,
        labelEs: "",
        url: action.url,
        actionTypeId: "",
        linkTypeId: "",
        linkTargetId: "",
        displayOrder: action.displayOrder,
    }
}

export async function createAction(
    values: ActionFormValues,
    owner?: OwnerPayload,
): Promise<BuilderAction> {
    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderAction>>(
        "/api/cms/actions",
        createActionPayload(values),
        {
            params: createOwnerParams(owner),
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiAction(unwrapApiData(response.data))
}

export async function updateAction(
    id: string,
    values: ActionFormValues,
): Promise<BuilderAction> {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderAction>>(
        `/api/cms/actions/${id}`,
        createActionPayload(values),
        {
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiAction(unwrapApiData(response.data))
}

export async function assignAction(
    actionId: string,
    owner: OwnerPayload,
): Promise<BuilderAction> {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderAction>>(
        `/api/cms/actions/${actionId}/assign`,
        null,
        {
            params: createOwnerParams(owner),
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiAction(unwrapApiData(response.data))
}

export async function deleteAction(id: string) {
    await apiClient.delete(`/api/cms/actions/${id}`, {
        headers: {
            "X-User": "system",
        },
    })
}

export async function getActionTranslations(actionId: string) {
    const response = await apiClient.get<ApiResponse<ApiTranslation[]>>(
        `/api/cms/actions/${actionId}/translations`,
    )

    return response.data.data ?? []
}

export async function getActionTranslationByLanguage(
    actionId: string,
    langCode: string,
) {
    const translations = await getActionTranslations(actionId)

    const translation = translations.find((item) => {
        const currentLanguage = String(
            item.languageCode ?? item.language ?? "",
        ).toLowerCase()

        return currentLanguage === langCode.toLowerCase()
    })

    return translation ? mapApiActionTranslation(translation) : null
}

export async function upsertActionTranslation(
    actionId: string,
    langCode: string,
    label: string,
) {
    const response = await apiClient.put<ApiResponse<ApiTranslation>>(
        `/api/cms/actions/${actionId}/translations/${langCode}`,
        {
            label: label.trim(),
        },
        {
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiActionTranslation(response.data.data)
}