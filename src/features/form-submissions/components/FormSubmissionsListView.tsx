import {
    Eye,
    FileText,
    LoaderCircle,
    RotateCcw,
    Search,
    Trash2,
} from "lucide-react";
import type { FormSubmissionsController } from "../hooks/useFormSubmissionsManagement";
import type {
    FormSubmissionCategory,
    FormSubmissionNotificationStatus,
    FormSubmissionStatus,
} from "../types/formSubmission.types";
import {
    formatFormSubmissionDate,
    formSubmissionCategoryLabels,
    formSubmissionNotificationLabels,
    formSubmissionStatusLabels,
} from "../utils/formSubmissionFormatters";
import {
    FormSubmissionNotificationBadge,
    FormSubmissionStatusBadge,
    FormSubmissionTypeBadge,
} from "./FormSubmissionBadges";

const categories = Object.entries(formSubmissionCategoryLabels) as Array<
    [FormSubmissionCategory, string]
>;

const statuses = Object.entries(formSubmissionStatusLabels) as Array<
    [FormSubmissionStatus, string]
>;

const notificationStatuses = Object.entries(
    formSubmissionNotificationLabels,
) as Array<[FormSubmissionNotificationStatus, string]>;

function MobileLabel({ children }: { children: string }) {
    return (
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-alquimia-muted xl:hidden">
            {children}
        </p>
    );
}

