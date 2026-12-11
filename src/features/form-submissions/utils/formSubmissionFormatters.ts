import type {
    FormSubmissionActivityType,
    FormSubmissionCategory,
    FormSubmissionNotificationStatus,
    FormSubmissionStatus,
    FormSubmissionSummary,
    FormSubmissionType,
} from "../types/formSubmission.types";

export const formSubmissionStatusLabels: Record<FormSubmissionStatus, string> =
    {
        NEW: "Nueva",
        IN_REVIEW: "En revisión",
        CONTACTED: "Contactada",
        CLOSED: "Cerrada",
        SPAM: "Spam",
    };

export const formSubmissionNotificationLabels: Record<
    FormSubmissionNotificationStatus,
    string
> = {
    PENDING: "Pendiente",
    SENT: "Enviado",
    FAILED: "Fallido",
};

export const formSubmissionCategoryLabels: Record<
    FormSubmissionCategory,
    string
> = {
    ALL: "Todas",
    CONTACT: "Contacto",
    WHOLESALE_REQUEST: "Mayoristas",
    ACADEMY: "Academy",
    EVENT: "Eventos",
};

export const formSubmissionTypeLabels: Record<FormSubmissionType, string> = {
    CONTACT: "Contacto",
    WHOLESALE_REQUEST: "Mayoristas",
    ACTIVITY_REGISTRATION: "Inscripción",
};

export function getFormSubmissionCategory(
    submission: Pick<FormSubmissionSummary, "type" | "activityType">,
) {
    if (submission.type === "ACTIVITY_REGISTRATION") {
        return submission.activityType === "EVENT" ? "Eventos" : "Academy";
    }

    return formSubmissionTypeLabels[submission.type];
}

export function getFormSubmissionCategoryQuery(
    category: FormSubmissionCategory,
): {
    type?: FormSubmissionType;
    activityType?: FormSubmissionActivityType;
} {
    if (category === "ACADEMY" || category === "EVENT") {
        return {
            type: "ACTIVITY_REGISTRATION",
            activityType: category,
        };
    }

    if (category === "CONTACT" || category === "WHOLESALE_REQUEST") {
        return {
            type: category,
        };
    }

    return {};
}

export function formatFormSubmissionDate(value: string | null | undefined) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return new Intl.DateTimeFormat("es-BO", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

export function createFormSubmissionDateTime(value: string, endOfDay = false) {
    if (!value) {
        return undefined;
    }

    const date = new Date(
        `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}`,
    );

    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}
