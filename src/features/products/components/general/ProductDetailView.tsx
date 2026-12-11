import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Globe2,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import type { useProductsManagement } from "../../hooks/useProductsManagement";
import type { ProductLanguage, ProductStatus } from "../../types/product.types";
import { ProductAttributesSection } from "./ProductAttributesSection";
import { ProductGeneralForm } from "./ProductGeneralForm";
import { ProductLoyaltySection } from "./ProductLoyaltySection";
import { ProductMediaSection } from "./ProductMediaSection";
import { ProductOffersSection } from "./ProductOffersSection";
import { ProductOptionGroupsSection } from "./ProductOptionGroupsSection";
import { ProductRelatedSection } from "./ProductRelatedSection";
import { ProductSecondaryCategoriesSection } from "./ProductSecondaryCategoriesSection";
import { ProductTabs, type ProductTab } from "./ProductTabs";
import { ProductVariantsSection } from "./ProductVariantsSection";
import { ProductWebDetailSection } from "./ProductWebDetailSection";

type ProductsManagement = ReturnType<typeof useProductsManagement>;

interface ProductDetailViewProps {
  management: ProductsManagement;
}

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

const languageLabels: Record<ProductLanguage, string> = {
  en: "English",
  es: "Español",
};

function ProductLanguageMenu({
  language,
  isOpen,
  disabled,
  onToggle,
  onSelect,
}: {
  language: ProductLanguage;
  isOpen: boolean;
  disabled: boolean;
  onToggle: () => void;
  onSelect: (language: ProductLanguage) => void;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Globe2 size={15} />
        {languageLabels[language]}
        <ChevronDown size={14} />
      </button>

      {isOpen && !disabled && (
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

function DeleteProductModal({
  productName,
  isDeleting,
  onCancel,
  onConfirm,
}: {
  productName: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-alquimia-black/35 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-product-title"
    >
      <div className="w-full max-w-[400px] rounded-2xl border border-alquimia-border bg-alquimia-white px-6 py-6 text-center shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
          <Trash2 size={25} />
        </div>

        <h2
          id="delete-product-title"
          className="mt-4 text-[18px] font-semibold text-alquimia-black"
        >
          Eliminar producto
        </h2>

        <p className="mt-2 text-[13px] leading-5 text-alquimia-muted">
          ¿Seguro que deseas eliminar <strong>{productName}</strong>? Esta
          acción no se puede deshacer.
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

export function ProductDetailView({ management }: ProductDetailViewProps) {
  const [currentTab, setCurrentTab] = useState<ProductTab>("general");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const loadedTabsRef = useRef<Set<ProductTab>>(new Set());
  const {
    selectedProductId,
    draft,
    categories,
    producers,
    availableRelatedProducts,
    language,
    isCreating,
    isSavingProduct,
    deletingProductId,
    isActionsOpen,
    isLanguageOpen,
    variantsManagement,
    attributesManagement,
    offersManagement,
    relatedManagement,
    secondaryCategoriesManagement,
    loyaltyManagement,
    optionGroupsManagement,
  } = management;

  useEffect(() => {
    setCurrentTab("general");
    setIsDeleteModalOpen(false);
    loadedTabsRef.current = new Set();
  }, [selectedProductId, isCreating]);

  useEffect(() => {
    if (currentTab === "variants" && draft.productType !== "VARIABLE") {
      setCurrentTab("general");
    }
  }, [currentTab, draft.productType]);

  useEffect(() => {
    if (
      isCreating ||
      !selectedProductId ||
      currentTab === "general" ||
      currentTab === "media" ||
      currentTab === "web-detail" ||
      loadedTabsRef.current.has(currentTab)
    ) {
      return;
    }

    loadedTabsRef.current.add(currentTab);

    if (currentTab === "variants") {
      void variantsManagement.loadVariants(selectedProductId);
      return;
    }

    if (currentTab === "options") {
      void optionGroupsManagement.loadProductOptionGroups(selectedProductId);
      return;
    }

    if (currentTab === "categories") {
      void secondaryCategoriesManagement.loadSecondaryCategories(
        selectedProductId,
      );
      return;
    }

    if (currentTab === "attributes") {
      void attributesManagement.loadAttributes(selectedProductId);
      return;
    }

    if (currentTab === "offers") {
      void Promise.all([
        offersManagement.loadOffers(selectedProductId),
        variantsManagement.loadVariants(selectedProductId),
      ]);
      return;
    }

    if (currentTab === "related") {
      void Promise.all([
        relatedManagement.loadRelatedProducts(selectedProductId),
        management.loadAvailableRelatedProducts(),
      ]);
      return;
    }

    void loyaltyManagement.loadProductLoyalty(selectedProductId);
  }, [currentTab, isCreating, selectedProductId]);

  const productName =
    draft.name[language].trim() ||
    draft.name.en.trim() ||
    draft.name.es.trim() ||
    "Nuevo producto";
  const isDeleting =
    selectedProductId !== null && deletingProductId === selectedProductId;
  const isHeaderBusy = isSavingProduct || isDeleting;

  function toggleActionsMenu() {
    management.setIsActionsOpen((currentValue) => !currentValue);
    management.setIsLanguageOpen(false);
  }

  function toggleLanguageMenu() {
    management.setIsLanguageOpen((currentValue) => !currentValue);
    management.setIsActionsOpen(false);
  }

  function renderCurrentSection() {
    if (currentTab === "general") {
      return (
        <ProductGeneralForm
          draft={draft}
          categories={categories}
          producers={producers}
          language={language}
          disabled={isHeaderBusy}
          onDraftChange={management.handleDraftChange}
          onLocalizedChange={management.handleLocalizedChange}
        />
      );
    }

    if (currentTab === "media") {
      return (
        <ProductMediaSection
          isCreating={isCreating}
          productId={selectedProductId}
          onNotice={(type, message) => management.setNotice({ type, message })}
          getErrorMessage={management.getProductErrorMessage}
          onRefreshProduct={async () => {
            await management.refreshSelectedProduct();
          }}
        />
      );
    }

    if (currentTab === "variants") {
      return (
        <ProductVariantsSection
          isCreating={isCreating}
          language={language}
          variants={variantsManagement.variants}
          variantDraft={variantsManagement.variantDraft}
          editingVariantId={variantsManagement.editingVariantId}
          isLoadingVariants={variantsManagement.isLoadingVariants}
          isSavingVariant={variantsManagement.isSavingVariant}
          deletingVariantId={variantsManagement.deletingVariantId}
          onVariantChange={variantsManagement.handleVariantChange}
          onVariantNameChange={variantsManagement.handleVariantNameChange}
          onVariantOptionChange={variantsManagement.handleVariantOptionChange}
          onRemoveVariantOption={variantsManagement.handleRemoveVariantOption}
          onEditVariant={variantsManagement.handleEditVariant}
          onSaveVariant={() =>
            void variantsManagement.handleSaveVariant(selectedProductId)
          }
          onDeleteVariant={(variantId) =>
            void variantsManagement.handleDeleteVariant(
              selectedProductId,
              variantId,
            )
          }
          onCancelVariantEdit={variantsManagement.resetVariantForm}
        />
      );
    }

    if (currentTab === "options") {
      return (
        <ProductOptionGroupsSection
          isCreating={isCreating}
          optionGroups={optionGroupsManagement.optionGroups}
          optionAssignments={optionGroupsManagement.optionAssignments}
          optionGroupDraft={optionGroupsManagement.optionGroupDraft}
          optionAssignmentDraft={optionGroupsManagement.optionAssignmentDraft}
          editingOptionGroupId={optionGroupsManagement.editingOptionGroupId}
          editingAssignmentGroupId={
            optionGroupsManagement.editingAssignmentGroupId
          }
          isLoadingOptionGroups={optionGroupsManagement.isLoadingOptionGroups}
          isLoadingOptionGroupDetail={
            optionGroupsManagement.isLoadingOptionGroupDetail
          }
          isLoadingOptionAssignments={
            optionGroupsManagement.isLoadingOptionAssignments
          }
          isSavingOptionGroup={optionGroupsManagement.isSavingOptionGroup}
          isSavingOptionAssignment={
            optionGroupsManagement.isSavingOptionAssignment
          }
          deletingOptionGroupId={optionGroupsManagement.deletingOptionGroupId}
          removingAssignmentGroupId={
            optionGroupsManagement.removingAssignmentGroupId
          }
          onOptionGroupChange={optionGroupsManagement.handleOptionGroupChange}
          onOptionValueChange={optionGroupsManagement.handleOptionValueChange}
          onAddOptionValue={optionGroupsManagement.handleAddOptionValue}
          onRemoveOptionValue={optionGroupsManagement.handleRemoveOptionValue}
          onEditOptionGroup={(groupId) =>
            void optionGroupsManagement.handleEditOptionGroup(groupId)
          }
          onSaveOptionGroup={() =>
            void optionGroupsManagement.handleSaveOptionGroup(selectedProductId)
          }
          onDeleteOptionGroup={(groupId) =>
            void optionGroupsManagement.handleDeleteOptionGroup(
              selectedProductId,
              groupId,
            )
          }
          onCancelOptionGroupEdit={optionGroupsManagement.resetOptionGroupForm}
          onOptionAssignmentChange={
            optionGroupsManagement.handleOptionAssignmentChange
          }
          onEditOptionAssignment={
            optionGroupsManagement.handleEditOptionAssignment
          }
          onSaveOptionAssignment={() =>
            void optionGroupsManagement.handleSaveOptionAssignment(
              selectedProductId,
            )
          }
          onRemoveOptionAssignment={(optionGroupId) =>
            void optionGroupsManagement.handleRemoveOptionAssignment(
              selectedProductId,
              optionGroupId,
            )
          }
          onCancelOptionAssignmentEdit={
            optionGroupsManagement.resetOptionAssignmentForm
          }
        />
      );
    }

    if (currentTab === "categories") {
      return (
        <ProductSecondaryCategoriesSection
          isCreating={isCreating}
          primaryCategoryId={draft.primaryCategoryId || null}
          categories={categories}
          secondaryCategories={
            secondaryCategoriesManagement.secondaryCategories
          }
          secondaryCategoryDraft={
            secondaryCategoriesManagement.secondaryCategoryDraft
          }
          editingSecondaryCategoryId={
            secondaryCategoriesManagement.editingSecondaryCategoryId
          }
          isLoadingSecondaryCategories={
            secondaryCategoriesManagement.isLoadingSecondaryCategories
          }
          isSavingSecondaryCategory={
            secondaryCategoriesManagement.isSavingSecondaryCategory
          }
          deletingSecondaryCategoryId={
            secondaryCategoriesManagement.deletingSecondaryCategoryId
          }
          onSecondaryCategoryChange={
            secondaryCategoriesManagement.handleSecondaryCategoryChange
          }
          onSaveSecondaryCategory={() =>
            void secondaryCategoriesManagement.handleSaveSecondaryCategory(
              selectedProductId,
              draft.primaryCategoryId || null,
            )
          }
          onEditSecondaryCategory={
            secondaryCategoriesManagement.handleEditSecondaryCategory
          }
          onDeleteSecondaryCategory={(categoryId) =>
            void secondaryCategoriesManagement.handleDeleteSecondaryCategory(
              selectedProductId,
              categoryId,
            )
          }
          onCancelSecondaryCategoryEdit={
            secondaryCategoriesManagement.resetSecondaryCategoryForm
          }
        />
      );
    }

    if (currentTab === "attributes") {
      return (
        <ProductAttributesSection
          isCreating={isCreating}
          language={language}
          attributes={attributesManagement.attributes}
          attributeDraft={attributesManagement.attributeDraft}
          editingAttributeId={attributesManagement.editingAttributeId}
          isLoadingAttributes={attributesManagement.isLoadingAttributes}
          isLoadingAttributeDetail={
            attributesManagement.isLoadingAttributeDetail
          }
          isSavingAttribute={attributesManagement.isSavingAttribute}
          deletingAttributeId={attributesManagement.deletingAttributeId}
          onAttributeChange={attributesManagement.handleAttributeChange}
          onAttributeLocalizedChange={
            attributesManagement.handleAttributeLocalizedChange
          }
          onEditAttribute={(attribute) =>
            void attributesManagement.handleEditAttribute(
              selectedProductId,
              attribute,
            )
          }
          onSaveAttribute={() =>
            void attributesManagement.handleSaveAttribute(selectedProductId)
          }
          onDeleteAttribute={(attributeId) =>
            void attributesManagement.handleDeleteAttribute(
              selectedProductId,
              attributeId,
            )
          }
          onCancelAttributeEdit={attributesManagement.resetAttributeForm}
        />
      );
    }

    if (currentTab === "offers") {
      return (
        <ProductOffersSection
          isCreating={isCreating}
          language={language}
          offers={offersManagement.offers}
          variants={variantsManagement.variants}
          offerDraft={offersManagement.offerDraft}
          editingOfferId={offersManagement.editingOfferId}
          isLoadingOffers={offersManagement.isLoadingOffers}
          isLoadingOfferDetail={offersManagement.isLoadingOfferDetail}
          isSavingOffer={offersManagement.isSavingOffer}
          deletingOfferId={offersManagement.deletingOfferId}
          onOfferChange={offersManagement.handleOfferChange}
          onOfferLocalizedChange={offersManagement.handleOfferLocalizedChange}
          onSaveOffer={() =>
            void offersManagement.handleSaveOffer(selectedProductId)
          }
          onEditOffer={(offer) =>
            void offersManagement.handleEditOffer(selectedProductId, offer)
          }
          onDeleteOffer={(offerId) =>
            void offersManagement.handleDeleteOffer(selectedProductId, offerId)
          }
          onCancelOfferEdit={offersManagement.resetOfferForm}
        />
      );
    }

    if (currentTab === "related") {
      return (
        <ProductRelatedSection
          isCreating={isCreating}
          currentProductId={selectedProductId}
          relatedProducts={relatedManagement.relatedProducts}
          availableRelatedProducts={availableRelatedProducts}
          relatedDraft={relatedManagement.relatedDraft}
          editingRelatedId={relatedManagement.editingRelatedId}
          isLoading={relatedManagement.isLoadingRelatedProducts}
          isLoadingDetail={relatedManagement.isLoadingRelatedDetail}
          isSaving={relatedManagement.isSavingRelatedProduct}
          deletingRelatedId={relatedManagement.deletingRelatedId}
          onRelatedChange={relatedManagement.handleRelatedChange}
          onSaveRelatedProduct={() =>
            void relatedManagement.handleSaveRelatedProduct(selectedProductId)
          }
          onEditRelatedProduct={(relatedProduct) =>
            void relatedManagement.handleEditRelatedProduct(
              selectedProductId,
              relatedProduct,
            )
          }
          onDeleteRelatedProduct={(relatedId) =>
            void relatedManagement.handleDeleteRelatedProduct(
              selectedProductId,
              relatedId,
            )
          }
          onCancelRelatedEdit={relatedManagement.resetRelatedForm}
          onOpenProduct={(productId) =>
            void management.handleOpenRelatedProduct(productId)
          }
        />
      );
    }

    if (currentTab === "web-detail") {
      const producerName =
        producers.find((producer) => producer.id === draft.producerId)?.name ??
        "";

      return (
        <ProductWebDetailSection
          isCreating={isCreating}
          productId={selectedProductId}
          productName={productName}
          producerName={producerName}
          onNotice={(type, message) => management.setNotice({ type, message })}
          getErrorMessage={management.getProductErrorMessage}
        />
      );
    }

    return (
      <ProductLoyaltySection
        isCreating={isCreating}
        loyaltyConfiguration={loyaltyManagement.loyaltyConfiguration}
        productRewardPointsDraft={loyaltyManagement.productRewardPointsDraft}
        variantRewardPointsDrafts={loyaltyManagement.variantRewardPointsDrafts}
        isLoadingLoyalty={loyaltyManagement.isLoadingLoyalty}
        isSavingProductRewardPoints={
          loyaltyManagement.isSavingProductRewardPoints
        }
        savingVariantRewardPointsId={
          loyaltyManagement.savingVariantRewardPointsId
        }
        onProductRewardPointsChange={
          loyaltyManagement.handleProductRewardPointsChange
        }
        onVariantRewardPointsChange={
          loyaltyManagement.handleVariantRewardPointsChange
        }
        onSaveProductRewardPoints={() =>
          void loyaltyManagement.handleSaveProductRewardPoints(
            selectedProductId,
          )
        }
        onSaveVariantRewardPoints={(variantId) =>
          void loyaltyManagement.handleSaveVariantRewardPoints(
            selectedProductId,
            variantId,
          )
        }
      />
    );
  }

  return (
    <section className="space-y-5 font-alquimia-sans">
      {isDeleteModalOpen && !isCreating && (
        <DeleteProductModal
          productName={productName}
          isDeleting={isDeleting}
          onCancel={() => setIsDeleteModalOpen(false)}
          onConfirm={() => void management.handleDelete()}
        />
      )}

      <header className="flex flex-col gap-4 border-b border-alquimia-border pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={management.handleBack}
            disabled={isHeaderBusy}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Volver al listado de productos"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="max-w-full truncate text-[26px] font-semibold leading-tight tracking-[-0.04em] text-alquimia-black sm:text-[30px]">
                {productName}
              </h1>

              <span
                className={`rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusClasses[draft.status]}`}
              >
                {statusLabels[draft.status]}
              </span>
            </div>

            <p className="mt-1 text-[12px] text-alquimia-muted">
              {isCreating
                ? "Completa la información base para crear el producto."
                : `Editando contenido en ${languageLabels[language]}.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          <ProductLanguageMenu
            language={language}
            isOpen={isLanguageOpen}
            disabled={isHeaderBusy}
            onToggle={toggleLanguageMenu}
            onSelect={management.handleLanguageSelect}
          />

          <div className="relative flex">
            <button
              type="button"
              onClick={() => void management.handleSave()}
              disabled={isHeaderBusy}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-l-lg bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSavingProduct && (
                <LoaderCircle size={15} className="animate-spin" />
              )}
              {isSavingProduct ? "Guardando..." : "Guardar"}
            </button>

            <button
              type="button"
              onClick={toggleActionsMenu}
              disabled={isHeaderBusy}
              className="inline-flex h-10 w-10 items-center justify-center rounded-r-lg border-l border-white/20 bg-alquimia-black text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
              aria-label="Abrir acciones del producto"
            >
              <ChevronDown size={15} />
            </button>

            {isActionsOpen && !isHeaderBusy && (
              <div className="absolute right-0 top-12 z-30 w-56 rounded-xl border border-alquimia-border bg-alquimia-white p-2 shadow-xl">
                <button
                  type="button"
                  onClick={() => void management.handleSave()}
                  className="flex h-10 w-full items-center rounded-lg px-3 text-left text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream"
                >
                  Guardar cambios
                </button>

                {draft.status !== "PUBLISHED" && (
                  <button
                    type="button"
                    onClick={() => void management.handleSetStatus("PUBLISHED")}
                    className="flex h-10 w-full items-center rounded-lg px-3 text-left text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream"
                  >
                    Publicar producto
                  </button>
                )}

                {draft.status !== "DRAFT" && (
                  <button
                    type="button"
                    onClick={() => void management.handleSetStatus("DRAFT")}
                    className="flex h-10 w-full items-center rounded-lg px-3 text-left text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream"
                  >
                    Mover a borrador
                  </button>
                )}

                {draft.status !== "ARCHIVED" && (
                  <button
                    type="button"
                    onClick={() => void management.handleSetStatus("ARCHIVED")}
                    className="flex h-10 w-full items-center rounded-lg px-3 text-left text-[13px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream"
                  >
                    Archivar producto
                  </button>
                )}

                {!isCreating && (
                  <>
                    <div className="my-1 border-t border-alquimia-border" />

                    <button
                      type="button"
                      onClick={() => {
                        management.setIsActionsOpen(false);
                        setIsDeleteModalOpen(true);
                      }}
                      className="flex h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Eliminar producto
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <ProductTabs
        value={currentTab}
        onChange={setCurrentTab}
        hiddenTabs={{
          media: isCreating,
          variants: isCreating || draft.productType !== "VARIABLE",
          options: isCreating,
          categories: isCreating,
          attributes: isCreating,
          offers: isCreating,
          related: isCreating,
          "web-detail": isCreating,
          loyalty: isCreating,
        }}
      />

      <div
        id={`product-panel-${currentTab}`}
        role="tabpanel"
        aria-label={`Sección ${currentTab}`}
        className="min-w-0"
      >
        {renderCurrentSection()}
      </div>
    </section>
  );
}
