import {
    ChevronLeft,
    ChevronRight,
    Edit2,
    Image as ImageIcon,
    LoaderCircle,
    Plus,
    RotateCcw,
    Search,
    Smartphone,
    ToggleLeft,
    ToggleRight,
    Trash2,
} from "lucide-react"
import { OptimizedImage } from "../../../components/common/OptimizedImage"
import type { OnboardingController } from "../hooks/useOnboardingManagement"
import type {
    OnboardingActiveFilter,
    OnboardingSortField,
} from "../types/onboarding.types"
import {
    formatOnboardingDate,
    getOnboardingActionLabel,
} from "../utils/onboardingHelpers"
import {
    OnboardingConfirmModal,
    OnboardingNoticeModal,
    OnboardingStatusBadge,
} from "./OnboardingUi"

export function OnboardingListView({
    controller,
}: {
    controller: OnboardingController
}) {
    const startIndex =
        controller.totalElements > 0
            ? controller.page * controller.pageSize + 1
            : 0
    const endIndex = Math.min(
        (controller.page + 1) * controller.pageSize,
        controller.totalElements,
    )

    return (
        <section className="space-y-7 font-alquimia-sans">
            <OnboardingNoticeModal
                notice={controller.notice}
                onClose={() => controller.setNotice(null)}
            />

            {controller.slideToDelete && (
                <OnboardingConfirmModal
                    title="Eliminar slide"
                    description={`¿Seguro que deseas eliminar “${controller.slideToDelete.title}”? Se desactivará y dejará de aparecer en el CMS y en la APP.`}
                    confirmLabel="Eliminar"
                    isSaving={controller.isSaving}
                    onCancel={() => controller.setSlideToDelete(null)}
                    onConfirm={() => void controller.handleDeleteFromList()}
                />
            )}

            <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-[13px] font-semibold text-alquimia-black">
                        Onboarding APP / Listado
                    </p>

                    <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Onboarding APP
                    </h1>

                    <p className="mt-3 max-w-2xl text-[13px] leading-5 text-alquimia-muted">
                        Administra las pantallas iniciales, su contenido, imágenes, acciones y orden dentro de la aplicación.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={controller.handleCreate}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90"
                >
                    <Plus size={16} />
                    Crear slide
                </button>
            </header>

            <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <div className="space-y-4 border-b border-alquimia-border p-5">
                    <div className="grid gap-3 lg:grid-cols-[minmax(240px,1.4fr)_repeat(3,minmax(150px,.65fr))]">
                        <div className="relative min-w-0">
                            <Search
                                size={17}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-alquimia-black"
                            />
                            <input
                                type="search"
                                value={controller.search}
                                onChange={(event) => controller.setSearch(event.target.value)}
                                placeholder="Buscar por código o título"
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-gold"
                            />
                        </div>

                        <select
                            value={controller.activeFilter}
                            onChange={(event) =>
                                controller.setActiveFilter(
                                    event.target.value as OnboardingActiveFilter,
                                )
                            }
                            className="h-11 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                        >
                            <option value="ALL">Todos los estados</option>
                            <option value="ACTIVE">Activos</option>
                            <option value="INACTIVE">Inactivos</option>
                        </select>

                        <select
                            value={controller.sortBy}
                            onChange={(event) =>
                                controller.setSortBy(
                                    event.target.value as OnboardingSortField,
                                )
                            }
                            className="h-11 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                        >
                            <option value="displayOrder">Orden visual</option>
                            <option value="code">Código</option>
                            <option value="title">Título</option>
                            <option value="isActive">Estado</option>
                            <option value="createdAt">Fecha de creación</option>
                            <option value="updatedAt">Última edición</option>
                        </select>

                        <select
                            value={controller.sortDir}
                            onChange={(event) =>
                                controller.setSortDir(
                                    event.target.value as "asc" | "desc",
                                )
                            }
                            className="h-11 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                        >
                            <option value="asc">Ascendente</option>
                            <option value="desc">Descendente</option>
                        </select>
                    </div>

                    {controller.hasActiveFilters && (
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={controller.clearFilters}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-[13px] font-semibold text-alquimia-muted transition hover:bg-alquimia-cream hover:text-alquimia-black"
                            >
                                <RotateCcw size={15} />
                                Limpiar filtros
                            </button>
                        </div>
                    )}
                </div>

                <div>
                    {controller.isLoading && (
                        <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 py-12 text-alquimia-muted">
                            <LoaderCircle size={25} className="animate-spin" />
                            <p className="text-[13px] font-medium">
                                Cargando slides...
                            </p>
                        </div>
                    )}

                    {!controller.isLoading && controller.slides.length === 0 && (
                        <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-alquimia-soft text-alquimia-muted">
                                <Smartphone size={24} />
                            </div>
                            <h2 className="mt-4 text-[15px] font-semibold text-alquimia-black">
                                No se encontraron slides
                            </h2>
                            <p className="mt-2 max-w-sm text-[13px] leading-5 text-alquimia-muted">
                                Cambia los filtros o crea la primera pantalla del onboarding.
                            </p>
                        </div>
                    )}

                    {!controller.isLoading &&
                        controller.slides.map((slide) => (
                            <article
                                key={slide.id}
                                className="grid min-w-0 gap-4 border-b border-alquimia-border px-5 py-5 transition last:border-b-0 hover:bg-alquimia-soft/45 lg:grid-cols-[70px_minmax(230px,1.4fr)_minmax(170px,.8fr)_110px_132px] lg:items-center"
                            >
                                <div className="h-20 w-16 overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-soft lg:h-[72px] lg:w-14">
                                    {slide.mainImage?.url ? (
                                        <OptimizedImage
                                            src={slide.mainImage.url}
                                            alt={slide.mainImage.altText || slide.title}
                                            wrapperClassName="h-full w-full"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-alquimia-muted">
                                            <ImageIcon size={19} />
                                        </div>
                                    )}
                                </div>

                                <div className="min-w-0">
                                    <button
                                        type="button"
                                        onClick={() => void controller.handleOpen(slide.id)}
                                        disabled={controller.isOpening}
                                        className="max-w-full text-left text-[14px] font-semibold leading-5 text-alquimia-black transition hover:text-alquimia-muted disabled:opacity-60"
                                    >
                                        {slide.title}
                                    </button>
                                    <p className="mt-1 truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-alquimia-muted">
                                        {slide.code}
                                    </p>
                                    <p className="mt-2 line-clamp-2 text-[12px] leading-5 text-alquimia-muted lg:hidden xl:block">
                                        {slide.description || "Sin descripción"}
                                    </p>
                                </div>

                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-alquimia-muted">
                                        Acción principal
                                    </p>
                                    <p className="mt-1 truncate text-[13px] font-semibold text-alquimia-black">
                                        {getOnboardingActionLabel(slide.primaryActionType)}
                                    </p>
                                    <p className="mt-1 truncate text-[11px] text-alquimia-muted">
                                        {slide.primaryActionLabel || "Sin etiqueta"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-alquimia-muted">
                                        Orden
                                    </p>
                                    <p className="mt-1 text-[15px] font-semibold text-alquimia-black">
                                        {slide.displayOrder}
                                    </p>
                                    <p className="mt-1 text-[10px] text-alquimia-muted">
                                        {formatOnboardingDate(slide.updatedAt)}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                                    <OnboardingStatusBadge isActive={slide.isActive} />

                                    <button
                                        type="button"
                                        onClick={() => void controller.handleToggleFromList(slide)}
                                        disabled={controller.isSaving}
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-alquimia-border text-alquimia-muted transition hover:border-alquimia-black hover:text-alquimia-black disabled:opacity-50"
                                        aria-label={slide.isActive ? "Desactivar slide" : "Activar slide"}
                                        title={slide.isActive ? "Desactivar" : "Activar"}
                                    >
                                        {slide.isActive ? (
                                            <ToggleRight size={17} />
                                        ) : (
                                            <ToggleLeft size={17} />
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => void controller.handleOpen(slide.id)}
                                        disabled={controller.isOpening}
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-alquimia-border text-alquimia-muted transition hover:border-alquimia-black hover:text-alquimia-black disabled:opacity-50"
                                        aria-label="Editar slide"
                                        title="Editar"
                                    >
                                        <Edit2 size={15} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => controller.setSlideToDelete(slide)}
                                        disabled={controller.isSaving}
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-alquimia-danger/20 text-alquimia-danger transition hover:bg-alquimia-danger hover:text-alquimia-white disabled:opacity-50"
                                        aria-label="Eliminar slide"
                                        title="Eliminar"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </article>
                        ))}
                </div>

                {!controller.isLoading && controller.totalElements > 0 && (
                    <div className="flex flex-col gap-4 border-t border-alquimia-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[12px] text-alquimia-muted">
                            Mostrando {startIndex}–{endIndex} de {controller.totalElements} slides
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={controller.pageSize}
                                onChange={(event) =>
                                    controller.setPageSize(Number(event.target.value))
                                }
                                className="h-9 rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold text-alquimia-black outline-none focus:border-alquimia-gold"
                            >
                                <option value={5}>5 por página</option>
                                <option value={10}>10 por página</option>
                                <option value={20}>20 por página</option>
                                <option value={50}>50 por página</option>
                            </select>

                            <button
                                type="button"
                                onClick={() => controller.setPage(controller.page - 1)}
                                disabled={controller.page === 0}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-alquimia-border text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-35"
                                aria-label="Página anterior"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            <span className="inline-flex h-9 min-w-20 items-center justify-center rounded-lg bg-alquimia-black px-3 text-[12px] font-semibold text-alquimia-white">
                                {controller.page + 1} / {Math.max(1, controller.totalPages)}
                            </span>

                            <button
                                type="button"
                                onClick={() => controller.setPage(controller.page + 1)}
                                disabled={
                                    controller.totalPages === 0 ||
                                    controller.page >= controller.totalPages - 1
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-alquimia-border text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-35"
                                aria-label="Página siguiente"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    )
}
