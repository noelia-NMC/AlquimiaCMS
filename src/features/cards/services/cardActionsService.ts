import { apiClient } from "../../../services/apiClient"
import type {
    ActionFormValues,
    ApiBuilderAction,
    ApiMaybeResponse,
    ApiResponse,
    ApiTranslation,
    BuilderAction,
    OwnerPayload,
} from "../types/card.types"
import { removeEmptyValues, unwrapApiData } from "../utils/cardApiHelpers"
import { mapApiAction, mapApiActionTranslation } from "../utils/cardMappers"

function createActionPayload(values: ActionFormValues) {
    return removeEmptyValues({
        label: values.label.trim() || values.labelEs.trim(),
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
        actionTypeId: action.actionTypeId,
        linkTypeId: action.linkTypeId,
        linkTargetId: action.linkTargetId,
        displayOrder: action.displayOrder || 1,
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

    const action = mapApiAction(unwrapApiData(response.data))

    if (values.labelEs.trim()) {
        await upsertActionTranslation(action.id, "es", values.labelEs)
    }

    return action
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

    const action = mapApiAction(unwrapApiData(response.data))

    if (values.labelEs.trim()) {
        await upsertActionTranslation(id, "es", values.labelEs)
    }

    return action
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