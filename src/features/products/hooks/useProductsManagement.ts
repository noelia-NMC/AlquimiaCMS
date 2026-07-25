import { useEffect, useMemo, useState } from "react";
import type {
  CommercePage,
  ProductDetailResponse,
  ProductLanguage,
  ProductListParams,
  ProductPayload,
  ProductStatus,
  ProductSummaryResponse,
} from "../types/product.types";
import {
  archiveProduct,
  createProduct,
  deleteProduct,
  getProductById,
  getProductCategories,
  getProductProducers,
  getProducts,
  publishProduct,
  unpublishProduct,
  updateProduct,
  upsertProductTranslation,
} from "../services/productsService";
import {
  createEmptyProductPayload,
  createProductRequest,
  createProductSlug,
  createProductSku,
  createProductTranslationRequest,
  hasProductTranslation,
  mapProductToPayload,
  normalizeProductPayload,
} from "../utils/productHelpers";
import { validateProductPayload } from "../utils/productValidation";
import { useProductAttributesManagement } from "./useProductAttributesManagement";
import { useProductLoyaltyManagement } from "./useProductLoyaltyManagement";
import { useProductOffersManagement } from "./useProductOffersManagement";
import { useProductOptionGroupsManagement } from "./useProductOptionGroupsManagement";
import { useProductRelatedManagement } from "./useProductRelatedManagement";
import { useProductSecondaryCategoriesManagement } from "./useProductSecondaryCategoriesManagement";
import { useProductVariantsManagement } from "./useProductVariantsManagement";

export type ProductsViewMode = "list" | "detail";
export type ProductNoticeType = "success" | "error";

export interface ProductNotice {
  type: ProductNoticeType;
  message: string;
}

const initialListParams: Required<
  Pick<ProductListParams, "page" | "size" | "sortBy" | "sortDir">
> = {
  page: 0,
  size: 10,
  sortBy: "displayOrder",
  sortDir: "asc",
};

function createEmptyProductPage(): CommercePage<ProductSummaryResponse> {
  return {
    items: [],
    page: 0,
    size: initialListParams.size,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
  };
}

function getResponseMessage(error: unknown) {
  if (typeof error !== "object" || error === null || !("response" in error)) {
    return null;
  }

  const response = error.response as {
    data?: {
      message?: unknown;
      errors?: unknown;
    };
    status?: number;
  };

  if (
    typeof response.data?.message === "string" &&
    response.data.message.trim()
  ) {
    return response.data.message;
  }

  if (Array.isArray(response.data?.errors)) {
    const firstError = response.data.errors.find(
      (item): item is string =>
        typeof item === "string" && Boolean(item.trim()),
    );

    if (firstError) {
      return firstError;
    }
  }

  if (response.status === 400) {
    return "Revisa los datos ingresados antes de continuar.";
  }

  if (response.status === 401) {
    return "Tu sesión venció o no estás autenticada.";
  }

  if (response.status === 403) {
    return "No tienes permisos para administrar productos.";
  }

  if (response.status === 404) {
    return "El producto solicitado ya no está disponible.";
  }

  if (response.status === 409) {
    return "Ya existe un producto con esos datos.";
  }

  return null;
}

