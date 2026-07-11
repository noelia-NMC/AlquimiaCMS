import { useMemo, useState } from "react"
import {
    AlertTriangle,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Eye,
    ImageIcon,
    Plus,
    Search,
    Trash2,
    X,
    XCircle,
} from "lucide-react"
import type { ProducerImage, ProducerLanguage, ProducerRecord } from "../../types/producer.types"
import type { ProducerNotice } from "../../hooks/useProducersManagement"
import { ProducerStatusBadge } from "./ProducerStatusBadge"

interface ProducersListViewProps {
    producers: ProducerRecord[]
    totalCount: number
    query: string
    language: ProducerLanguage
    isLoading: boolean
    isSaving: boolean
    isLanguageOpen: boolean
    notice: ProducerNotice | null
    onCloseNotice: () => void
    onQueryChange: (value: string) => void
    onLanguageToggle: () => void
    onLanguageSelect: (language: ProducerLanguage) => void
    onSelect: (producer: ProducerRecord) => void
    onDelete: (producer: ProducerRecord) => void
    onCreate: () => void
}

type ProducerFilter = "published" | "draft" | "all"

const pageSizeOptions = [5, 10, 25]

function getLocalizedValue(value: { es: string; en: string }, language: ProducerLanguage) {
    return value[language] || value.es || value.en || "-"
}

