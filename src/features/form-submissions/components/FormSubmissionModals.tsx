import { useEffect, useState } from "react";
import {
    AlertTriangle,
    CheckCircle2,
    Mail,
    MapPin,
    RefreshCw,
    Save,
    Trash2,
    UserRound,
    X,
    XCircle,
} from "lucide-react";
import type { FormSubmissionsController } from "../hooks/useFormSubmissionsManagement";
import type { FormSubmissionStatus } from "../types/formSubmission.types";
import {
    formatFormSubmissionDate,
    formSubmissionStatusLabels,
} from "../utils/formSubmissionFormatters";
import {
    FormSubmissionNotificationBadge,
    FormSubmissionStatusBadge,
    FormSubmissionTypeBadge,
} from "./FormSubmissionBadges";

const statusOptions = Object.entries(formSubmissionStatusLabels) as Array<
    [FormSubmissionStatus, string]
>;

function DetailField({
    label,
    value,
}: {
    label: string;
    value: string | number | null | undefined;
}) {
    return (
        <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-alquimia-muted">
                {label}
            </p>
            <p className="mt-1 break-words text-[13px] font-medium leading-5 text-alquimia-black">
                {value === null || value === undefined || value === ""
                    ? "—"
                    : value}
            </p>
        </div>
    );
}

