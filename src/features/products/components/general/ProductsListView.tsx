import { useMemo, useState } from "react"
import {
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Eye,
    Plus,
    Search,
    Trash2,
    X,
} from "lucide-react"
import type { ProductImage, ProductLanguage, ProductRecord } from "../../types/product.types"
import { ProductLanguageSelector } from "./ProductLanguageSelector"
import { ProductStatusBadge } from "./ProductStatusBadge"

interface ProductsListViewProps {
    products: ProductRecord[]
    totalCount: number
    query: string
    language: ProductLanguage
    isLoading: boolean
    isSaving?: boolean
    isLanguageOpen: boolean
    onQueryChange: (value: string) => void
    onLanguageToggle: () => void
    onLanguageSelect: (language: ProductLanguage) => void
    onSelect: (product: ProductRecord) => void
    onDelete?: (product: ProductRecord) => Promise<void> | void
    onCreate: () => void
}

type ProductFilter = "published" | "draft" | "all"

const pageSizeOptions = [5, 10, 25]

function getLocalizedValue(value: { es: string; en: string }, language: ProductLanguage) {
    return value[language] || value.es || value.en || "-"
}

function ProductImagePreview({
    image,
    label,
    onPreview,
}: {
    image: ProductImage | null
    label: string
    onPreview: (image: ProductImage) => void
}) {
    if (!image?.url) {
        return (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft text-[10px] font-semibold text-alquimia-muted">
                -
            </div>
        )
    }

    return (
        <button
            type="button"
            onClick={() => onPreview(image)}
            className="group relative h-12 w-12 overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-soft"
            title={label}
        >
            <img
                src={image.url}
                alt={image.name || label}
                className="h-full w-full object-cover transition group-hover:scale-105"
            />

            <span className="absolute inset-0 hidden items-center justify-center bg-black/35 text-white group-hover:flex">
                <Eye size={14} />
            </span>
        </button>
    )
}

function DeleteProductModal({
    product,
    isSaving,
    onCancel,
    onConfirm,
}: {
    product: ProductRecord | null
    isSaving: boolean
    onCancel: () => void
    onConfirm: () => void
}) {
    if (!product) {
        return null
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4">
            <div className="w-full max-w-[380px] rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-6 text-center shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-alquimia-gold/40 bg-alquimia-cream text-alquimia-gold">
                    <AlertTriangle size={30} />
                </div>

                <h2 className="mt-4 text-[18px] font-semibold text-alquimia-black">
                    Eliminar producto
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
                    ¿Seguro que deseas eliminar{" "}
                    <span className="font-semibold text-alquimia-black">
                        {product.name.es || product.name.en || "este producto"}
                    </span>
                    ? Esta acción no se puede deshacer.
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSaving}
                        className="h-10 rounded-lg border border-alquimia-border bg-alquimia-white px-5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-alquimia-danger px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-danger/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Trash2 size={14} />
                        {isSaving ? "Eliminando..." : "Eliminar"}
                    </button>
                </div>
            </div>
        </div>
    )
}

