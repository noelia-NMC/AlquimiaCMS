import { useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Edit2,
  Eye,
  FilterX,
  Globe2,
  ImageOff,
  LoaderCircle,
  PackageOpen,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  Video,
  X,
} from "lucide-react";
import type { useProductsManagement } from "../../hooks/useProductsManagement";
import type {
  ProductLanguage,
  ProductListParams,
  ProductMediaSummaryResponse,
  ProductStatus,
  ProductSummaryResponse,
  ProductType,
} from "../../types/product.types";

type ProductsManagement = ReturnType<typeof useProductsManagement>;

interface ProductsListViewProps {
  management: ProductsManagement;
}

const pageSizeOptions = [5, 10, 25];

const statusLabels: Record<ProductStatus, string> = {
  DRAFT: "Borrador",
  PUBLISHED: "Publicado",
  ARCHIVED: "Archivado",
};

const statusClasses: Record<ProductStatus, string> = {
  DRAFT: "border-amber-200 bg-amber-50 text-amber-700",
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  ARCHIVED: "border-slate-200 bg-slate-100 text-slate-600",
};

const productTypeLabels: Record<ProductType, string> = {
  STANDARD: "Producto simple",
  VARIABLE: "Con presentaciones",
};

const languageLabels: Record<ProductLanguage, string> = {
  en: "English",
  es: "Español",
};

const sortOptions: Array<{
  value: NonNullable<ProductListParams["sortBy"]>;
  label: string;
}> = [
  { value: "displayOrder", label: "Orden de visualización" },
  { value: "name", label: "Nombre" },
  { value: "regularPrice", label: "Precio" },
  { value: "inventoryQuantity", label: "Inventario" },
  { value: "createdAt", label: "Fecha de creación" },
  { value: "updatedAt", label: "Última actualización" },
];

