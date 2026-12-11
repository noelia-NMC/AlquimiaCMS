import { useCallback, useEffect, useMemo, useState } from "react"
import {
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    FilterX,
    Link2,
    LoaderCircle,
    Package,
    Plus,
    Search,
    Trash2,
    X,
} from "lucide-react"
import {
    assignProductToProducer,
    getProducerProducts,
    getProductsForProducerAssignment,
    removeProductFromProducer,
} from "../../services/producersService"
import type {
    ProducerNotice,
} from "../../hooks/useProducersManagement"
import type {
    ProducerProductRecord,
    ProducerProductStatus,
} from "../../types/producer.types"

interface ProducerProductsSectionProps {
    producerId: string | null
    producerName: string
    onNotice: (notice: ProducerNotice) => void
}

function getErrorMessage(error: unknown) {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = error.response as {
            data?: { message?: string }
            status?: number
        }

        if (response.data?.message) {
            return response.data.message
        }

        if (response.status === 409) {
            return "La relación cambió mientras editabas. Actualiza e inténtalo nuevamente."
        }
    }

    return error instanceof Error
        ? error.message
        : "No se pudo completar la operación."
}

function formatPrice(product: ProducerProductRecord) {
    return new Intl.NumberFormat("es-BO", {
        style: "currency",
        currency: product.currencyCode || "BOB",
        minimumFractionDigits: 2,
    }).format(product.regularPrice)
}

function getStatusLabel(status: ProducerProductRecord["status"]) {
    if (status === "PUBLISHED") {
        return "Publicado"
    }

    if (status === "ARCHIVED") {
        return "Archivado"
    }

    return "Borrador"
}

