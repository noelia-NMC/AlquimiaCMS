import { useState } from "react"
import { ArrowLeft, ChevronDown, Trash2 } from "lucide-react"
import type {
    ProductAttributePayload,
    ProductAttributeRecord,
} from "../../services/productAttributeService"
import type {
    ProductOfferPayload,
    ProductOfferRecord,
} from "../../services/productOfferService"
import type { ProductRelatedRecord } from "../../services/productRelatedService"
import type {
    ProductVariantPayload,
    ProductVariantRecord,
} from "../../services/productVariantService"
import type {
    ProductCategoryOption,
    ProductLanguage,
    ProductPayload,
    ProductProducerOption,
    ProductRecord,
    ProductStatus,
} from "../../types/product.types"
import { ProductDropzone } from "./ProductDropzone"
import { ProductLanguageSelector } from "./ProductLanguageSelector"
import { ProductOffersSection } from "./ProductOffersSection"
import { ProductRelatedSection } from "./ProductRelatedSection"
import { ProductStatusBadge } from "./ProductStatusBadge"
import { ProductTabs } from "./ProductTabs"
import { ProductVariantsSection } from "./ProductVariantsSection"

type ProductRelationType = "RELATED" | "UPSELL" | "CROSS_SELL"
type ProductTab = "general" | "variants" | "offers" | "related"

interface ProductDetailViewProps {
    draft: ProductPayload
    categories: ProductCategoryOption[]
    producers: ProductProducerOption[]
    relatedProducts: ProductRelatedRecord[]
    availableRelatedProducts: ProductRecord[]
    variants: ProductVariantRecord[]
    variantDraft: ProductVariantPayload
    editingVariantId: string | null
    attributes: ProductAttributeRecord[]
    attributeDraft: ProductAttributePayload
    editingAttributeId: string | null
    offers: ProductOfferRecord[]
    offerDraft: ProductOfferPayload
    editingOfferId: string | null
    relatedProductId: string
    relationType: ProductRelationType
    language: ProductLanguage
    isCreating: boolean
    isSaving: boolean
    isActionsOpen: boolean
    isLanguageOpen: boolean
    error: string
    success: string
    onOpenRelatedProduct: (productId: string) => void
    onBack: () => void
    onDraftChange: (field: keyof ProductPayload, value: ProductPayload[keyof ProductPayload]) => void
    onLocalizedChange: (
        field: "name" | "slug" | "shortDescription" | "description" | "content",
        value: string,
    ) => void
    onNameChange: (value: string) => void
    onSave: () => void
    onDelete: () => void
    onSetStatus: (status: ProductStatus) => void
    onToggleActions: () => void
    onLanguageToggle: () => void
    onLanguageSelect: (language: ProductLanguage) => void
    onMainImageChange: (file: File | null) => void
    onHoverImageChange: (file: File | null) => void
    onRelatedProductChange: (productId: string) => void
    onRelationTypeChange: (relationType: ProductRelationType) => void
    onCreateRelatedProduct: () => void
    onDeleteRelatedProduct: (relatedId: string) => void
    onVariantChange: (
        field: keyof ProductVariantPayload,
        value: ProductVariantPayload[keyof ProductVariantPayload],
    ) => void
    editingRelatedId: string | null
    onEditRelatedProduct: (relatedProduct: ProductRelatedRecord) => void
    onCancelRelatedEdit: () => void
    onVariantOptionChange: (field: string, value: string) => void
    onEditVariant: (variant: ProductVariantRecord) => void
    onSaveVariant: () => void
    onDeleteVariant: (variantId: string) => void
    onCancelVariantEdit: () => void
    onAttributeChange: (
        field: keyof ProductAttributePayload,
        value: ProductAttributePayload[keyof ProductAttributePayload],
    ) => void
    onEditAttribute: (attribute: ProductAttributeRecord) => void
    onSaveAttribute: () => void
    onDeleteAttribute: (attributeId: string) => void
    onCancelAttributeEdit: () => void
    onOfferChange: (
        field: keyof ProductOfferPayload,
        value: ProductOfferPayload[keyof ProductOfferPayload],
    ) => void
    onEditOffer: (offer: ProductOfferRecord) => void
    onSaveOffer: () => void
    onDeleteOffer: (offerId: string) => void
    onCancelOfferEdit: () => void
}