export function FormSubmissionsListView({
    controller,
}: {
    controller: FormSubmissionsController;
}) {
    const startIndex =
        controller.totalElements > 0
            ? controller.page * controller.pageSize + 1
            : 0;
    const endIndex = Math.min(
        (controller.page + 1) * controller.pageSize,
        controller.totalElements,
    );

    return (
        <section className="space-y-7 font-alquimia-sans">
            <header>
                <p className="text-[13px] font-semibold text-alquimia-black">
                    Formularios WEB / Listado
                </p>

                <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                    Recepción de formularios
                </h1>

                <p className="mt-3 max-w-2xl text-[13px] leading-5 text-alquimia-muted">
                    Revisa las consultas, solicitudes mayoristas e inscripciones
                    recibidas desde la página web.
                </p>
            </header>

            <div className="flex justify-center">
                <div className="flex flex-wrap justify-center gap-1 rounded-2xl border border-alquimia-border bg-alquimia-white p-1 shadow-sm">
                    {categories.map(([value, label]) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() =>
                                controller.handleCategoryChange(value)
                            }
                            className={`h-9 rounded-xl px-4 text-[13px] font-semibold transition sm:px-5 ${
                                controller.category === value
                                    ? "bg-alquimia-black text-alquimia-white"
                                    : "text-alquimia-black hover:bg-alquimia-cream"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <div className="space-y-4 border-b border-alquimia-border p-5">
                    <div className="grid gap-3 lg:grid-cols-[minmax(240px,1.4fr)_repeat(2,minmax(170px,.8fr))]">
                        <div className="relative min-w-0">
                            <Search
                                size={17}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-alquimia-black"
                            />

                            <input
                                type="search"
                                value={controller.search}
                                onChange={(event) =>
                                    controller.handleSearchChange(
                                        event.target.value,
                                    )
                                }
                                placeholder="Buscar por nombre, correo, teléfono o motivo"
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-gold"
                            />
                        </div>

                        <select
                            value={controller.status}
                            onChange={(event) =>
                                controller.handleStatusChange(
                                    event.target.value as
                                        FormSubmissionStatus | "ALL",
                                )
                            }
                            className="h-11 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                        >
                            <option value="ALL">Todos los estados</option>
                            {statuses.map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>

                        <select
                            value={controller.notificationStatus}
                            onChange={(event) =>
                                controller.handleNotificationStatusChange(
                                    event.target.value as
                                        | FormSubmissionNotificationStatus
                                        | "ALL",
                                )
                            }
                            className="h-11 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                        >
                            <option value="ALL">Todos los correos</option>
                            {notificationStatuses.map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="min-w-0">
                                <span className="mb-1.5 block text-[11px] font-semibold text-alquimia-muted">
                                    Desde
                                </span>
                                <input
                                    type="date"
                                    value={controller.fromDate}
                                    max={controller.toDate || undefined}
                                    onChange={(event) =>
                                        controller.handleFromDateChange(
                                            event.target.value,
                                        )
                                    }
                                    className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-gold"
                                />
                            </label>

                            <label className="min-w-0">
                                <span className="mb-1.5 block text-[11px] font-semibold text-alquimia-muted">
                                    Hasta
                                </span>
                                <input
                                    type="date"
                                    value={controller.toDate}
                                    min={controller.fromDate || undefined}
                                    onChange={(event) =>
                                        controller.handleToDateChange(
                                            event.target.value,
                                        )
                                    }
                                    className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-gold"
                                />
                            </label>
                        </div>

                        {controller.hasActiveFilters && (
                            <button
                                type="button"
                                onClick={controller.clearFilters}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-[13px] font-semibold text-alquimia-muted transition hover:bg-alquimia-cream hover:text-alquimia-black"
                            >
                                <RotateCcw size={15} />
                                Limpiar filtros
                            </button>
                        )}
                    </div>
                </div>

                <div className="hidden grid-cols-[minmax(220px,1.45fr)_minmax(160px,1fr)_minmax(120px,.7fr)_minmax(155px,.85fr)_96px] gap-4 border-b border-alquimia-border bg-alquimia-soft px-5 py-4 xl:grid">
                    <p className="text-[12px] font-bold uppercase text-alquimia-black">
                        Persona
                    </p>
                    <p className="text-[12px] font-bold uppercase text-alquimia-black">
                        Categoría
                    </p>
                    <p className="text-[12px] font-bold uppercase text-alquimia-black">
                        Estado
                    </p>
                    <p className="text-[12px] font-bold uppercase text-alquimia-black">
                        Recepción
                    </p>
                    <p className="text-right text-[12px] font-bold uppercase text-alquimia-black">
                        Acciones
                    </p>
                </div>

                <div>
                    {controller.isLoading && (
                        <div className="flex min-h-52 flex-col items-center justify-center gap-3 px-5 py-12 text-alquimia-muted">
                            <LoaderCircle size={25} className="animate-spin" />
                            <p className="text-[13px] font-medium">
                                Cargando solicitudes...
                            </p>
                        </div>
                    )}

                    {!controller.isLoading &&
                        controller.submissions.length === 0 && (
                            <div className="flex min-h-60 flex-col items-center justify-center px-5 py-12 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-alquimia-soft text-alquimia-muted">
                                    <FileText size={24} />
                                </div>
                                <h2 className="mt-4 text-[15px] font-semibold text-alquimia-black">
                                    No se encontraron solicitudes
                                </h2>
                                <p className="mt-2 max-w-sm text-[13px] leading-5 text-alquimia-muted">
                                    Cambia los filtros o espera la recepción de
                                    nuevos formularios desde la web.
                                </p>
                            </div>
                        )}

                    {!controller.isLoading &&
                        controller.submissions.map((submission) => (
                            <article
                                key={submission.id}
                                className="grid min-w-0 gap-5 border-b border-alquimia-border px-5 py-5 transition last:border-b-0 hover:bg-alquimia-soft/45 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.45fr)_minmax(160px,1fr)_minmax(120px,.7fr)_minmax(155px,.85fr)_96px] xl:items-center xl:gap-4 xl:py-4"
                            >
                                <div className="min-w-0">
                                    <MobileLabel>Persona</MobileLabel>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            void controller.openSubmission(
                                                submission.id,
                                            )
                                        }
                                        className="block max-w-full text-left"
                                    >
                                        <span className="block truncate text-[14px] font-semibold text-alquimia-black">
                                            {submission.name}
                                        </span>
                                        <span className="mt-1 block truncate text-[12px] text-alquimia-muted">
                                            {submission.email}
                                        </span>
                                    </button>
                                    <p className="mt-1 truncate text-[12px] text-alquimia-muted">
                                        {submission.phone || "Sin teléfono"} ·{" "}
                                        {submission.reason}
                                    </p>
                                </div>

                                <div className="min-w-0">
                                    <MobileLabel>Categoría</MobileLabel>
                                    <FormSubmissionTypeBadge
                                        type={submission.type}
                                        activityType={submission.activityType}
                                    />
                                    {submission.activityTitle && (
                                        <p className="mt-2 truncate text-[12px] font-medium text-alquimia-muted">
                                            {submission.activityTitle}
                                        </p>
                                    )}
                                </div>

                                <div className="min-w-0">
                                    <MobileLabel>Estado</MobileLabel>
                                    <FormSubmissionStatusBadge
                                        status={submission.status}
                                    />
                                </div>

                                <div className="min-w-0">
                                    <MobileLabel>Recepción</MobileLabel>
                                    <p className="text-[12px] font-medium leading-5 text-alquimia-black">
                                        {formatFormSubmissionDate(
                                            submission.createdAt,
                                        )}
                                    </p>
                                    <div className="mt-2">
                                        <FormSubmissionNotificationBadge
                                            status={
                                                submission.notificationStatus
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 md:justify-end">
                                    <button
                                        type="button"
                                        title="Ver detalle"
                                        onClick={() =>
                                            void controller.openSubmission(
                                                submission.id,
                                            )
                                        }
                                        disabled={
                                            controller.openingSubmissionId ===
                                            submission.id
                                        }
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-wait disabled:opacity-50"
                                    >
                                        {controller.openingSubmissionId ===
                                        submission.id ? (
                                            <LoaderCircle
                                                size={16}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        title="Eliminar"
                                        onClick={() =>
                                            controller.requestDelete(submission)
                                        }
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-alquimia-danger transition hover:bg-alquimia-danger/5"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </article>
                        ))}
                </div>

                <div className="grid items-center gap-4 border-t border-alquimia-border px-5 py-4 text-[13px] text-alquimia-black md:grid-cols-[1fr_auto_1fr]">
                    <p>
                        Mostrando {startIndex} a {endIndex} de{" "}
                        {controller.totalElements} solicitudes
                    </p>

                    <select
                        value={controller.pageSize}
                        onChange={(event) =>
                            controller.handlePageSizeChange(
                                Number(event.target.value),
                            )
                        }
                        className="h-10 rounded-full border border-alquimia-gold/30 bg-alquimia-white px-5 text-[13px] font-semibold outline-none"
                    >
                        <option value={5}>Mostrar 5 resultados</option>
                        <option value={10}>Mostrar 10 resultados</option>
                        <option value={20}>Mostrar 20 resultados</option>
                    </select>

                    <div className="flex items-center justify-end gap-3">
                        <button
                            type="button"
                            disabled={controller.page <= 0}
                            onClick={() =>
                                controller.setPage(
                                    (currentPage) => currentPage - 1,
                                )
                            }
                            className="h-9 rounded-xl border border-alquimia-border px-3 text-[12px] font-semibold transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            Anterior
                        </button>

                        <span className="whitespace-nowrap font-semibold">
                            Página{" "}
                            {Math.min(
                                controller.page + 1,
                                Math.max(controller.totalPages, 1),
                            )}{" "}
                            de {Math.max(controller.totalPages, 1)}
                        </span>

                        <button
                            type="button"
                            disabled={
                                controller.page + 1 >= controller.totalPages
                            }
                            onClick={() =>
                                controller.setPage(
                                    (currentPage) => currentPage + 1,
                                )
                            }
                            className="h-9 rounded-xl border border-alquimia-border px-3 text-[12px] font-semibold transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