export function ProductsListView({
    products,
    query,
    language,
    isLoading,
    isSaving = false,
    isLanguageOpen,
    onQueryChange,
    onLanguageToggle,
    onLanguageSelect,
    onSelect,
    onDelete,
    onCreate,
}: ProductsListViewProps) {
    const [filter, setFilter] = useState<ProductFilter>("all")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const [previewImage, setPreviewImage] = useState<ProductImage | null>(null)
    const [productToDelete, setProductToDelete] = useState<ProductRecord | null>(null)

    const filteredProducts = useMemo(() => {
        if (filter === "published") {
            return products.filter((product) => product.status === "published")
        }

        if (filter === "draft") {
            return products.filter((product) => product.status !== "published")
        }

        return products
    }, [products, filter])

    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize))
    const currentPage = Math.min(page, totalPages)
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    const visibleProducts = filteredProducts.slice(startIndex, endIndex)

    function handleFilterChange(value: ProductFilter) {
        setFilter(value)
        setPage(1)
    }

    function handlePageSizeChange(value: number) {
        setPageSize(value)
        setPage(1)
    }

    async function handleConfirmDelete() {
        if (!productToDelete || !onDelete) {
            setProductToDelete(null)
            return
        }

        const selectedProduct = productToDelete
        await onDelete(selectedProduct)
        setProductToDelete(null)
    }

    return (
        <section className="space-y-7 font-alquimia-sans">
            <DeleteProductModal
                product={productToDelete}
                isSaving={isSaving}
                onCancel={() => setProductToDelete(null)}
                onConfirm={() => void handleConfirmDelete()}
            />

            <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-[13px] font-semibold text-alquimia-black">
                        Productos / Listado
                    </p>

                    <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Productos
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={onCreate}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90"
                >
                    <Plus size={16} />
                    Crear producto
                </button>
            </header>

            <div className="flex justify-center">
                <div className="inline-flex rounded-2xl border border-alquimia-border bg-alquimia-white p-1 shadow-sm">
                    <button
                        type="button"
                        onClick={() => handleFilterChange("published")}
                        className={`h-9 rounded-xl px-5 text-[13px] font-semibold transition ${
                            filter === "published"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-cream"
                        }`}
                    >
                        Publicados
                    </button>

                    <button
                        type="button"
                        onClick={() => handleFilterChange("draft")}
                        className={`h-9 rounded-xl px-5 text-[13px] font-semibold transition ${
                            filter === "draft"
                                ? "bg-alquimia-black text-alquimia-white"
                                : "text-alquimia-black hover:bg-alquimia-cream"
                        }`}
                    >
                        Borradores
                    </button>

                    <button
                        type="button"
                        onClick={() => handleFilterChange("all")}
                        className={`h-9 rounded-xl px-5 text-[13px] font-semibold transition ${
                            filter === "all"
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
                            placeholder="Buscar producto"
                            className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                        />
                    </div>

                    <ProductLanguageSelector
                        language={language}
                        isOpen={isLanguageOpen}
                        onToggle={onLanguageToggle}
                        onSelect={onLanguageSelect}
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1040px] border-collapse text-left">
                        <thead>
                            <tr className="border-b border-alquimia-border bg-alquimia-soft">
                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Producto
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Imágenes
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Categoría
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Productor
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase text-alquimia-black">
                                    Precio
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
                                        colSpan={7}
                                        className="px-5 py-12 text-center text-sm font-medium text-alquimia-muted"
                                    >
                                        Cargando productos...
                                    </td>
                                </tr>
                            )}

                            {!isLoading &&
                                visibleProducts.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="border-b border-alquimia-border transition hover:bg-alquimia-cream/40"
                                    >
                                        <td
                                            onClick={() => onSelect(product)}
                                            className="cursor-pointer px-5 py-4"
                                        >
                                            <p className="font-semibold text-alquimia-black">
                                                {getLocalizedValue(product.name, language)}
                                            </p>

                                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                                {product.sku || "Sin código (SKU)"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <ProductImagePreview
                                                    image={product.mainImage}
                                                    label="Imagen principal"
                                                    onPreview={setPreviewImage}
                                                />

                                                <ProductImagePreview
                                                    image={product.hoverImage}
                                                    label="Imagen al pasar el cursor"
                                                    onPreview={setPreviewImage}
                                                />
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-[13px] font-medium text-alquimia-black">
                                            {product.category || "-"}
                                        </td>

                                        <td className="px-5 py-4 text-[13px] font-medium text-alquimia-black">
                                            {product.producer || "-"}
                                        </td>

                                        <td className="px-5 py-4 text-[13px] font-semibold text-alquimia-black">
                                            {product.price ? `${product.price} BOB` : "-"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <ProductStatusBadge status={product.status} />
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() => onSelect(product)}
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-black transition hover:text-alquimia-gold"
                                                >
                                                    <Edit2 size={14} />
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setProductToDelete(product)}
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-alquimia-danger transition hover:text-alquimia-danger/80"
                                                >
                                                    <Trash2 size={14} />
                                                    Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                            {!isLoading && visibleProducts.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-12 text-center text-sm font-medium text-alquimia-muted"
                                    >
                                        No existen productos.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-4 border-t border-alquimia-border px-5 py-4 text-[13px] font-semibold text-alquimia-black lg:flex-row lg:items-center lg:justify-between">
                    <p>
                        Mostrando {filteredProducts.length > 0 ? startIndex + 1 : 0} a{" "}
                        {Math.min(endIndex, filteredProducts.length)} de{" "}
                        {filteredProducts.length} productos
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

            {previewImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
                    onClick={() => setPreviewImage(null)}
                >
                    <div
                        className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl bg-alquimia-white p-3"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setPreviewImage(null)}
                            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                        >
                            <X size={18} />
                        </button>

                        <img
                            src={previewImage.url}
                            alt={previewImage.name || "Vista previa"}
                            className="max-h-[82vh] w-full object-contain"
                        />

                        <div className="px-2 pb-1 pt-3">
                            <p className="text-[13px] font-semibold text-alquimia-black">
                                {previewImage.name || "Imagen del producto"}
                            </p>

                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                {previewImage.dimensions} · {previewImage.size}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </section>
    )
}