function ConfirmationModal({
    title,
    description,
    confirmLabel,
    isDanger,
    isLoading,
    onCancel,
    onConfirm,
}: {
    title: string
    description: string
    confirmLabel: string
    isDanger?: boolean
    isLoading: boolean
    onCancel: () => void
    onConfirm: () => void
}) {
    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-alquimia-gold/10 text-alquimia-gold">
                    <AlertTriangle size={26} />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-alquimia-black">
                    {title}
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    {description}
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isLoading}
                        className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-[13px] font-semibold text-alquimia-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            isDanger
                                ? "bg-alquimia-danger hover:bg-alquimia-danger/90"
                                : "bg-alquimia-black hover:bg-alquimia-black/90"
                        }`}
                    >
                        {isLoading && <LoaderCircle size={15} className="animate-spin" />}
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}

export function ProducerProductsSection({
    producerId,
    producerName,
    onNotice,
}: ProducerProductsSectionProps) {
    const [products, setProducts] = useState<ProducerProductRecord[]>([])
    const [query, setQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState<"" | ProducerProductStatus>("")
    const [productTypeFilter, setProductTypeFilter] = useState<"" | "STANDARD" | "VARIABLE">("")
    const [featuredFilter, setFeaturedFilter] = useState<"" | "true" | "false">("")
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(1)
    const [totalElements, setTotalElements] = useState(0)
    const [isLoading, setIsLoading] = useState(false)
    const [isPickerOpen, setIsPickerOpen] = useState(false)
    const [availableProducts, setAvailableProducts] = useState<
        ProducerProductRecord[]
    >([])
    const [availableQuery, setAvailableQuery] = useState("")
    const [availablePage, setAvailablePage] = useState(0)
    const [availableTotalPages, setAvailableTotalPages] = useState(1)
    const [isLoadingAvailable, setIsLoadingAvailable] = useState(false)
    const [selectedProductIds, setSelectedProductIds] = useState<string[]>([])
    const [productToRemove, setProductToRemove] =
        useState<ProducerProductRecord | null>(null)
    const [isReassignmentConfirmOpen, setIsReassignmentConfirmOpen] =
        useState(false)
    const [isMutating, setIsMutating] = useState(false)

    const loadAssignedProducts = useCallback(async () => {
        if (!producerId) {
            setProducts([])
            setTotalElements(0)
            setTotalPages(1)
            return
        }

        setIsLoading(true)

        try {
            const response = await getProducerProducts(producerId, {
                search: query,
                status: statusFilter || undefined,
                productType: productTypeFilter || undefined,
                isFeatured:
                    featuredFilter === ""
                        ? undefined
                        : featuredFilter === "true",
                page,
                size: 6,
                sortBy: "displayOrder",
                sortDir: "asc",
            })

            setProducts(response.items)
            setTotalElements(response.totalElements)
            setTotalPages(Math.max(1, response.totalPages))

            if (response.totalPages > 0 && page >= response.totalPages) {
                setPage(response.totalPages - 1)
            }
        } catch (error) {
            setIsPickerOpen(false)
            onNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsLoading(false)
        }
    }, [featuredFilter, onNotice, page, producerId, productTypeFilter, query, statusFilter])

    const loadAvailableProducts = useCallback(async () => {
        if (!isPickerOpen) {
            return
        }

        setIsLoadingAvailable(true)

        try {
            const response = await getProductsForProducerAssignment({
                search: availableQuery,
                page: availablePage,
                size: 8,
                sortBy: "name",
                sortDir: "asc",
            })

            setAvailableProducts(response.items)
            setAvailableTotalPages(Math.max(1, response.totalPages))

            if (
                response.totalPages > 0 &&
                availablePage >= response.totalPages
            ) {
                setAvailablePage(response.totalPages - 1)
            }
        } catch (error) {
            setIsPickerOpen(false)
            onNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsLoadingAvailable(false)
        }
    }, [availablePage, availableQuery, isPickerOpen, onNotice])

    useEffect(() => {
        const timeoutId = window.setTimeout(
            () => void loadAssignedProducts(),
            query.trim() ? 300 : 0,
        )

        return () => window.clearTimeout(timeoutId)
    }, [loadAssignedProducts, query])

    useEffect(() => {
        const timeoutId = window.setTimeout(
            () => void loadAvailableProducts(),
            availableQuery.trim() ? 300 : 0,
        )

        return () => window.clearTimeout(timeoutId)
    }, [availableQuery, loadAvailableProducts])

    const selectedProducts = useMemo(
        () =>
            availableProducts.filter((product) =>
                selectedProductIds.includes(product.id),
            ),
        [availableProducts, selectedProductIds],
    )

    const productsToReassign = selectedProducts.filter(
        (product) => product.producerId && product.producerId !== producerId,
    )

    const hasAssignedFilters = Boolean(
        query.trim() || statusFilter || productTypeFilter || featuredFilter,
    )

    function clearAssignedFilters() {
        setQuery("")
        setStatusFilter("")
        setProductTypeFilter("")
        setFeaturedFilter("")
        setPage(0)
    }

    function openPicker() {
        setAvailableQuery("")
        setAvailablePage(0)
        setSelectedProductIds([])
        setIsPickerOpen(true)
    }

    function closePicker() {
        if (isMutating) {
            return
        }

        setIsPickerOpen(false)
        setSelectedProductIds([])
        setIsReassignmentConfirmOpen(false)
    }

    function toggleProduct(product: ProducerProductRecord) {
        if (product.producerId === producerId) {
            return
        }

        setSelectedProductIds((current) =>
            current.includes(product.id)
                ? current.filter((id) => id !== product.id)
                : [...current, product.id],
        )
    }

    async function assignSelectedProducts() {
        if (!producerId || selectedProductIds.length === 0) {
            return
        }

        setIsMutating(true)

        try {
            for (const productId of selectedProductIds) {
                await assignProductToProducer(producerId, productId)
            }

            setIsPickerOpen(false)
            setSelectedProductIds([])
            setIsReassignmentConfirmOpen(false)
            await loadAssignedProducts()
            onNotice({
                type: "success",
                message:
                    selectedProductIds.length === 1
                        ? "Producto asociado correctamente."
                        : `${selectedProductIds.length} productos asociados correctamente.`,
            })
        } catch (error) {
            setIsPickerOpen(false)
            setSelectedProductIds([])
            await loadAssignedProducts()
            onNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsMutating(false)
            setIsReassignmentConfirmOpen(false)
        }
    }

    function requestAssignment() {
        if (productsToReassign.length > 0) {
            setIsReassignmentConfirmOpen(true)
            return
        }

        void assignSelectedProducts()
    }

    async function removeSelectedProduct() {
        if (!producerId || !productToRemove) {
            return
        }

        setIsMutating(true)

        try {
            await removeProductFromProducer(producerId, productToRemove.id)
            setProductToRemove(null)
            await loadAssignedProducts()
            onNotice({
                type: "success",
                message: "Producto retirado del productor correctamente.",
            })
        } catch (error) {
            setProductToRemove(null)
            onNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsMutating(false)
        }
    }

    return (
        <>
            <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <Link2 size={17} className="text-alquimia-gold" />
                            <h2 className="text-[15px] font-semibold text-alquimia-black">
                                Productos de este productor
                            </h2>
                        </div>

                        <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
                            Estos productos aparecerán en la sección “Productos de esta finca”.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openPicker}
                        disabled={!producerId || isLoading}
                        className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-alquimia-black px-4 text-[12px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Plus size={14} />
                        Asociar productos
                    </button>
                </div>

                {!producerId ? (
                    <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-4 text-[12px] leading-5 text-alquimia-muted">
                        Guarda primero el productor. Después podrás relacionarlo con productos.
                    </div>
                ) : (
                    <>
                        <div className="mt-4 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                            <div className="relative">
                                <Search
                                    size={15}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-alquimia-muted"
                                />
                                <input
                                    type="search"
                                    value={query}
                                    onChange={(event) => {
                                        setQuery(event.target.value)
                                        setPage(0)
                                    }}
                                    placeholder="Buscar producto asociado"
                                    className="h-9 w-full rounded-lg border border-alquimia-border bg-alquimia-soft pl-9 pr-3 text-[12px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </div>

                            <select
                                value={statusFilter}
                                onChange={(event) => {
                                    setStatusFilter(event.target.value as "" | ProducerProductStatus)
                                    setPage(0)
                                }}
                                className="h-9 min-w-0 rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-medium text-alquimia-black outline-none focus:border-alquimia-black"
                                aria-label="Filtrar productos asociados por estado"
                            >
                                <option value="">Todos los estados</option>
                                <option value="PUBLISHED">Publicados</option>
                                <option value="DRAFT">Borradores</option>
                                <option value="ARCHIVED">Archivados</option>
                            </select>

                            <select
                                value={productTypeFilter}
                                onChange={(event) => {
                                    setProductTypeFilter(event.target.value as "" | "STANDARD" | "VARIABLE")
                                    setPage(0)
                                }}
                                className="h-9 min-w-0 rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-medium text-alquimia-black outline-none focus:border-alquimia-black"
                                aria-label="Filtrar productos asociados por tipo"
                            >
                                <option value="">Todos los tipos</option>
                                <option value="STANDARD">Producto simple</option>
                                <option value="VARIABLE">Con presentaciones</option>
                            </select>

                            <select
                                value={featuredFilter}
                                onChange={(event) => {
                                    setFeaturedFilter(event.target.value as "" | "true" | "false")
                                    setPage(0)
                                }}
                                className="h-9 min-w-0 rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-medium text-alquimia-black outline-none focus:border-alquimia-black"
                                aria-label="Filtrar productos asociados destacados"
                            >
                                <option value="">Todos</option>
                                <option value="true">Solo destacados</option>
                                <option value="false">No destacados</option>
                            </select>

                            {hasAssignedFilters && (
                                <button
                                    type="button"
                                    onClick={clearAssignedFilters}
                                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-[11px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream sm:col-span-2 sm:justify-self-end"
                                >
                                    <FilterX size={13} />
                                    Limpiar
                                </button>
                            )}
                        </div>

                        <div className="mt-4 overflow-hidden rounded-xl border border-alquimia-border">
                            {isLoading ? (
                                <div className="flex items-center justify-center gap-2 px-4 py-10 text-[12px] text-alquimia-muted">
                                    <LoaderCircle size={16} className="animate-spin" />
                                    Cargando productos...
                                </div>
                            ) : products.length === 0 ? (
                                <div className="px-4 py-10 text-center">
                                    <Package
                                        size={24}
                                        className="mx-auto text-alquimia-muted"
                                    />
                                    <p className="mt-2 text-[13px] font-semibold text-alquimia-black">
                                        {hasAssignedFilters
                                            ? "No se encontraron productos"
                                            : "Todavía no hay productos asociados"}
                                    </p>
                                    {!hasAssignedFilters && (
                                        <p className="mt-1 text-[12px] text-alquimia-muted">
                                            Usa “Asociar productos” para agregar el primero.
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="divide-y divide-alquimia-border">
                                    {products.map((product) => (
                                        <div
                                            key={product.id}
                                            className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="truncate text-[13px] font-semibold text-alquimia-black">
                                                        {product.name}
                                                    </p>
                                                    <span className="rounded-full bg-alquimia-soft px-2 py-0.5 text-[10px] font-semibold text-alquimia-muted">
                                                        {getStatusLabel(product.status)}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-[11px] text-alquimia-muted">
                                                    {product.primaryCategoryName} · {product.sku || product.slug || "Sin SKU"}
                                                </p>
                                            </div>

                                            <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                                                <span className="text-[12px] font-semibold text-alquimia-black">
                                                    {formatPrice(product)}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setProductToRemove(product)}
                                                    disabled={isMutating}
                                                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-alquimia-danger transition hover:bg-alquimia-danger/5 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    <Trash2 size={13} />
                                                    Quitar
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {totalElements > 0 && (
                            <div className="mt-3 flex flex-col gap-2 text-[11px] font-medium text-alquimia-muted sm:flex-row sm:items-center sm:justify-between">
                                <span>{totalElements} producto(s) asociado(s)</span>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setPage((current) => Math.max(0, current - 1))}
                                        disabled={page === 0 || isLoading}
                                        className="flex h-8 w-8 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-35"
                                        aria-label="Página anterior"
                                    >
                                        <ChevronLeft size={15} />
                                    </button>
                                    <span>
                                        Página {page + 1} de {totalPages}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setPage((current) =>
                                                Math.min(totalPages - 1, current + 1),
                                            )
                                        }
                                        disabled={page >= totalPages - 1 || isLoading}
                                        className="flex h-8 w-8 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-35"
                                        aria-label="Página siguiente"
                                    >
                                        <ChevronRight size={15} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {isPickerOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-alquimia-black/40 px-4 py-6">
                    <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-alquimia-white shadow-2xl">
                        <div className="flex items-start justify-between border-b border-alquimia-border px-5 py-4">
                            <div>
                                <h2 className="text-[17px] font-semibold text-alquimia-black">
                                    Asociar productos
                                </h2>
                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    Selecciona los productos que pertenecen a {producerName || "este productor"}.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closePicker}
                                disabled={isMutating}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-50"
                                aria-label="Cerrar"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <div className="border-b border-alquimia-border px-5 py-4">
                            <div className="relative">
                                <Search
                                    size={16}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-alquimia-muted"
                                />
                                <input
                                    type="search"
                                    value={availableQuery}
                                    onChange={(event) => {
                                        setSelectedProductIds([])
                                        setAvailableQuery(event.target.value)
                                        setAvailablePage(0)
                                    }}
                                    placeholder="Buscar en todos los productos"
                                    className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-soft pl-10 pr-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                />
                            </div>
                        </div>

                        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                            {isLoadingAvailable ? (
                                <div className="flex items-center justify-center gap-2 py-14 text-[13px] text-alquimia-muted">
                                    <LoaderCircle size={17} className="animate-spin" />
                                    Cargando productos...
                                </div>
                            ) : availableProducts.length === 0 ? (
                                <div className="py-14 text-center text-[13px] text-alquimia-muted">
                                    No se encontraron productos.
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {availableProducts.map((product) => {
                                        const isAlreadyAssigned =
                                            product.producerId === producerId
                                        const isAssignedElsewhere = Boolean(
                                            product.producerId &&
                                                product.producerId !== producerId,
                                        )
                                        const isSelected =
                                            selectedProductIds.includes(product.id)

                                        return (
                                            <label
                                                key={product.id}
                                                className={`flex items-start gap-3 rounded-xl border px-4 py-3 transition ${
                                                    isAlreadyAssigned
                                                        ? "cursor-default border-alquimia-border bg-alquimia-soft/70"
                                                        : "cursor-pointer border-alquimia-border hover:border-alquimia-black"
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={isAlreadyAssigned || isSelected}
                                                    disabled={isAlreadyAssigned || isMutating}
                                                    onChange={() => toggleProduct(product)}
                                                    className="mt-1 h-4 w-4 rounded border-alquimia-border"
                                                />

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                                                        <p className="truncate text-[13px] font-semibold text-alquimia-black">
                                                            {product.name}
                                                        </p>
                                                        <span className="shrink-0 text-[12px] font-semibold text-alquimia-black">
                                                            {formatPrice(product)}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-[11px] text-alquimia-muted">
                                                        {product.primaryCategoryName} · {product.sku || product.slug || "Sin SKU"}
                                                    </p>
                                                    {isAlreadyAssigned && (
                                                        <p className="mt-1 text-[11px] font-semibold text-alquimia-success">
                                                            Ya está asociado a este productor
                                                        </p>
                                                    )}
                                                    {isAssignedElsewhere && (
                                                        <p className="mt-1 text-[11px] font-semibold text-alquimia-gold">
                                                            Actualmente pertenece a {product.producerName || "otro productor"}. Al asignarlo se moverá.
                                                        </p>
                                                    )}
                                                </div>
                                            </label>
                                        )
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-3 border-t border-alquimia-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3 text-[11px] font-medium text-alquimia-muted">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedProductIds([])
                                        setAvailablePage((current) =>
                                            Math.max(0, current - 1),
                                        )
                                    }}
                                    disabled={availablePage === 0 || isLoadingAvailable}
                                    className="flex h-8 w-8 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-35"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeft size={15} />
                                </button>
                                <span>
                                    Página {availablePage + 1} de {availableTotalPages}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedProductIds([])
                                        setAvailablePage((current) =>
                                            Math.min(
                                                availableTotalPages - 1,
                                                current + 1,
                                            ),
                                        )
                                    }}
                                    disabled={
                                        availablePage >= availableTotalPages - 1 ||
                                        isLoadingAvailable
                                    }
                                    className="flex h-8 w-8 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-35"
                                    aria-label="Página siguiente"
                                >
                                    <ChevronRight size={15} />
                                </button>
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={closePicker}
                                    disabled={isMutating}
                                    className="h-10 rounded-xl border border-alquimia-border px-4 text-[12px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:opacity-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    onClick={requestAssignment}
                                    disabled={selectedProductIds.length === 0 || isMutating}
                                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-alquimia-black px-4 text-[12px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isMutating && (
                                        <LoaderCircle size={14} className="animate-spin" />
                                    )}
                                    Asociar {selectedProductIds.length || ""}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {productToRemove && (
                <ConfirmationModal
                    title="Quitar producto"
                    description={`Se quitará ${productToRemove.name} de ${producerName || "este productor"}. El producto no será eliminado.`}
                    confirmLabel={isMutating ? "Quitando..." : "Quitar"}
                    isDanger
                    isLoading={isMutating}
                    onCancel={() => setProductToRemove(null)}
                    onConfirm={() => void removeSelectedProduct()}
                />
            )}

            {isReassignmentConfirmOpen && (
                <ConfirmationModal
                    title="Reasignar productos"
                    description={`${productsToReassign.length} producto(s) ya pertenecen a otro productor. Si continúas, se moverán a ${producerName || "este productor"}.`}
                    confirmLabel={isMutating ? "Asignando..." : "Sí, reasignar"}
                    isLoading={isMutating}
                    onCancel={() => setIsReassignmentConfirmOpen(false)}
                    onConfirm={() => void assignSelectedProducts()}
                />
            )}
        </>
    )
}
