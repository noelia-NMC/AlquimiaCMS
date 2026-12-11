import {
    Package,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    Trash2,
} from "lucide-react"

import { OptimizedImage } from "../../../components/common/OptimizedImage"

import type {
    WholesalersController,
} from "../hooks/useWholesalersManagement"

import {
    formatMoney,
} from "../utils/wholesalerFormatters"

import {
    Pagination,
} from "./WholesaleUi"

export function ProductsSection({
    c,
}: {
    c: WholesalersController
}) {
    return (
        <section>
            <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-alquimia-border px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                        <div className="relative w-full sm:max-w-[320px]">
                            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2" />

                            <input
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/70 pl-11 pr-4 text-[13px] outline-none focus:border-alquimia-gold"
                                value={c.productSearch}
                                onChange={(e) => {
                                    c.setProductSearch(e.target.value)
                                    c.setProductPage(0)
                                }}
                                placeholder="Buscar producto"
                            />
                        </div>

                        <select
                            className="h-11 rounded-xl border border-alquimia-border bg-white px-4 text-[13px] font-semibold outline-none focus:border-alquimia-gold"
                            value={c.productActive}
                            onChange={(e) => {
                                c.setProductActive(
                                    e.target.value as
                                        | "ALL"
                                        | "true"
                                        | "false",
                                )
                                c.setProductPage(0)
                            }}
                        >
                            <option value="ALL">
                                Todos
                            </option>

                            <option value="true">
                                Activos
                            </option>

                            <option value="false">
                                Inactivos
                            </option>
                        </select>
                    </div>

                    <button
                        type="button"
                        onClick={c.openCreateProduct}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-white"
                    >
                        <Plus size={16} />
                        Habilitar producto
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[980px] border-collapse text-left">
                        <thead>
                            <tr className="border-b border-alquimia-border bg-alquimia-soft">
                                <th className="px-5 py-4 text-[12px] font-bold uppercase">
                                    Producto
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase">
                                    Precio normal
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase">
                                    Precio mayorista
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase">
                                    Mínimo
                                </th>

                                <th className="px-5 py-4 text-[12px] font-bold uppercase">
                                    Estado
                                </th>

                                <th className="px-5 py-4 text-right text-[12px] font-bold uppercase">
                                    Acciones
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {c.loadingProducts && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-12 text-center text-sm text-alquimia-muted"
                                    >
                                        Cargando productos...
                                    </td>
                                </tr>
                            )}

                            {!c.loadingProducts &&
                                c.products.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-5 py-12 text-center text-sm text-alquimia-muted"
                                        >
                                            No existen productos
                                            mayoristas.
                                        </td>
                                    </tr>
                                )}

                            {!c.loadingProducts &&
                                c.products.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="border-b border-alquimia-border transition last:border-b-0 hover:bg-alquimia-soft/50"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                {product.mainImageUrl ? (
                                                    <OptimizedImage
                                                        src={
                                                            product.mainImageUrl
                                                        }
                                                        alt={
                                                            product.productName
                                                        }
                                                        wrapperClassName="h-11 w-11 rounded-xl border border-alquimia-border"
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border bg-alquimia-cream">
                                                        <Package
                                                            size={17}
                                                        />
                                                    </div>
                                                )}

                                                <div>
                                                    <p className="text-[14px] font-semibold">
                                                        {
                                                            product.productName
                                                        }
                                                    </p>

                                                    <p className="mt-1 text-[12px] text-alquimia-muted">
                                                        {product.productSku ||
                                                            "Sin SKU"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-[13px]">
                                            {formatMoney(
                                                product.regularPrice,
                                                product.currencyCode,
                                            )}
                                        </td>

                                        <td className="px-5 py-4 text-[13px] font-semibold">
                                            {formatMoney(
                                                product.wholesaleUnitPrice,
                                                product.currencyCode,
                                            )}
                                        </td>

                                        <td className="px-5 py-4 text-[13px]">
                                            {product.minimumQuantity} unidades
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${
                                                    product.isActive
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-alquimia-cream text-alquimia-muted"
                                                }`}
                                            >
                                                {product.isActive
                                                    ? "Activo"
                                                    : "Inactivo"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-4">
                                                <button
                                                    onClick={() =>
                                                        void c.openEditProduct(
                                                            product,
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold"
                                                >
                                                    <Pencil size={14} />
                                                    Editar
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        void c.toggleProduct(
                                                            product,
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold"
                                                >
                                                    <RefreshCw size={14} />

                                                    {product.isActive
                                                        ? "Desactivar"
                                                        : "Activar"}
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        c.setSelectedProduct(
                                                            product,
                                                        )
                                                        c.setProductModal(
                                                            "delete",
                                                        )
                                                    }}
                                                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-red-500"
                                                >
                                                    <Trash2 size={14} />
                                                    Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>

                <Pagination
                    page={c.productPage}
                    totalPages={c.productTotalPages}
                    totalElements={c.productTotal}
                    pageSize={c.productPageSize}
                    noun="productos"
                    onPageChange={c.setProductPage}
                    onPageSizeChange={(size) => {
                        c.setProductPageSize(size)
                        c.setProductPage(0)
                    }}
                />
            </div>
        </section>
    )
}