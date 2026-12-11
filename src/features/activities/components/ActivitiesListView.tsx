import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Edit2,
    GraduationCap,
    LoaderCircle,
    MapPin,
    Plus,
    RotateCcw,
    Search,
    Star,
    Trash2,
} from "lucide-react"
import { OptimizedImage } from "../../../components/common/OptimizedImage"
import type {
    ActivitiesController,
    ActivityFeaturedFilter,
    ActivityStatusFilter,
} from "../hooks/useActivitiesManagement"
import {
    formatActivityDate,
    formatActivityPrice,
    getActivitySingularLabel,
    getActivityTypeLabel,
} from "../utils/activityHelpers"
import {
    ActivityConfirmModal,
    ActivityNoticeModal,
    ActivityStatusBadge,
} from "./ActivityUi"

export function ActivitiesListView({
    controller,
}: {
    controller: ActivitiesController
}) {
    const moduleName = getActivityTypeLabel(controller.type)
    const singular = getActivitySingularLabel(controller.type)
    const startIndex =
        controller.totalElements > 0
            ? controller.page * controller.pageSize + 1
            : 0
    const endIndex = Math.min(
        (controller.page + 1) * controller.pageSize,
        controller.totalElements,
    )
    const EmptyIcon = controller.type === "ACADEMY" ? GraduationCap : CalendarDays

    return (
        <section className="space-y-7 font-alquimia-sans">
            <ActivityNoticeModal
                notice={controller.notice}
                onClose={() => controller.setNotice(null)}
            />

            {controller.activityToDelete && (
                <ActivityConfirmModal
                    title={`Eliminar ${singular}`}
                    description={`¿Seguro que deseas eliminar “${controller.activityToDelete.title}”? Dejará de aparecer en el CMS activo y en la página web.`}
                    confirmLabel="Eliminar"
                    isSaving={controller.isSaving}
                    onCancel={() => controller.setActivityToDelete(null)}
                    onConfirm={() => void controller.handleDeleteFromList()}
                />
            )}

            <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-[13px] font-semibold text-alquimia-black">
                        {moduleName} / Listado
                    </p>

                    <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        {moduleName}
                    </h1>

                    <p className="mt-3 max-w-2xl text-[13px] leading-5 text-alquimia-muted">
                        {controller.type === "ACADEMY"
                            ? "Administra cursos, talleres, fechas, precios e inscripciones de Academy."
                            : "Administra eventos, fechas, ubicaciones e inscripciones publicadas en la web."}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={controller.handleCreate}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90"
                >
                    <Plus size={16} />
                    Crear {singular}
                </button>
            </header>

            <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <div className="space-y-4 border-b border-alquimia-border p-5">
                    <div className="grid gap-3 lg:grid-cols-[minmax(240px,1.4fr)_repeat(2,minmax(170px,.75fr))]">
                        <div className="relative min-w-0">
                            <Search
                                size={17}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-alquimia-black"
                            />
                            <input
                                type="search"
                                value={controller.search}
                                onChange={(event) => controller.setSearch(event.target.value)}
                                placeholder={`Buscar ${singular} por título o contenido`}
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-gold"
                            />
                        </div>

                        <select
                            value={controller.status}
                            onChange={(event) =>
                                controller.setStatus(
                                    event.target.value as ActivityStatusFilter,
                                )
                            }
                            className="h-11 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                        >
                            <option value="ALL">Todos los estados</option>
                            <option value="DRAFT">Borradores</option>
                            <option value="PUBLISHED">Publicados</option>
                            <option value="ARCHIVED">Archivados</option>
                        </select>

                        <select
                            value={controller.featured}
                            onChange={(event) =>
                                controller.setFeatured(
                                    event.target.value as ActivityFeaturedFilter,
                                )
                            }
                            className="h-11 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                        >
                            <option value="ALL">Todos</option>
                            <option value="FEATURED">Solo destacados</option>
                            <option value="REGULAR">No destacados</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label>
                                <span className="mb-1.5 block text-[11px] font-semibold text-alquimia-muted">
                                    Desde
                                </span>
                                <input
                                    type="date"
                                    value={controller.fromDate}
                                    max={controller.toDate || undefined}
                                    onChange={(event) => controller.setFromDate(event.target.value)}
                                    className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-gold"
                                />
                            </label>

                            <label>
                                <span className="mb-1.5 block text-[11px] font-semibold text-alquimia-muted">
                                    Hasta
                                </span>
                                <input
                                    type="date"
                                    value={controller.toDate}
                                    min={controller.fromDate || undefined}
                                    onChange={(event) => controller.setToDate(event.target.value)}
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

                <div>
                    {controller.isLoading && (
                        <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 py-12 text-alquimia-muted">
                            <LoaderCircle size={25} className="animate-spin" />
                            <p className="text-[13px] font-medium">
                                Cargando {moduleName.toLowerCase()}...
                            </p>
                        </div>
                    )}

                    {!controller.isLoading && controller.activities.length === 0 && (
                        <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-alquimia-soft text-alquimia-muted">
                                <EmptyIcon size={24} />
                            </div>
                            <h2 className="mt-4 text-[15px] font-semibold text-alquimia-black">
                                No se encontraron {controller.type === "ACADEMY" ? "cursos" : "eventos"}
                            </h2>
                            <p className="mt-2 max-w-sm text-[13px] leading-5 text-alquimia-muted">
                                Cambia los filtros o crea el primer {singular} de esta sección.
                            </p>
                        </div>
                    )}

                    {!controller.isLoading &&
                        controller.activities.map((activity) => (
                            <article
                                key={activity.id}
                                className="grid min-w-0 gap-4 border-b border-alquimia-border px-5 py-5 transition last:border-b-0 hover:bg-alquimia-soft/45 lg:grid-cols-[76px_minmax(220px,1.35fr)_minmax(190px,.9fr)_minmax(130px,.65fr)_96px] lg:items-center"
                            >
                                <div className="h-16 w-20 overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-soft lg:h-14 lg:w-[72px]">
                                    {activity.mainImage?.url ? (
                                        <OptimizedImage
                                            src={activity.mainImage.url}
                                            alt={activity.mainImage.altText || activity.title}
                                            wrapperClassName="h-full w-full"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-alquimia-muted">
                                            <EmptyIcon size={20} />
                                        </div>
                                    )}
                                </div>

                                <div className="min-w-0">
                                    <button
                                        type="button"
                                        onClick={() => void controller.handleOpen(activity.id)}
                                        disabled={controller.isOpening}
                                        className="block max-w-full text-left disabled:cursor-wait"
                                    >
                                        <span className="block truncate text-[14px] font-semibold text-alquimia-black">
                                            {activity.title}
                                        </span>
                                        <span className="mt-1 block line-clamp-2 text-[12px] leading-5 text-alquimia-muted">
                                            {activity.shortDescription || "Sin resumen"}
                                        </span>
                                    </button>
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <ActivityStatusBadge status={activity.status} />
                                        {activity.isFeatured && (
                                            <span className="inline-flex h-7 items-center gap-1 rounded-full border border-alquimia-gold bg-alquimia-soft px-3 text-[11px] font-semibold text-alquimia-black">
                                                <Star size={12} fill="currentColor" />
                                                Destacado
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="min-w-0 space-y-2">
                                    <p className="flex items-start gap-2 text-[12px] font-medium leading-5 text-alquimia-black">
                                        <CalendarDays size={14} className="mt-0.5 shrink-0 text-alquimia-muted" />
                                        {formatActivityDate(activity.startAt)}
                                    </p>
                                    <p className="flex items-start gap-2 text-[12px] leading-5 text-alquimia-muted">
                                        <MapPin size={14} className="mt-0.5 shrink-0" />
                                        <span className="truncate">
                                            {activity.locationName || "Sin ubicación"}
                                        </span>
                                    </p>
                                </div>

                                <div className="min-w-0">
                                    <p className="text-[13px] font-semibold text-alquimia-black">
                                        {formatActivityPrice(activity.price, activity.currencyCode)}
                                    </p>
                                    <p className="mt-1 text-[11px] text-alquimia-muted">
                                        Orden {activity.displayOrder}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 lg:justify-end">
                                    <button
                                        type="button"
                                        title="Editar"
                                        onClick={() => void controller.handleOpen(activity.id)}
                                        disabled={controller.isOpening}
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-wait disabled:opacity-50"
                                    >
                                        {controller.isOpening ? (
                                            <LoaderCircle size={16} className="animate-spin" />
                                        ) : (
                                            <Edit2 size={16} />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        title="Eliminar"
                                        onClick={() => controller.setActivityToDelete(activity)}
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-alquimia-danger transition hover:bg-alquimia-danger/5"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </article>
                        ))}
                </div>

                <div className="grid items-center gap-4 border-t border-alquimia-border px-5 py-4 text-[13px] text-alquimia-black md:grid-cols-[1fr_auto_1fr]">
                    <p className="text-center text-[12px] text-alquimia-muted md:text-left">
                        Mostrando {startIndex}-{endIndex} de {controller.totalElements}
                    </p>

                    <div className="flex items-center justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => controller.setPage(Math.max(0, controller.page - 1))}
                            disabled={controller.page === 0 || controller.isLoading}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-alquimia-border transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Página anterior"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <span className="min-w-24 text-center text-[12px] font-semibold">
                            Página {controller.totalPages === 0 ? 0 : controller.page + 1} de {controller.totalPages}
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                controller.setPage(
                                    Math.min(controller.totalPages - 1, controller.page + 1),
                                )
                            }
                            disabled={
                                controller.totalPages === 0 ||
                                controller.page >= controller.totalPages - 1 ||
                                controller.isLoading
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-alquimia-border transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Página siguiente"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>

                    <div className="flex items-center justify-center gap-2 md:justify-end">
                        <span className="text-[12px] text-alquimia-muted">Filas</span>
                        <select
                            value={controller.pageSize}
                            onChange={(event) => controller.setPageSize(Number(event.target.value))}
                            className="h-9 rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold outline-none focus:border-alquimia-gold"
                        >
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                        </select>
                    </div>
                </div>
            </div>
        </section>
    )
}
