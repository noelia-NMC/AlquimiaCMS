import type {
    FormSubmissionActivityType,
    FormSubmissionNotificationStatus,
    FormSubmissionStatus,
    FormSubmissionType,
} from "../types/formSubmission.types";
import {
    formSubmissionNotificationLabels,
    formSubmissionStatusLabels,
    formSubmissionTypeLabels,
} from "../utils/formSubmissionFormatters";

export function FormSubmissionStatusBadge({
    status,
}: {
    status: FormSubmissionStatus;
}) {
    const styles: Record<FormSubmissionStatus, string> = {
        NEW: "bg-sky-50 text-sky-700",
        IN_REVIEW: "bg-amber-50 text-amber-700",
        CONTACTED: "bg-violet-50 text-violet-700",
        CLOSED: "bg-emerald-50 text-emerald-700",
        SPAM: "bg-red-50 text-red-700",
    };

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${styles[status]}`}
        >
            {formSubmissionStatusLabels[status]}
        </span>
    );
}

export function FormSubmissionNotificationBadge({
    status,
}: {
    status: FormSubmissionNotificationStatus;
}) {
    const styles: Record<FormSubmissionNotificationStatus, string> = {
        PENDING: "bg-alquimia-cream text-alquimia-muted",
        SENT: "bg-emerald-50 text-emerald-700",
        FAILED: "bg-red-50 text-red-700",
    };

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${styles[status]}`}
        >
            {formSubmissionNotificationLabels[status]}
        </span>
    );
}

export function FormSubmissionTypeBadge({
    type,
    activityType,
}: {
    type: FormSubmissionType;
    activityType?: FormSubmissionActivityType | null;
}) {
    const label =
        type === "ACTIVITY_REGISTRATION"
            ? activityType === "EVENT"
                ? "Evento"
                : "Academy"
            : formSubmissionTypeLabels[type];

    const style =
        type === "WHOLESALE_REQUEST"
            ? "bg-alquimia-gold/10 text-alquimia-gold"
            : type === "ACTIVITY_REGISTRATION"
              ? "bg-violet-50 text-violet-700"
              : "bg-alquimia-soft text-alquimia-black";

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${style}`}
        >
            {label}
        </span>
    );
}