export function FormSubmissionDetailModal({
    controller,
}: {
    controller: FormSubmissionsController;
}) {
    const submission = controller.selectedSubmission;
    const [status, setStatus] = useState<FormSubmissionStatus>("NEW");

    useEffect(() => {
        if (submission) {
            setStatus(submission.status);
        }
    }, [submission]);

    if (!submission) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/45 p-4">
            <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-alquimia-white shadow-2xl">
                <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-alquimia-border bg-alquimia-white px-5 py-5 sm:px-7">
                    <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-alquimia-muted">
                            Formularios WEB / Detalle
                        </p>
                        <h2 className="mt-1 truncate text-xl font-semibold text-alquimia-black sm:text-2xl">
                            {submission.name}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={controller.closeSubmission}
                        disabled={controller.isActionLoading}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-alquimia-border text-alquimia-muted transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Cerrar detalle"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="space-y-6 px-5 py-6 sm:px-7">
                    <div className="flex flex-wrap gap-2">
                        <FormSubmissionTypeBadge
                            type={submission.type}
                            activityType={submission.activity?.type}
                        />
                        <FormSubmissionStatusBadge status={submission.status} />
                        <FormSubmissionNotificationBadge
                            status={submission.notificationStatus}
                        />
                    </div>

                    <section className="rounded-2xl border border-alquimia-border bg-alquimia-soft/45 p-5">
                        <div className="flex items-center gap-2">
                            <UserRound
                                size={17}
                                className="text-alquimia-gold"
                            />
                            <h3 className="text-[14px] font-semibold text-alquimia-black">
                                Datos de contacto
                            </h3>
                        </div>

                        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            <DetailField
                                label="Nombre"
                                value={submission.name}
                            />
                            <DetailField
                                label="Correo"
                                value={submission.email}
                            />
                            <DetailField
                                label="Teléfono"
                                value={submission.phone}
                            />
                            <DetailField
                                label="Motivo"
                                value={submission.reason}
                            />
                            <DetailField
                                label="Recibida"
                                value={formatFormSubmissionDate(
                                    submission.createdAt,
                                )}
                            />
                            <DetailField
                                label="Última actualización"
                                value={formatFormSubmissionDate(
                                    submission.updatedAt,
                                )}
                            />
                        </div>
                    </section>

                    <section className="rounded-2xl border border-alquimia-border p-5">
                        <h3 className="text-[14px] font-semibold text-alquimia-black">
                            Mensaje
                        </h3>
                        <p className="mt-3 whitespace-pre-wrap break-words text-[13px] leading-6 text-alquimia-black">
                            {submission.message}
                        </p>
                    </section>

                    {submission.activity && (
                        <section className="rounded-2xl border border-alquimia-gold/25 bg-alquimia-gold/5 p-5">
                            <div className="flex items-center gap-2">
                                <MapPin
                                    size={17}
                                    className="text-alquimia-gold"
                                />
                                <h3 className="text-[14px] font-semibold text-alquimia-black">
                                    Actividad asociada
                                </h3>
                            </div>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                <DetailField
                                    label="Título"
                                    value={submission.activity.title}
                                />
                                <DetailField
                                    label="Tipo"
                                    value={
                                        submission.activity.type === "ACADEMY"
                                            ? "Academy"
                                            : "Evento"
                                    }
                                />
                                <DetailField
                                    label="Slug"
                                    value={submission.activity.slug}
                                />
                                <DetailField
                                    label="ID de actividad"
                                    value={submission.activity.id}
                                />
                            </div>
                        </section>
                    )}

                    <section className="rounded-2xl border border-alquimia-border p-5">
                        <div className="flex items-center gap-2">
                            <Mail size={17} className="text-alquimia-gold" />
                            <h3 className="text-[14px] font-semibold text-alquimia-black">
                                Notificación por correo
                            </h3>
                        </div>

                        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            <DetailField
                                label="Estado"
                                value={
                                    submission.notificationStatus === "SENT"
                                        ? "Enviado"
                                        : submission.notificationStatus ===
                                            "FAILED"
                                          ? "Fallido"
                                          : "Pendiente"
                                }
                            />
                            <DetailField
                                label="Intentos"
                                value={submission.notificationAttemptCount}
                            />
                            <DetailField
                                label="Último intento"
                                value={formatFormSubmissionDate(
                                    submission.notificationAttemptedAt,
                                )}
                            />
                            <DetailField
                                label="Enviado el"
                                value={formatFormSubmissionDate(
                                    submission.notificationSentAt,
                                )}
                            />
                        </div>

                        {submission.notificationStatus === "FAILED" && (
                            <button
                                type="button"
                                onClick={() =>
                                    void controller.retryNotification()
                                }
                                disabled={controller.isActionLoading}
                                className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-gold px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-gold/10 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <RefreshCw
                                    size={15}
                                    className={
                                        controller.isActionLoading
                                            ? "animate-spin"
                                            : ""
                                    }
                                />
                                Reintentar correo
                            </button>
                        )}
                    </section>

                    <section className="rounded-2xl border border-alquimia-border bg-alquimia-soft/45 p-5">
                        <h3 className="text-[14px] font-semibold text-alquimia-black">
                            Gestión de la solicitud
                        </h3>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                            <label className="flex-1">
                                <span className="text-[12px] font-semibold text-alquimia-muted">
                                    Estado administrativo
                                </span>
                                <select
                                    value={status}
                                    onChange={(event) =>
                                        setStatus(
                                            event.target
                                                .value as FormSubmissionStatus,
                                        )
                                    }
                                    disabled={controller.isActionLoading}
                                    className="mt-2 h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {statusOptions.map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <button
                                type="button"
                                onClick={() =>
                                    void controller.changeSubmissionStatus(
                                        status,
                                    )
                                }
                                disabled={
                                    controller.isActionLoading ||
                                    status === submission.status
                                }
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Save size={15} />
                                {controller.isActionLoading
                                    ? "Guardando..."
                                    : "Guardar estado"}
                            </button>
                        </div>
                    </section>

                    <div className="flex flex-col-reverse gap-3 border-t border-alquimia-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <button
                            type="button"
                            onClick={() => controller.requestDelete(submission)}
                            disabled={controller.isActionLoading}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl text-[13px] font-semibold text-alquimia-danger transition hover:bg-alquimia-danger/5 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3"
                        >
                            <Trash2 size={15} />
                            Eliminar solicitud
                        </button>

                        <p className="text-[11px] text-alquimia-muted">
                            Última gestión:{" "}
                            {submission.updatedBy || "Sin registro"}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function FormSubmissionDeleteModal({
    controller,
}: {
    controller: FormSubmissionsController;
}) {
    const submission = controller.submissionToDelete;

    if (!submission) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-alquimia-black/45 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-alquimia-gold/10 text-alquimia-gold">
                    <AlertTriangle size={26} />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    Eliminar solicitud
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    ¿Seguro que deseas eliminar la solicitud de{" "}
                    <span className="font-semibold text-alquimia-black">
                        {submission.name}
                    </span>
                    ? Dejará de aparecer en el listado.
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => controller.setSubmissionToDelete(null)}
                        disabled={controller.isActionLoading}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={() => void controller.confirmDelete()}
                        disabled={controller.isActionLoading}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-danger px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-danger/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Trash2 size={15} />
                        {controller.isActionLoading
                            ? "Eliminando..."
                            : "Eliminar"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export function FormSubmissionNoticeModal({
    controller,
}: {
    controller: FormSubmissionsController;
}) {
    const notice = controller.notice;

    if (!notice) {
        return null;
    }

    const isSuccess = notice.type === "success";

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                        isSuccess
                            ? "bg-alquimia-success/10 text-alquimia-success"
                            : "bg-alquimia-danger/10 text-alquimia-danger"
                    }`}
                >
                    {isSuccess ? (
                        <CheckCircle2 size={26} />
                    ) : (
                        <XCircle size={26} />
                    )}
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    {isSuccess ? "Acción completada" : "No se pudo completar"}
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    {notice.message}
                </p>

                <button
                    type="button"
                    onClick={() => controller.setNotice(null)}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </div>
        </div>
    );
}
