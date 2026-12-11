export type FormSubmissionType =
    "CONTACT" | "ACTIVITY_REGISTRATION" | "WHOLESALE_REQUEST";

export type FormSubmissionActivityType = "ACADEMY" | "EVENT";

export type FormSubmissionStatus =
    "NEW" | "IN_REVIEW" | "CONTACTED" | "CLOSED" | "SPAM";

export type FormSubmissionNotificationStatus = "PENDING" | "SENT" | "FAILED";

export type FormSubmissionCategory =
    "ALL" | "CONTACT" | "WHOLESALE_REQUEST" | "ACADEMY" | "EVENT";

export interface FormSubmissionActivity {
    id: string;
    type: FormSubmissionActivityType;
    slug: string;
    title: string;
}

export interface FormSubmissionSummary {
    id: string;
    type: FormSubmissionType;
    name: string;
    email: string;
    phone: string | null;
    reason: string;
    status: FormSubmissionStatus;
    notificationStatus: FormSubmissionNotificationStatus;
    activityType: FormSubmissionActivityType | null;
    activityTitle: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface FormSubmissionDetail {
    id: string;
    type: FormSubmissionType;
    name: string;
    email: string;
    phone: string | null;
    reason: string;
    message: string;
    activity: FormSubmissionActivity | null;
    status: FormSubmissionStatus;
    notificationStatus: FormSubmissionNotificationStatus;
    notificationAttemptCount: number;
    notificationAttemptedAt: string | null;
    notificationSentAt: string | null;
    createdAt: string;
    updatedAt: string;
    updatedBy: string | null;
}

export interface FormSubmissionsPageResponse {
    items: FormSubmissionSummary[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
}

export interface FormSubmissionsQuery {
    type?: FormSubmissionType;
    status?: FormSubmissionStatus;
    notificationStatus?: FormSubmissionNotificationStatus;
    activityType?: FormSubmissionActivityType;
    activityId?: string;
    search?: string;
    from?: string;
    to?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: "asc" | "desc";
}

export interface FormSubmissionApiResponse<T> {
    success: boolean;
    code?: string | null;
    message: string;
    data: T;
    timestamp: string;
}

export type FormSubmissionNotice = {
    type: "success" | "error";
    message: string;
};
