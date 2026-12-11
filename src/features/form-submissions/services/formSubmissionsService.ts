import { apiClient } from "../../../services/apiClient";
import type {
    FormSubmissionApiResponse,
    FormSubmissionDetail,
    FormSubmissionsPageResponse,
    FormSubmissionsQuery,
    FormSubmissionStatus,
} from "../types/formSubmission.types";

const FORM_SUBMISSIONS_BASE = "/api/v1/cms/site/form-submissions";

export async function getFormSubmissions(query: FormSubmissionsQuery = {}) {
    const response = await apiClient.get<
        FormSubmissionApiResponse<FormSubmissionsPageResponse>
    >(FORM_SUBMISSIONS_BASE, {
        params: {
            type: query.type,
            status: query.status,
            notificationStatus: query.notificationStatus,
            activityType: query.activityType,
            activityId: query.activityId,
            search: query.search?.trim() || undefined,
            from: query.from,
            to: query.to,
            page: query.page ?? 0,
            size: query.size ?? 10,
            sortBy: query.sortBy ?? "createdAt",
            sortDir: query.sortDir ?? "desc",
        },
    });

    return response.data.data;
}

export async function getFormSubmissionById(submissionId: string) {
    const response = await apiClient.get<
        FormSubmissionApiResponse<FormSubmissionDetail>
    >(`${FORM_SUBMISSIONS_BASE}/${submissionId}`);

    return response.data.data;
}

export async function updateFormSubmissionStatus(
    submissionId: string,
    status: FormSubmissionStatus,
) {
    const response = await apiClient.patch<
        FormSubmissionApiResponse<FormSubmissionDetail>
    >(`${FORM_SUBMISSIONS_BASE}/${submissionId}/status`, {
        status,
    });

    return response.data.data;
}

export async function retryFormSubmissionNotification(submissionId: string) {
    const response = await apiClient.post<
        FormSubmissionApiResponse<FormSubmissionDetail>
    >(`${FORM_SUBMISSIONS_BASE}/${submissionId}/retry-notification`);

    return response.data.data;
}

export async function deleteFormSubmission(submissionId: string) {
    await apiClient.delete(`${FORM_SUBMISSIONS_BASE}/${submissionId}`);
}
