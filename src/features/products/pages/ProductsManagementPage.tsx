import { AlertTriangle, CheckCircle2 } from "lucide-react"
import { ProductDetailView } from "../components/general/ProductDetailView"
import { ProductsListView } from "../components/general/ProductsListView"
import { useProductsManagement } from "../hooks/useProductsManagement"

function ProductNoticeModal({
    notice,
    onClose,
}: {
    notice: { type: "success" | "error"; message: string } | null
    onClose: () => void
}) {
    if (!notice) {
        return null
    }

    const isSuccess = notice.type === "success"

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/25 px-4">
            <div className="w-full max-w-[360px] rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-5 text-center shadow-2xl">
                <div
                    className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full border ${isSuccess
                        ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                        : "border-alquimia-danger/20 bg-alquimia-danger/5 text-alquimia-danger"
                        }`}
                >
                    {isSuccess ? <CheckCircle2 size={26} /> : <AlertTriangle size={26} />}
                </div>

                <p className="mt-4 text-[14px] font-semibold text-alquimia-black">
                    {notice.message}
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
                >
                    Aceptar
                </button>
            </div>
        </div>
    )
}

export function ProductsManagementPage() {
    const productsManagement = useProductsManagement()

    return (
        <>
            <ProductNoticeModal
                notice={productsManagement.notice}
                onClose={() => productsManagement.setNotice(null)}
            />

            {productsManagement.viewMode === "detail" ? (
                <ProductDetailView
                    draft={productsManagement.draft}
                    categories={productsManagement.categories}
                    producers={productsManagement.producers}
                    relatedProducts={productsManagement.relatedProducts}
                    availableRelatedProducts={productsManagement.availableRelatedProducts}
                    variants={productsManagement.variants}
                    variantDraft={productsManagement.variantDraft}
                    editingVariantId={productsManagement.editingVariantId}
                    attributes={productsManagement.attributes}
                    attributeDraft={productsManagement.attributeDraft}
                    editingAttributeId={productsManagement.editingAttributeId}
                    offers={productsManagement.offers}
                    offerDraft={productsManagement.offerDraft}
                    editingOfferId={productsManagement.editingOfferId}
                    relatedProductId={productsManagement.relatedProductId}
                    relationType={productsManagement.relationType}
                    language={productsManagement.language}
                    isCreating={productsManagement.isCreating}
                    isSaving={productsManagement.isSaving}
                    isActionsOpen={productsManagement.isActionsOpen}
                    isLanguageOpen={productsManagement.isLanguageOpen}
                    error={productsManagement.formError}
                    success={productsManagement.formSuccess}
                    onBack={productsManagement.handleBack}
                    onDraftChange={productsManagement.handleDraftChange}
                    onLocalizedChange={productsManagement.handleLocalizedChange}
                    onNameChange={productsManagement.handleNameChange}
                    onSave={() => void productsManagement.handleSave()}
                    onDelete={() => void productsManagement.handleDelete()}
                    onSetStatus={(status) => void productsManagement.handleSetStatus(status)}
                    editingRelatedId={productsManagement.editingRelatedId}
                    onEditRelatedProduct={productsManagement.handleEditRelatedProduct}
                    onCancelRelatedEdit={productsManagement.resetRelatedForm}
                    onToggleActions={() => {
                        productsManagement.setIsActionsOpen((currentValue) => !currentValue)
                        productsManagement.setIsLanguageOpen(false)
                    }}
                    onLanguageToggle={() => {
                        productsManagement.setIsLanguageOpen((currentValue) => !currentValue)
                        productsManagement.setIsActionsOpen(false)
                    }}
                    onLanguageSelect={productsManagement.handleLanguageSelect}
                    onMainImageChange={productsManagement.handleMainImageChange}
                    onHoverImageChange={productsManagement.handleHoverImageChange}
                    onRelatedProductChange={productsManagement.setRelatedProductId}
                    onRelationTypeChange={productsManagement.setRelationType}
                    onCreateRelatedProduct={() =>
                        void productsManagement.handleCreateRelatedProduct()
                    }
                    onDeleteRelatedProduct={(relatedId) =>
                        void productsManagement.handleDeleteRelatedProduct(relatedId)
                    }
                    onVariantChange={productsManagement.handleVariantChange}
                    onVariantOptionChange={productsManagement.handleVariantOptionChange}
                    onEditVariant={productsManagement.handleEditVariant}
                    onSaveVariant={() => void productsManagement.handleSaveVariant()}
                    onDeleteVariant={(variantId) =>
                        void productsManagement.handleDeleteVariant(variantId)
                    }
                    onCancelVariantEdit={productsManagement.resetVariantForm}
                    onAttributeChange={productsManagement.handleAttributeChange}
                    onEditAttribute={productsManagement.handleEditAttribute}
                    onSaveAttribute={() => void productsManagement.handleSaveAttribute()}
                    onDeleteAttribute={(attributeId) =>
                        void productsManagement.handleDeleteAttribute(attributeId)
                    }
                    onCancelAttributeEdit={productsManagement.resetAttributeForm}
                    onOfferChange={productsManagement.handleOfferChange}
                    onEditOffer={(offer) => void productsManagement.handleEditOffer(offer)}
                    onSaveOffer={() => void productsManagement.handleSaveOffer()}
                    onDeleteOffer={(offerId) =>
                        void productsManagement.handleDeleteOffer(offerId)
                    }
                    onCancelOfferEdit={productsManagement.resetOfferForm}
                    onOpenRelatedProduct={(productId) =>
                        void productsManagement.handleOpenRelatedProduct(productId)
                    }
                />
            ) : (
                <ProductsListView
                    products={productsManagement.products}
                    totalCount={productsManagement.totalCount}
                    query={productsManagement.query}
                    language={productsManagement.language}
                    isLoading={productsManagement.isLoading}
                    isSaving={productsManagement.isSaving}
                    isLanguageOpen={productsManagement.isLanguageOpen}
                    onQueryChange={productsManagement.setQuery}
                    onLanguageToggle={() =>
                        productsManagement.setIsLanguageOpen((currentValue) => !currentValue)
                    }
                    onLanguageSelect={productsManagement.handleLanguageSelect}
                    onSelect={(product) => void productsManagement.handleSelect(product)}
                    onDelete={(product) =>
                        void productsManagement.handleDeleteFromList(product)
                    }
                    onCreate={productsManagement.handleCreate}
                />
            )}
        </>
    )
}