function ProducerNoticeModal({
    notice,
    onClose,
}: {
    notice: ProducerNotice | null
    onClose: () => void
}) {
    if (!notice) {
        return null
    }

    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${isSuccess
                            ? "bg-alquimia-success/10 text-alquimia-success"
                            : "bg-alquimia-danger/10 text-alquimia-danger"
                        }`}
                >
                    {isSuccess ? <CheckCircle2 size={26} /> : <XCircle size={26} />}
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    {isSuccess ? "Acción completada" : "No se pudo completar"}
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    {notice.message}
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </div>
        </div>
    )
}

function DeleteConfirmModal({
    producer,
    isSaving,
    onCancel,
    onConfirm,
}: {
    producer: ProducerRecord
    isSaving: boolean
    onCancel: () => void
    onConfirm: () => void
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-alquimia-gold/10 text-alquimia-gold">
                    <AlertTriangle size={26} />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    Eliminar productor
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    ¿Seguro que deseas eliminar{" "}
                    <span className="font-semibold text-alquimia-black">
                        {producer.name.es || producer.name.en || "este productor"}
                    </span>
                    ? Si tiene productos asociados, el sistema no debería permitir eliminarlo.
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-danger px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-danger/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Trash2 size={15} />
                        Eliminar
                    </button>
                </div>
            </div>
        </div>
    )
}

function ProducerImagePreview({
    image,
    name,
}: {
    image: ProducerImage | null
    name: string
}) {
    const [isOpen, setIsOpen] = useState(false)

    if (!image?.url) {
        return (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft text-alquimia-muted">
                <ImageIcon size={17} />
            </div>
        )
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="group relative h-12 w-12 overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-soft"
            >
                <img
                    src={image.url}
                    alt={name}
                    className="h-full w-full object-cover"
                />

                <span className="absolute inset-0 flex items-center justify-center bg-alquimia-black/0 text-alquimia-white opacity-0 transition group-hover:bg-alquimia-black/35 group-hover:opacity-100">
                    <Eye size={17} />
                </span>
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/70 px-4">
                    <div className="relative max-h-[86vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-alquimia-white p-3 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                        >
                            <X size={17} />
                        </button>

                        <img
                            src={image.url}
                            alt={name}
                            className="max-h-[78vh] w-full rounded-xl object-contain"
                        />
                    </div>
                </div>
            )}
        </>
    )
}

export function ProducersListView({
    producers,
    query,
    language,
    isLoading,
    isSaving,
    isLanguageOpen,
    notice,
    onCloseNotice,
    onQueryChange,
    onLanguageToggle,
    onLanguageSelect,
    onSelect,
    onDelete,
    onCreate,
}: ProducersListViewProps) {
    const [filter, setFilter] = useState<ProducerFilter>("all")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const [producerToDelete, setProducerToDelete] = useState<ProducerRecord | null>(null)

    const filteredProducers = useMemo(() => {
        if (filter === "published") {
            return producers.filter((producer) => producer.status === "published")
        }

        if (filter === "draft") {
            return producers.filter((producer) => producer.status !== "published")
        }

        return producers
    }, [producers, filter])

    const totalPages = Math.max(1, Math.ceil(filteredProducers.length / pageSize))
    const currentPage = Math.min(page, totalPages)
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    const visibleProducers = filteredProducers.slice(startIndex, endIndex)

    function handleFilterChange(value: ProducerFilter) {
        setFilter(value)
        setPage(1)
    }

    function handlePageSizeChange(value: number) {
        setPageSize(value)
        setPage(1)
    }

    function handleConfirmDelete() {
        if (!producerToDelete) {
            return
        }

        onDelete(producerToDelete)
        setProducerToDelete(null)
    }

    return (
        <section className="space-y-7 font-alquimia-sans">
            <ProducerNoticeModal notice={notice} onClose={onCloseNotice} />

            {producerToDelete && (
                <DeleteConfirmModal
                    producer={producerToDelete}
                    isSaving={isSaving}
                    onCancel={() => setProducerToDelete(null)}
                    onConfirm={handleConfirmDelete}
                />
            )}

            <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-[13px] font-semibold text-alquimia-black">
                        Productores / Listado
                    </p>

                    <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Productores
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={onCreate}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90"
                >
                    <Plus size={16} />
                    Crear productor
                </button>
            </header>

            <div className="flex justify-center">
                <div className="inline-flex rounded-2xl border border-alquimia-border bg-alquimia-white p-1 shadow-sm">
                    <button
                        type="button"
                        onClick={() => handleFilterChange("published")}
                        className={`h-9 rounded-xl px-5 text-[13px] font-semibold transition ${filter === "published"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-cream"
                            }`}
                    >
                        Publicados
                    </button>

                    <button
                        type="button"
                        onClick={() => handleFilterChange("draft")}
                        className={`h-9 rounded-xl px-5 text-[13px] font-semibold transition ${filter === "draft"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-cream"
                            }`}
                    >
                        Borradores
                    </button>

                    <button
                        type="button"
                        onClick={() => handleFilterChange("all")}
                        className={`h-9 rounded-xl px-5 text-[13px] font-semibold transition ${filter === "all"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-cream"
                            }`}
                    >
                        Todos
                    </button>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-alquimia-border p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative w-full lg:w-80">
                        <Search
                            size={17}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-alquimia-black"
                        />

                        <input
                            type="search"
                            value={query}
                            onChange={(event) => {
                                onQueryChange(event.target.value)
                                setPage(1)
                            }}
                            placeholder="Buscar productor"
                            className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                        />
                    </div>

                    <div className="relative">
                        <button
                            type="button"
                            onClick={onLanguageToggle}
                            className="h-10 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream"
                        >
                            {language === "es" ? "Español" : "English"}
                        </button>

                        {isLanguageOpen && (
                            <div className="absolute right-0 top-12 z-20 w-36 rounded-md border border-alquimia-border bg-alquimia-white p-1 shadow-xl">
                                <button
                                    type="button"
                                    className="block h-9 w-full rounded-md px-3 text-left text-[13px] font-medium hover:bg-alquimia-cream"
                                    onClick={() => onLanguageSelect("es")}
                                >
                                    Español
                                </button>

                                <button
                                    type="button"
                                    className="block h-9 w-full rounded-md px-3 text-left text-[13px] font-medium hover:bg-alquimia-cream"
                                    onClick={() => onLanguageSelect("en")}
                                >
                                    English
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[930px] border-collapse text-left">
                        <thead>
                            <tr className="border-b border-alquimia-border bg-alquimia-soft">
                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Productor
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Imagenes
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Finca
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Procedencia
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Estado
                                </th>

                                <th className="px-5 py-4 text-right text-[12px] font-bold uppercase text-alquimia-black">
                                    Acciones
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {isLoading && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-12 text-center text-sm font-medium text-alquimia-muted"
                                    >
                                        Cargando productores...
                                    </td>
                                </tr>
                            )}

                            {!isLoading &&
                                visibleProducers.map((producer) => {
                                    const producerName = getLocalizedValue(producer.name, language)

                                    return (
                                        <tr
                                            key={producer.id}
                                            className="border-b border-alquimia-border transition hover:bg-alquimia-cream/40"
                                        >
                                            <td
                                                onClick={() => onSelect(producer)}
                                                className="cursor-pointer px-5 py-4"
                                            >
                                                <p className="font-semibold text-alquimia-black">
                                                    {producerName}
                                                </p>

                                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                                    {getLocalizedValue(producer.slug, language)}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <ProducerImagePreview
                                                        image={producer.mainImage}
                                                        name={`${producerName} - Imagen principal`}
                                                    />

                                                    <ProducerImagePreview
                                                        image={producer.bannerImage}
                                                        name={`${producerName} - Banner`}
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-[13px] font-medium text-alquimia-black">
                                                {getLocalizedValue(producer.farmName, language)}
                                            </td>

                                            <td className="px-5 py-4 text-[13px] font-medium text-alquimia-black">
                                                {getLocalizedValue(producer.city, language)}
                                                {getLocalizedValue(producer.region, language) !== "-"
                                                    ? `, ${getLocalizedValue(producer.region, language)}`
                                                    : ""}
                                            </td>

                                            <td className="px-5 py-4">
                                                <ProducerStatusBadge
                                                    status={producer.status}
                                                    isActive={producer.isActive}
                                                />
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => onSelect(producer)}
                                                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold"
                                                    >
                                                        <Edit2 size={14} />
                                                        Editar
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => setProducerToDelete(producer)}
                                                        disabled={isSaving}
                                                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80 disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        <Trash2 size={14} />
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}

                            {!isLoading && visibleProducers.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-12 text-center text-sm font-medium text-alquimia-muted"
                                    >
                                        No existen productores.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-4 border-t border-alquimia-border px-5 py-4 text-[13px] font-semibold text-alquimia-black lg:flex-row lg:items-center lg:justify-between">
                    <p>
                        Mostrando {filteredProducers.length > 0 ? startIndex + 1 : 0} a{" "}
                        {Math.min(endIndex, filteredProducers.length)} de{" "}
                        {filteredProducers.length} productores
                    </p>

                    <div className="flex items-center justify-center">
                        <select
                            value={pageSize}
                            onChange={(event) => handlePageSizeChange(Number(event.target.value))}
                            className="h-11 rounded-full border border-alquimia-gold/40 bg-alquimia-white px-5 text-[13px] font-semibold outline-none"
                        >
                            {pageSizeOptions.map((option) => (
                                <option key={option} value={option}>
                                    Mostrar {option} resultados
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center justify-end gap-5">
                        <button
                            type="button"
                            onClick={() => setPage((currentValue) => Math.max(1, currentValue - 1))}
                            disabled={currentPage === 1}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <span>
                            Página {currentPage} de {totalPages}
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                setPage((currentValue) => Math.min(totalPages, currentValue + 1))
                            }
                            disabled={currentPage === totalPages}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    )
}