export function getProductErrorMessage(error: unknown) {
  const responseMessage = getResponseMessage(error);

  if (responseMessage) {
    return responseMessage;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return "Ocurrió un error inesperado. Intenta nuevamente.";
}

export type ProductsInitialMode = "list" | "create" | "edit";

interface UseProductsManagementOptions {
  initialMode?: ProductsInitialMode;
  productId?: string;
  initialCategoryId?: string;
  onExit?: () => void;
}

export function useProductsManagement({
  initialMode = "list",
  productId,
  initialCategoryId = "",
  onExit,
}: UseProductsManagementOptions = {}) {
  const [productPage, setProductPage] = useState<
    CommercePage<ProductSummaryResponse>
  >(() => createEmptyProductPage());
  const [availableRelatedProducts, setAvailableRelatedProducts] = useState<
    ProductSummaryResponse[]
  >([]);
  const [categories, setCategories] = useState<
    Awaited<ReturnType<typeof getProductCategories>>
  >([]);
  const [producers, setProducers] = useState<
    Awaited<ReturnType<typeof getProductProducers>>
  >([]);
  const isCategoryContext = Boolean(initialCategoryId);
  const contextualCategoryId = initialCategoryId || undefined;

  const [listParams, setListParams] = useState<ProductListParams>({
    ...initialListParams,
    primaryCategoryId: contextualCategoryId,
  });
  const [query, setQueryValue] = useState("");
  const [language, setLanguage] = useState<ProductLanguage>("en");
  const [viewMode, setViewMode] = useState<ProductsViewMode>(
    initialMode === "list" ? "list" : "detail",
  );
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    initialMode === "edit" ? productId || null : null,
  );
  const [selectedProduct, setSelectedProduct] =
    useState<ProductDetailResponse | null>(null);
  const [
    selectedProductHadSpanishTranslation,
    setSelectedProductHadSpanishTranslation,
  ] = useState(false);
  const [draft, setDraft] = useState<ProductPayload>(() => ({
    ...createEmptyProductPayload(),
    primaryCategoryId: initialCategoryId,
  }));
  const [isCreating, setIsCreating] = useState(initialMode === "create");
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(
    null,
  );
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [notice, setNotice] = useState<ProductNotice | null>(null);

  function showNotice(type: ProductNoticeType, message: string) {
    setNotice({ type, message });
  }

  async function refreshProducts() {
    setIsLoadingProducts(true);

    try {
      const response = await getProducts({
        ...listParams,
        primaryCategoryId:
          contextualCategoryId || listParams.primaryCategoryId,
      });
      setProductPage(response);
      return response;
    } catch (error) {
      showNotice("error", getProductErrorMessage(error));
      return null;
    } finally {
      setIsLoadingProducts(false);
    }
  }

  async function refreshSelectedProduct() {
    if (!selectedProductId) {
      return null;
    }

    try {
      const detail = await getProductById(selectedProductId);
      applyProductDetail(detail);
      return detail;
    } catch (error) {
      showNotice("error", getProductErrorMessage(error));
      return null;
    }
  }

  const variantsManagement = useProductVariantsManagement({
    productSku: draft.sku,
    onRefreshProducts: async () => {
      await refreshProducts();
    },
    onRefreshProduct: async () => {
      await refreshSelectedProduct();
    },
    onNotice: showNotice,
    getErrorMessage: getProductErrorMessage,
  });

  const attributesManagement = useProductAttributesManagement({
    onRefreshProduct: async () => {
      await refreshSelectedProduct();
    },
    onNotice: showNotice,
    getErrorMessage: getProductErrorMessage,
  });

  const offersManagement = useProductOffersManagement({
    onRefreshProduct: async () => {
      await refreshSelectedProduct();
    },
    onNotice: showNotice,
    getErrorMessage: getProductErrorMessage,
  });

  const relatedManagement = useProductRelatedManagement({
    onRefreshProduct: async () => {
      await refreshSelectedProduct();
    },
    onNotice: showNotice,
    getErrorMessage: getProductErrorMessage,
  });

  const secondaryCategoriesManagement = useProductSecondaryCategoriesManagement(
    {
      onRefreshProduct: async () => {
        await refreshSelectedProduct();
      },
      onNotice: showNotice,
      getErrorMessage: getProductErrorMessage,
    },
  );

  const loyaltyManagement = useProductLoyaltyManagement({
    onRefreshProduct: async () => {
      await refreshSelectedProduct();
    },
    onNotice: showNotice,
    getErrorMessage: getProductErrorMessage,
  });

  const optionGroupsManagement = useProductOptionGroupsManagement({
    onRefreshProduct: async () => {
      await refreshSelectedProduct();
    },
    onNotice: showNotice,
    getErrorMessage: getProductErrorMessage,
  });

  function applyProductDetail(detail: ProductDetailResponse) {
    setSelectedProduct(detail);
    setSelectedProductId(detail.id);
    setDraft(mapProductToPayload(detail));
    setSelectedProductHadSpanishTranslation(
      (detail.translations ?? []).some(
        (translation) => translation.languageCode.toLowerCase() === "es",
      ),
    );
  }

  async function loadProductOptions() {
    setIsLoadingOptions(true);

    try {
      const [categoryItems, producerItems] = await Promise.all([
        getProductCategories(),
        getProductProducers(),
      ]);

      setCategories(categoryItems);
      setProducers(producerItems);
    } catch (error) {
      setCategories([]);
      setProducers([]);
      showNotice("error", getProductErrorMessage(error));
    } finally {
      setIsLoadingOptions(false);
    }
  }

  async function loadAvailableRelatedProducts() {
    try {
      const firstPage = await getProducts({
        page: 0,
        size: 100,
        sortBy: "displayOrder",
        sortDir: "asc",
      });
      const items = [...firstPage.items];

      for (let page = 1; page < firstPage.totalPages; page += 1) {
        const response = await getProducts({
          page,
          size: 100,
          sortBy: "displayOrder",
          sortDir: "asc",
        });
        items.push(...response.items);
      }

      setAvailableRelatedProducts(items);
      return items;
    } catch {
      setAvailableRelatedProducts([]);
      return [];
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => {
        void refreshProducts();
      },
      query ? 300 : 0,
    );

    return () => window.clearTimeout(timeoutId);
  }, [listParams]);

  useEffect(() => {
    void loadProductOptions();
  }, []);

  useEffect(() => {
    setListParams((currentParams) => ({
      ...currentParams,
      primaryCategoryId: initialCategoryId || undefined,
      page: 0,
    }));
  }, [initialCategoryId]);

  useEffect(() => {
    if (initialMode !== "create") {
      return;
    }

    resetProductWorkspace();
    setDraft((currentDraft) => ({
      ...currentDraft,
      primaryCategoryId: initialCategoryId,
    }));
    setLanguage("en");
    setIsCreating(true);
    setIsLoadingProduct(false);
    setViewMode("detail");
  }, [initialMode, initialCategoryId]);

  useEffect(() => {
    if (initialMode !== "edit") {
      return;
    }

    if (!productId) {
      showNotice("error", "No se encontró el producto que deseas editar.");
      return;
    }

    void openProductWorkspace(productId);
  }, [initialMode, productId]);

  const products = productPage.items;
  const filteredAvailableRelatedProducts = useMemo(
    () =>
      availableRelatedProducts.filter(
        (product) => product.id !== selectedProductId,
      ),
    [availableRelatedProducts, selectedProductId],
  );

  function closeMenus() {
    setIsActionsOpen(false);
    setIsLanguageOpen(false);
  }

  function clearProductSections() {
    variantsManagement.clearVariants();
    attributesManagement.clearAttributes();
    offersManagement.clearOffers();
    relatedManagement.clearRelatedProducts();
    secondaryCategoriesManagement.clearSecondaryCategories();
    loyaltyManagement.clearProductLoyalty();
    optionGroupsManagement.clearProductOptionGroups();
  }

  function resetProductWorkspace() {
    setSelectedProductId(null);
    setSelectedProduct(null);
    setSelectedProductHadSpanishTranslation(false);
    setDraft({
      ...createEmptyProductPayload(),
      primaryCategoryId: initialCategoryId,
    });
    setIsCreating(false);
    closeMenus();
    clearProductSections();
  }

  function handleCreate() {
    resetProductWorkspace();
    setDraft((currentDraft) => ({
      ...currentDraft,
      primaryCategoryId: initialCategoryId,
    }));
    setLanguage("en");
    setIsCreating(true);
    setNotice(null);
    setViewMode("detail");
  }

  async function openProductWorkspace(productId: string) {
    setIsLoadingProduct(true);
    setNotice(null);
    closeMenus();
    clearProductSections();

    try {
      const detail = await getProductById(productId);
      applyProductDetail(detail);
      setIsCreating(false);
      setViewMode("detail");
      return true;
    } catch (error) {
      showNotice("error", getProductErrorMessage(error));
      return false;
    } finally {
      setIsLoadingProduct(false);
    }
  }

  async function handleSelect(product: ProductSummaryResponse) {
    return openProductWorkspace(product.id);
  }

  async function handleOpenRelatedProduct(productId: string) {
    return openProductWorkspace(productId);
  }

  function handleBack() {
    if (initialMode !== "list" && onExit) {
      resetProductWorkspace();
      setNotice(null);
      onExit();
      return;
    }

    setViewMode("list");
    resetProductWorkspace();
    setNotice(null);
  }

  function handleDraftChange<K extends keyof ProductPayload>(
    field: K,
    value: ProductPayload[K],
  ) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }));
  }

  function handleLocalizedChange(
    field: "slug" | "name" | "shortDescription" | "description" | "content",
    selectedLanguage: ProductLanguage,
    value: string,
  ) {
    setDraft((currentDraft) => {
      const nextDraft: ProductPayload = {
        ...currentDraft,
        [field]: {
          ...currentDraft[field],
          [selectedLanguage]:
            field === "slug" ? createProductSlug(value) : value,
        },
      };

      if (field === "name") {
        const currentName = currentDraft.name[selectedLanguage];
        const currentSlug = currentDraft.slug[selectedLanguage];
        const slugWasAutomatic =
          !currentSlug.trim() || currentSlug === createProductSlug(currentName);

        if (slugWasAutomatic) {
          nextDraft.slug = {
            ...currentDraft.slug,
            [selectedLanguage]: createProductSlug(value),
          };
        }
      }

      return nextDraft;
    });
  }

  function handleLanguageSelect(selectedLanguage: ProductLanguage) {
    setLanguage(selectedLanguage);
    closeMenus();
  }

  function setQuery(value: string) {
    setQueryValue(value);
    setListParams((currentParams) => ({
      ...currentParams,
      search: value.trim() || undefined,
      page: 0,
    }));
  }

  function handleListParamsChange(nextParams: Partial<ProductListParams>) {
    setListParams((currentParams) => ({
      ...currentParams,
      ...nextParams,
      primaryCategoryId: contextualCategoryId
        ? contextualCategoryId
        : Object.prototype.hasOwnProperty.call(
              nextParams,
              "primaryCategoryId",
            )
          ? nextParams.primaryCategoryId
          : currentParams.primaryCategoryId,
    }));
  }

  function returnToListAfterSuccess() {
    if (initialMode === "list" || !onExit) {
      return;
    }

    window.setTimeout(() => {
      onExit();
    }, 700);
  }

  async function saveSpanishTranslation(
    productId: string,
    hadSpanishTranslation: boolean,
    currentDraft: ProductPayload,
  ) {
    if (!hadSpanishTranslation && !hasProductTranslation(currentDraft, "es")) {
      return;
    }

    await upsertProductTranslation(
      productId,
      "es",
      createProductTranslationRequest(currentDraft),
    );
  }

  async function handleSave() {
    if (isSavingProduct) {
      return false;
    }

    const draftWithSku: ProductPayload = {
      ...draft,
      sku: draft.sku.trim() || createProductSku(draft.name.en),
    };
    const normalizedDraft = normalizeProductPayload(draftWithSku);
    const validation = validateProductPayload(normalizedDraft);

    if (validation) {
      if (validation.language) {
        setLanguage(validation.language);
      }

      showNotice("error", validation.message);
      return false;
    }

    setIsSavingProduct(true);
    closeMenus();

    try {
      if (isCreating) {
        const createdProduct = await createProduct(
          createProductRequest(normalizedDraft),
        );
        let translationError: unknown = null;

        try {
          await saveSpanishTranslation(
            createdProduct.id,
            false,
            normalizedDraft,
          );
        } catch (error) {
          translationError = error;
        }

        await Promise.all([refreshProducts(), loadAvailableRelatedProducts()]);
        await openProductWorkspace(createdProduct.id);

        if (translationError) {
          showNotice(
            "error",
            `El producto se creó, pero falló su traducción en español: ${getProductErrorMessage(
              translationError,
            )}`,
          );
          return false;
        }

        showNotice("success", "Producto creado correctamente.");
        returnToListAfterSuccess();
        return true;
      }

      if (!selectedProductId) {
        showNotice(
          "error",
          "No se encontró el producto que deseas actualizar.",
        );
        return false;
      }

      await updateProduct(
        selectedProductId,
        createProductRequest(normalizedDraft),
      );

      let translationError: unknown = null;

      try {
        await saveSpanishTranslation(
          selectedProductId,
          selectedProductHadSpanishTranslation,
          normalizedDraft,
        );
      } catch (error) {
        translationError = error;
      }

      await Promise.all([
        refreshSelectedProduct(),
        refreshProducts(),
        loadAvailableRelatedProducts(),
      ]);

      if (translationError) {
        showNotice(
          "error",
          `El producto se actualizó, pero falló su traducción en español: ${getProductErrorMessage(
            translationError,
          )}`,
        );
        return false;
      }

      showNotice("success", "Producto actualizado correctamente.");
      returnToListAfterSuccess();
      return true;
    } catch (error) {
      showNotice("error", getProductErrorMessage(error));
      return false;
    } finally {
      setIsSavingProduct(false);
    }
  }

  async function removeProduct(productId: string) {
    if (deletingProductId) {
      return false;
    }

    setDeletingProductId(productId);
    closeMenus();

    try {
      await deleteProduct(productId);
      await Promise.all([refreshProducts(), loadAvailableRelatedProducts()]);

      if (selectedProductId === productId) {
        resetProductWorkspace();
        setViewMode("list");
      }

      showNotice("success", "Producto eliminado correctamente.");

      if (initialMode !== "list" && onExit) {
        window.setTimeout(() => {
          onExit();
        }, 700);
      }

      return true;
    } catch (error) {
      showNotice("error", getProductErrorMessage(error));
      return false;
    } finally {
      setDeletingProductId(null);
    }
  }

  async function handleDelete() {
    if (!selectedProductId) {
      return false;
    }

    return removeProduct(selectedProductId);
  }

  async function handleDeleteFromList(product: ProductSummaryResponse) {
    return removeProduct(product.id);
  }

  async function handleSetStatus(status: ProductStatus) {
    closeMenus();

    if (isCreating || !selectedProductId) {
      setDraft((currentDraft) => ({ ...currentDraft, status }));
      showNotice("success", "El estado se aplicará al guardar el producto.");
      return true;
    }

    if (draft.status === status) {
      return true;
    }

    setIsSavingProduct(true);

    try {
      const updatedProduct =
        status === "PUBLISHED"
          ? await publishProduct(selectedProductId)
          : status === "ARCHIVED"
            ? await archiveProduct(selectedProductId)
            : await unpublishProduct(selectedProductId);

      applyProductDetail(updatedProduct);
      await refreshProducts();
      showNotice(
        "success",
        status === "PUBLISHED"
          ? "Producto publicado correctamente."
          : status === "ARCHIVED"
            ? "Producto archivado correctamente."
            : "Producto guardado como borrador.",
      );
      return true;
    } catch (error) {
      showNotice("error", getProductErrorMessage(error));
      return false;
    } finally {
      setIsSavingProduct(false);
    }
  }

  return {
    products,
    productPage,
    totalCount: productPage.totalElements,
    categories,
    producers,
    availableRelatedProducts: filteredAvailableRelatedProducts,
    listParams,
    isCategoryContext,
    contextualCategoryId,
    query,
    language,
    viewMode,
    selectedProductId,
    selectedProduct,
    draft,
    isCreating,
    isLoading: isLoadingProducts || isLoadingOptions,
    isLoadingProducts,
    isLoadingProduct,
    isLoadingOptions,
    isSaving: isSavingProduct,
    isSavingProduct,
    deletingProductId,
    isActionsOpen,
    isLanguageOpen,
    notice,
    variantsManagement,
    attributesManagement,
    offersManagement,
    relatedManagement,
    secondaryCategoriesManagement,
    loyaltyManagement,
    optionGroupsManagement,
    setNotice,
    setIsActionsOpen,
    setIsLanguageOpen,
    setQuery,
    handleListParamsChange,
    getProductErrorMessage,
    refreshProducts,
    refreshSelectedProduct,
    loadAvailableRelatedProducts,
    handleCreate,
    handleSelect,
    handleOpenRelatedProduct,
    handleBack,
    handleDraftChange,
    handleLocalizedChange,
    handleLanguageSelect,
    handleSave,
    handleDelete,
    handleDeleteFromList,
    handleSetStatus,
  };
}