export function ProductDetailView({
    draft,
    categories,
    producers,
    relatedProducts,
    availableRelatedProducts,
    variants,
    variantDraft,
    editingVariantId,
    offers,
    offerDraft,
    editingOfferId,
    relatedProductId,
    relationType,
    language,
    isCreating,
    isSaving,
    isActionsOpen,
    isLanguageOpen,
    editingRelatedId,
    onEditRelatedProduct,
    onCancelRelatedEdit,
    onOpenRelatedProduct,
    onBack,
    onDraftChange,
    onLocalizedChange,
    onNameChange,
    onSave,
    onDelete,
    onSetStatus,
    onToggleActions,
    onLanguageToggle,
    onLanguageSelect,
    onMainImageChange,
    onHoverImageChange,
    onRelatedProductChange,
    onRelationTypeChange,
    onCreateRelatedProduct,
    onDeleteRelatedProduct,
    onVariantChange,
    onVariantOptionChange,
    onEditVariant,
    onSaveVariant,
    onDeleteVariant,
    onCancelVariantEdit,
    onOfferChange,
    onEditOffer,
    onSaveOffer,
    onDeleteOffer,
    onCancelOfferEdit,
}: ProductDetailViewProps) {
    const languageLabel = language === "es" ? "Español" : "Inglés"
    const [currentTab, setCurrentTab] = useState<ProductTab>("general")

    return (
        <section className="space-y-5 font-alquimia-sans">
            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream"
                        aria-label="Volver a productos"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <h1 className="truncate text-[28px] font-medium leading-tight tracking-[-0.04em] text-alquimia-black">
                            {draft.name[language] || "Nuevo producto"}
                        </h1>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Editando contenido en {languageLabel}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 md:justify-end">
                    <ProductStatusBadge status={draft.status} />

                    <ProductLanguageSelector
                        language={language}
                        isOpen={isLanguageOpen}
                        onToggle={onLanguageToggle}
                        onSelect={onLanguageSelect}
                    />

                    <div className="relative flex">
                        <button
                            type="button"
                            onClick={onSave}
                            disabled={isSaving}
                            className="inline-flex h-9 items-center justify-center rounded-l-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSaving ? "Guardando..." : "Guardar"}
                        </button>

                        <button
                            type="button"
                            onClick={onToggleActions}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-r-md border-l border-alquimia-white/20 bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90"
                            aria-label="Abrir acciones"
                        >
                            <ChevronDown size={15} />
                        </button>

                        {isActionsOpen && (
                            <div className="absolute right-0 top-11 z-20 w-48 rounded-md border border-alquimia-border bg-alquimia-white p-2 shadow-xl">
                                <button
                                    type="button"
                                    onClick={onSave}
                                    className="flex h-9 w-full items-center rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                                >
                                    Guardar cambios
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        onSetStatus(draft.status === "published" ? "draft" : "published")
                                    }
                                    className="flex h-9 w-full items-center rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                                >
                                    {draft.status === "published" ? "Pasar a borrador" : "Publicar"}
                                </button>

                                {!isCreating && draft.status !== "archived" && (
                                    <button
                                        type="button"
                                        onClick={() => onSetStatus("archived")}
                                        className="flex h-9 w-full items-center rounded-md px-3 text-left text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-cream"
                                    >
                                        Archivar
                                    </button>
                                )}

                                {!isCreating && (
                                    <button
                                        type="button"
                                        onClick={onDelete}
                                        className="mt-2 flex h-9 w-full items-center gap-2 rounded-md bg-alquimia-danger px-3 text-left text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-danger/90"
                                    >
                                        <Trash2 size={14} />
                                        Eliminar
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ProductTabs value={currentTab} onChange={setCurrentTab} />

            {currentTab === "general" && (
                <div className="space-y-5">
                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                            <div className="mb-4">
                                <h2 className="text-[15px] font-semibold text-alquimia-black">
                                    Información del producto
                                </h2>
                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    Completa los textos que verá el cliente en la página del producto.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <label className="block">
                                    <span className="text-[13px] font-medium text-alquimia-black">
                                        Nombre del producto*
                                    </span>
                                    <input
                                        type="text"
                                        value={draft.name[language]}
                                        onChange={(event) => onNameChange(event.target.value)}
                                        placeholder="Ejemplo: Café Geisha"
                                        className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                    />
                                </label>

                                <label className="block">
                                    <span className="text-[13px] font-medium text-alquimia-black">
                                        Enlace del producto (Slug)*
                                    </span>
                                    <input
                                        type="text"
                                        value={draft.slug[language]}
                                        onChange={(event) =>
                                            onLocalizedChange("slug", event.target.value)
                                        }
                                        className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                    />
                                    <p className="mt-1 text-[12px] text-alquimia-muted">
                                        Se genera desde el nombre. Ejemplo: www.alquimia.com/productos/
                                        {draft.slug[language] || "nuevo-producto"}
                                    </p>
                                </label>

                                <label className="block">
                                    <span className="text-[13px] font-medium text-alquimia-black">
                                        Resumen para tarjetas
                                    </span>
                                    <input
                                        type="text"
                                        value={draft.shortDescription[language]}
                                        onChange={(event) =>
                                            onLocalizedChange("shortDescription", event.target.value)
                                        }
                                        placeholder="Texto corto para mostrar en listados o tarjetas."
                                        className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                    />
                                </label>

                                <label className="block">
                                    <span className="text-[13px] font-medium text-alquimia-black">
                                        Descripción principal
                                    </span>
                                    <textarea
                                        value={draft.description[language]}
                                        onChange={(event) =>
                                            onLocalizedChange("description", event.target.value)
                                        }
                                        rows={4}
                                        placeholder="Describe el producto de forma clara para el cliente."
                                        className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                                    />
                                </label>

                                <label className="block">
                                    <span className="text-[13px] font-medium text-alquimia-black">
                                        Información adicional
                                    </span>
                                    <textarea
                                        value={draft.content[language]}
                                        onChange={(event) =>
                                            onLocalizedChange("content", event.target.value)
                                        }
                                        rows={5}
                                        placeholder="Agrega detalles extra como proceso, notas, preparación o historia."
                                        className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black"
                                    />
                                </label>
                            </div>
                        </div>

                        <aside className="space-y-5">
                            <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                                <h2 className="text-[15px] font-semibold text-alquimia-black">
                                    Datos generales
                                </h2>

                                <div className="mt-4 space-y-4">
                                    <label className="block">
                                        <span className="text-[13px] font-medium text-alquimia-black">
                                            Categoría principal*
                                        </span>
                                        <select
                                            value={draft.primaryCategoryId}
                                            onChange={(event) =>
                                                onDraftChange("primaryCategoryId", event.target.value)
                                            }
                                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                        >
                                            <option value="">Seleccionar categoría</option>
                                            {categories.map((category) => (
                                                <option key={category.id} value={category.id}>
                                                    {category.name}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="block">
                                        <span className="text-[13px] font-medium text-alquimia-black">
                                            Productor / proveedor
                                        </span>
                                        <select
                                            value={draft.producerId}
                                            onChange={(event) =>
                                                onDraftChange("producerId", event.target.value)
                                            }
                                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                        >
                                            <option value="">Sin productor</option>
                                            {producers.map((producer) => (
                                                <option key={producer.id} value={producer.id}>
                                                    {producer.name}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="block">
                                        <span className="text-[13px] font-medium text-alquimia-black">
                                            Código del producto (SKU)*
                                        </span>
                                        <input
                                            type="text"
                                            value={draft.sku}
                                            onChange={(event) =>
                                                onDraftChange("sku", event.target.value)
                                            }
                                            placeholder="Se genera automáticamente"
                                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-soft px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                        />
                                        <p className="mt-1 text-[12px] text-alquimia-muted">
                                            Se genera automáticamente al escribir el nombre, pero puedes ajustarlo si hace falta.
                                        </p>
                                    </label>

                                    <label className="block">
                                        <span className="text-[13px] font-medium text-alquimia-black">
                                            Tipo de presentación
                                        </span>
                                        <select
                                            value={draft.productType}
                                            onChange={(event) =>
                                                onDraftChange("productType", event.target.value)
                                            }
                                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                        >
                                            <option value="STANDARD">Producto simple</option>
                                            <option value="VARIABLE">Producto con presentaciones</option>
                                        </select>
                                        <p className="mt-1 text-[12px] text-alquimia-muted">
                                            Usa presentaciones si el producto tiene tamaños, formatos o precios diferentes.
                                        </p>
                                    </label>
                                </div>
                            </div>

                            <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                                <h2 className="text-[15px] font-semibold text-alquimia-black">
                                    Información comercial
                                </h2>

                                <div className="mt-4 space-y-4">
                                    <label className="block">
                                        <span className="text-[13px] font-medium text-alquimia-black">
                                            Precio de venta*
                                        </span>
                                        <div className="mt-2 flex h-10 items-center rounded-md border border-alquimia-border bg-alquimia-white px-3">
                                            <input
                                                type="text"
                                                value={draft.price}
                                                onChange={(event) =>
                                                    onDraftChange("price", event.target.value)
                                                }
                                                placeholder="0"
                                                className="h-full flex-1 bg-transparent text-[13px] text-alquimia-black outline-none"
                                            />
                                            <span className="text-[12px] text-alquimia-muted">BOB</span>
                                        </div>
                                    </label>

                                    <label className="block">
                                        <span className="text-[13px] font-medium text-alquimia-black">
                                            Orden de aparición
                                        </span>
                                        <input
                                            type="number"
                                            min={0}
                                            value={draft.displayOrder}
                                            onChange={(event) =>
                                                onDraftChange("displayOrder", event.target.value)
                                            }
                                            className="mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black"
                                        />
                                        <p className="mt-1 text-[12px] text-alquimia-muted">
                                            Mientras más bajo sea el número, más arriba aparecerá.
                                        </p>
                                    </label>

                                    <label className="flex items-start gap-2">
                                        <input
                                            type="checkbox"
                                            checked={draft.isFeatured}
                                            onChange={(event) =>
                                                onDraftChange("isFeatured", event.target.checked)
                                            }
                                            className="mt-0.5 h-4 w-4 rounded border-alquimia-border"
                                        />
                                        <span className="text-[13px] font-medium text-alquimia-black">
                                            Mostrar como producto destacado
                                            <span className="mt-1 block text-[12px] font-normal text-alquimia-muted">
                                                Actívalo si debe verse en secciones principales o destacadas.
                                            </span>
                                        </span>
                                    </label>
                                </div>
                            </div>
                        </aside>
                    </div>

                    <div className="border border-alquimia-border bg-alquimia-white px-5 py-5">
                        <div className="mb-4">
                            <h2 className="text-[15px] font-semibold text-alquimia-black">
                                Imágenes del producto
                            </h2>
                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                Selecciona las imágenes y revisa la vista previa antes de guardar.
                            </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <ProductDropzone
                                label="Imagen principal"
                                image={draft.mainImage}
                                onChange={onMainImageChange}
                            />

                            <ProductDropzone
                                label="Imagen al pasar el cursor"
                                image={draft.hoverImage}
                                onChange={onHoverImageChange}
                            />
                        </div>
                    </div>
                </div>
            )}

            {currentTab === "variants" && (
                <ProductVariantsSection
                    isCreating={isCreating}
                    isSaving={isSaving}
                    variants={variants}
                    variantDraft={variantDraft}
                    editingVariantId={editingVariantId}
                    onVariantChange={onVariantChange}
                    onVariantOptionChange={onVariantOptionChange}
                    onEditVariant={onEditVariant}
                    onSaveVariant={onSaveVariant}
                    onDeleteVariant={onDeleteVariant}
                    onCancelVariantEdit={onCancelVariantEdit}
                />
            )}

            {currentTab === "offers" && (
                <ProductOffersSection
                    isCreating={isCreating}
                    isSaving={isSaving}
                    offers={offers}
                    variants={variants}
                    offerDraft={offerDraft}
                    editingOfferId={editingOfferId}
                    onOfferChange={onOfferChange}
                    onSaveOffer={onSaveOffer}
                    onEditOffer={onEditOffer}
                    onDeleteOffer={onDeleteOffer}
                    onCancelOfferEdit={onCancelOfferEdit}
                />
            )}

            {currentTab === "related" && (
                <ProductRelatedSection
                    isCreating={isCreating}
                    isSaving={isSaving}
                    relatedProducts={relatedProducts}
                    availableRelatedProducts={availableRelatedProducts}
                    relatedProductId={relatedProductId}
                    relationType={relationType}
                    editingRelatedId={editingRelatedId}
                    onRelatedProductChange={onRelatedProductChange}
                    onRelationTypeChange={onRelationTypeChange}
                    onCreateRelatedProduct={onCreateRelatedProduct}
                    onEditRelatedProduct={onEditRelatedProduct}
                    onDeleteRelatedProduct={onDeleteRelatedProduct}
                    onCancelRelatedEdit={onCancelRelatedEdit}
                    onOpenProduct={(productId) => {
                        setCurrentTab("general")
                        onOpenRelatedProduct(productId)
                    }}
                />
            )}
        </section>
    )
}