function formatCurrency(value: number, currencyCode: string) {
  try {
    return new Intl.NumberFormat("es-BO", {
      style: "currency",
      currency: currencyCode || "BOB",
      minimumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currencyCode || "BOB"}`;
  }
}

function getInventoryLabel(product: ProductSummaryResponse) {
  if (!product.trackInventory) {
    return "Sin control";
  }

  if (product.inventoryQuantity <= 0 && product.allowBackorder) {
    return "0 · admite reserva";
  }

  return `${product.inventoryQuantity} unidad${
    product.inventoryQuantity === 1 ? "" : "es"
  }`;
}

function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusClasses[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function ProductImage({
  media,
  productName,
  onPreview,
}: {
  media: ProductMediaSummaryResponse | null;
  productName: string;
  onPreview: (media: ProductMediaSummaryResponse) => void;
}) {
  if (!media?.url) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft text-alquimia-muted">
        <ImageOff size={20} />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onPreview(media)}
      className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-alquimia-border bg-alquimia-soft"
      aria-label={`Ver archivo de ${productName}`}
    >
      {media.mediaType === "VIDEO" ? (
        <span className="flex h-full w-full items-center justify-center bg-alquimia-black text-alquimia-white">
          <Video size={22} />
        </span>
      ) : (
        <img
          src={media.url}
          alt={media.altText || productName}
          className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
        />
      )}

      <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
        <Eye size={17} />
      </span>
    </button>
  );
}

function ImagePreviewModal({
  media,
  onClose,
}: {
  media: ProductMediaSummaryResponse | null;
  onClose: () => void;
}) {
  if (!media) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Vista previa del archivo del producto"
    >
      <div className="relative max-h-[88vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-alquimia-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-alquimia-black/75 text-white transition hover:bg-alquimia-black"
          aria-label="Cerrar vista previa"
        >
          <X size={18} />
        </button>

        {media.mediaType === "VIDEO" ? (
          <video
            src={media.url}
            controls
            autoPlay
            className="max-h-[82vh] w-full object-contain"
          />
        ) : (
          <img
            src={media.url}
            alt={media.altText || "Imagen del producto"}
            className="max-h-[82vh] w-full object-contain"
          />
        )}

        {(media.altText || media.caption) && (
          <div className="border-t border-alquimia-border px-5 py-4">
            <p className="text-[13px] font-semibold text-alquimia-black">
              {media.altText || "Archivo del producto"}
            </p>

            {media.caption && (
              <p className="mt-1 text-[12px] text-alquimia-muted">
                {media.caption}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function DeleteProductModal({
  product,
  isDeleting,
  onCancel,
  onConfirm,
}: {
  product: ProductSummaryResponse | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!product) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-list-product-title"
    >
      <div className="w-full max-w-[400px] rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-6 text-center shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
          <AlertTriangle size={27} />
        </div>

        <h2
          id="delete-list-product-title"
          className="mt-4 text-[18px] font-semibold text-alquimia-black"
        >
          Eliminar producto
        </h2>

        <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
          ¿Seguro que deseas eliminar{" "}
          <span className="font-semibold text-alquimia-black">
            {product.name || "este producto"}
          </span>
          ? Esta acción no se puede deshacer.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="h-10 rounded-lg border border-alquimia-border bg-alquimia-white px-5 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-[13px] font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            {isDeleting ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductLanguageMenu({
  language,
  isOpen,
  onToggle,
  onSelect,
}: {
  language: ProductLanguage;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (language: ProductLanguage) => void;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream"
      >
        <Globe2 size={15} />
        {languageLabels[language]}
        <ChevronDown size={14} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 z-30 w-40 rounded-xl border border-alquimia-border bg-alquimia-white p-1.5 shadow-xl">
          {(["en", "es"] as ProductLanguage[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSelect(item)}
              className="flex h-9 w-full items-center justify-between rounded-lg px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
            >
              {languageLabels[item]}
              {language === item && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductsListView({ management }: ProductsListViewProps) {
  const [previewMedia, setPreviewMedia] =
    useState<ProductMediaSummaryResponse | null>(null);
  const [productToDelete, setProductToDelete] =
    useState<ProductSummaryResponse | null>(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const {
    products,
    productPage,
    categories,
    producers,
    listParams,
    query,
    language,
    isLoadingProducts,
    isLoadingProduct,
    deletingProductId,
    isLanguageOpen,
    isCategoryContext,
    contextualCategoryId,
  } = management;

  const currentPage = productPage.page;
  const pageSize = productPage.size || listParams.size || 10;
  const firstVisible =
    productPage.totalElements > 0 ? currentPage * pageSize + 1 : 0;
  const lastVisible = Math.min(
    currentPage * pageSize + products.length,
    productPage.totalElements,
  );
  const hasFilters = Boolean(
    query.trim() ||
      listParams.status ||
      listParams.productType ||
      (!isCategoryContext && listParams.primaryCategoryId) ||
      listParams.producerId ||
      listParams.isFeatured !== undefined,
  );

  function updateListParams(nextParams: Partial<ProductListParams>) {
    management.handleListParamsChange({
      ...nextParams,
      page: nextParams.page ?? 0,
    });
  }

  function resetFilters() {
    management.setQuery("");
    management.handleListParamsChange({
      status: undefined,
      productType: undefined,
      primaryCategoryId: contextualCategoryId,
      producerId: undefined,
      isFeatured: undefined,
      page: 0,
    });
  }

  async function confirmDelete() {
    if (!productToDelete) {
      return;
    }

    const deleted = await management.handleDeleteFromList(productToDelete);

    if (deleted) {
      setProductToDelete(null);

      if (products.length === 1 && currentPage > 0) {
        management.handleListParamsChange({ page: currentPage - 1 });
      }
    }
  }

  function openProduct(product: ProductSummaryResponse) {
    void management.handleSelect(product);
  }

  return (
    <section className="space-y-7 font-alquimia-sans">
      <ImagePreviewModal
        media={previewMedia}
        onClose={() => setPreviewMedia(null)}
      />

      <DeleteProductModal
        product={productToDelete}
        isDeleting={deletingProductId === productToDelete?.id}
        onCancel={() => setProductToDelete(null)}
        onConfirm={() => void confirmDelete()}
      />

      {isLoadingProduct && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-alquimia-white/70 backdrop-blur-[1px]">
          <div className="flex items-center gap-3 rounded-xl border border-alquimia-border bg-alquimia-white px-5 py-4 text-[13px] font-semibold text-alquimia-black shadow-xl">
            <LoaderCircle
              size={18}
              className="animate-spin text-alquimia-gold"
            />
            Cargando producto...
          </div>
        </div>
      )}

      <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
            Productos
          </h1>
          <p className="mt-2 text-[13px] text-alquimia-muted">
            Administra el catálogo, sus precios, inventario y contenido.
          </p>
        </div>

        <button
          type="button"
          onClick={management.handleCreate}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[14px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90"
        >
          <Plus size={16} />
          Crear producto
        </button>
      </header>

      <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-alquimia-border p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:w-80">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-alquimia-black"
            />

            <input
              type="search"
              value={query}
              onChange={(event) => management.setQuery(event.target.value)}
              placeholder="Buscar por nombre o código"
              className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-soft px-4 pl-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFiltersOpen((current) => !current)}
              className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-4 text-[13px] font-semibold transition ${
                isFiltersOpen || hasFilters
                  ? "border-alquimia-black bg-alquimia-black text-alquimia-white"
                  : "border-alquimia-border bg-alquimia-white text-alquimia-black hover:bg-alquimia-cream"
              }`}
            >
              <SlidersHorizontal size={15} />
              Filtros
              {hasFilters && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-alquimia-gold px-1 text-[10px] font-bold text-alquimia-black">
                  Activos
                </span>
              )}
            </button>

            <ProductLanguageMenu
              language={language}
              isOpen={isLanguageOpen}
              onToggle={() => {
                management.setIsLanguageOpen((current) => !current);
              }}
              onSelect={management.handleLanguageSelect}
            />

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream"
              >
                <FilterX size={15} />
                Limpiar
              </button>
            )}
          </div>
        </div>

        {isFiltersOpen && (
        <div
          className={`mx-5 mb-5 mt-4 grid gap-3 rounded-xl border border-alquimia-border bg-alquimia-soft/50 p-3 sm:grid-cols-2 lg:grid-cols-3 ${
            isCategoryContext ? "xl:grid-cols-5" : "xl:grid-cols-6"
          }`}
        >
          <select
            value={listParams.status ?? ""}
            onChange={(event) =>
              updateListParams({
                status: (event.target.value || undefined) as
                  | ProductStatus
                  | undefined,
              })
            }
            className="h-10 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold text-alquimia-black outline-none focus:border-alquimia-gold"
            aria-label="Filtrar por estado"
          >
            <option value="">Todos los estados</option>
            <option value="PUBLISHED">Publicados</option>
            <option value="DRAFT">Borradores</option>
            <option value="ARCHIVED">Archivados</option>
          </select>

          <select
            value={listParams.productType ?? ""}
            onChange={(event) =>
              updateListParams({
                productType: (event.target.value || undefined) as
                  | ProductType
                  | undefined,
              })
            }
            className="h-10 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold text-alquimia-black outline-none focus:border-alquimia-gold"
            aria-label="Filtrar por tipo"
          >
            <option value="">Todos los tipos</option>
            <option value="STANDARD">Producto simple</option>
            <option value="VARIABLE">Con presentaciones</option>
          </select>

          {!isCategoryContext && (
            <select
              value={listParams.primaryCategoryId ?? ""}
              onChange={(event) =>
                updateListParams({
                  primaryCategoryId: event.target.value || undefined,
                })
              }
              className="h-10 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold text-alquimia-black outline-none focus:border-alquimia-gold"
              aria-label="Filtrar por categoría"
            >
              <option value="">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.parentName
                    ? `${category.parentName} / ${category.name}`
                    : category.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={listParams.producerId ?? ""}
            onChange={(event) =>
              updateListParams({
                producerId: event.target.value || undefined,
              })
            }
            className="h-10 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold text-alquimia-black outline-none focus:border-alquimia-gold"
            aria-label="Filtrar por productor"
          >
            <option value="">Todos los productores</option>
            {producers.map((producer) => (
              <option key={producer.id} value={producer.id}>
                {producer.name}
              </option>
            ))}
          </select>

          <select
            value={
              listParams.isFeatured === undefined
                ? ""
                : String(listParams.isFeatured)
            }
            onChange={(event) =>
              updateListParams({
                isFeatured:
                  event.target.value === ""
                    ? undefined
                    : event.target.value === "true",
              })
            }
            className="h-10 min-w-0 rounded-xl border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold text-alquimia-black outline-none focus:border-alquimia-gold"
            aria-label="Filtrar productos destacados"
          >
            <option value="">Todos</option>
            <option value="true">Solo destacados</option>
            <option value="false">No destacados</option>
          </select>

          <div className="flex min-w-0">
            <select
              value={listParams.sortBy ?? "displayOrder"}
              onChange={(event) =>
                updateListParams({
                  sortBy: event.target.value as NonNullable<
                    ProductListParams["sortBy"]
                  >,
                })
              }
              className="h-10 min-w-0 flex-1 rounded-l-xl border border-r-0 border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold text-alquimia-black outline-none focus:border-alquimia-gold"
              aria-label="Ordenar productos"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                updateListParams({
                  sortDir: listParams.sortDir === "desc" ? "asc" : "desc",
                })
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-r-xl border border-alquimia-border bg-alquimia-white text-alquimia-black transition hover:bg-alquimia-cream"
              title={
                listParams.sortDir === "desc"
                  ? "Orden descendente"
                  : "Orden ascendente"
              }
              aria-label="Cambiar dirección del orden"
            >
              <ChevronsUpDown size={15} />
            </button>
          </div>
        </div>
        )}
      </div>

      <div className="space-y-3">
        {isLoadingProducts && (
          <div className="flex min-h-52 items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-white text-[13px] font-semibold text-alquimia-muted shadow-sm">
            <LoaderCircle
              size={19}
              className="mr-2 animate-spin text-alquimia-gold"
            />
            Cargando productos...
          </div>
        )}

        {!isLoadingProducts && products.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead className="bg-alquimia-soft">
                  <tr className="border-b border-alquimia-border text-[12px] font-bold uppercase text-alquimia-black">
                    <th className="px-5 py-4">Producto</th>
                    <th className="px-4 py-4">Imagen</th>
                    <th className="px-4 py-4">Categoría</th>
                    <th className="px-4 py-4">Precio</th>
                    <th className="px-4 py-4">Inventario</th>
                    <th className="px-4 py-4">Estado</th>
                    <th className="px-5 py-4 text-right">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b border-alquimia-border last:border-b-0 hover:bg-alquimia-soft/40"
                    >
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => openProduct(product)}
                          className="max-w-[250px] text-left"
                        >
                          <span className="flex items-center gap-2">
                            <span className="truncate text-[14px] font-semibold text-alquimia-black transition hover:text-alquimia-gold">
                              {product.name || "Producto sin nombre"}
                            </span>
                            {product.isFeatured && (
                              <Star
                                size={13}
                                className="shrink-0 fill-alquimia-gold text-alquimia-gold"
                              />
                            )}
                          </span>
                          <span className="mt-1 block truncate text-[11px] text-alquimia-muted">
                            {product.sku || "Código automático"} · {productTypeLabels[product.productType]}
                          </span>
                        </button>
                      </td>

                      <td className="px-4 py-4">
                        <ProductImage
                          media={product.mainMedia}
                          productName={product.name}
                          onPreview={setPreviewMedia}
                        />
                      </td>

                      <td className="max-w-[180px] px-4 py-4 text-[12px] font-medium text-alquimia-black">
                        <span className="block truncate">
                          {product.primaryCategoryName || "Sin categoría"}
                        </span>
                        {product.producerName && (
                          <span className="mt-1 block truncate text-[11px] font-normal text-alquimia-muted">
                            {product.producerName}
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-[12px] font-semibold text-alquimia-black">
                        {formatCurrency(product.regularPrice, product.currencyCode)}
                      </td>

                      <td
                        className={`whitespace-nowrap px-4 py-4 text-[12px] font-medium ${
                          product.trackInventory &&
                          product.inventoryQuantity <= 0 &&
                          !product.allowBackorder
                            ? "text-red-600"
                            : "text-alquimia-black"
                        }`}
                      >
                        {getInventoryLabel(product)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <ProductStatusBadge status={product.status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => openProduct(product)}
                            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-alquimia-black transition hover:text-alquimia-gold"
                          >
                            <Edit2 size={14} />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setProductToDelete(product)}
                            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-red-600 transition hover:text-red-700"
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
          </div>
        )}

        {!isLoadingProducts && products.length === 0 && (
          <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed border-alquimia-border bg-alquimia-white px-5 text-center shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-alquimia-cream text-alquimia-gold">
              <PackageOpen size={24} />
            </div>

            <h2 className="mt-4 text-[15px] font-semibold text-alquimia-black">
              {hasFilters
                ? "No encontramos productos"
                : "Aún no existen productos"}
            </h2>

            <p className="mt-1 max-w-sm text-[12px] leading-5 text-alquimia-muted">
              {hasFilters
                ? "Prueba cambiando o limpiando los filtros del listado."
                : "Crea el primer producto para comenzar a organizar el catálogo."}
            </p>

            {hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-alquimia-border px-4 text-[12px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream"
              >
                <FilterX size={14} />
                Limpiar filtros
              </button>
            ) : (
              <button
                type="button"
                onClick={management.handleCreate}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-alquimia-black px-4 text-[12px] font-semibold text-white transition hover:bg-alquimia-black/90"
              >
                <Plus size={14} />
                Crear producto
              </button>
            )}
          </div>
        )}
      </div>

      {!isLoadingProducts && productPage.totalElements > 0 && (
        <footer className="flex flex-col gap-4 rounded-2xl border border-alquimia-border bg-alquimia-white px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-[12px] font-semibold text-alquimia-muted">
            Mostrando{" "}
            <span className="text-alquimia-black">
              {firstVisible}–{lastVisible}
            </span>{" "}
            de{" "}
            <span className="text-alquimia-black">
              {productPage.totalElements}
            </span>{" "}
            productos
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            <select
              value={pageSize}
              onChange={(event) =>
                updateListParams({
                  size: Number(event.target.value),
                })
              }
              className="h-9 rounded-lg border border-alquimia-border bg-alquimia-white px-3 text-[12px] font-semibold text-alquimia-black outline-none focus:border-alquimia-gold"
              aria-label="Productos por página"
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option} por página
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => updateListParams({ page: currentPage - 1 })}
                disabled={productPage.first}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-alquimia-border text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página anterior"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="min-w-24 text-center text-[12px] font-semibold text-alquimia-black">
                Página {currentPage + 1} de{" "}
                {Math.max(productPage.totalPages, 1)}
              </span>

              <button
                type="button"
                onClick={() => updateListParams({ page: currentPage + 1 })}
                disabled={productPage.last}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-alquimia-border text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página siguiente"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </footer>
      )}
    </section>
  );
}