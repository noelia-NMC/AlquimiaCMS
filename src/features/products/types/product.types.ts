export type ProductLanguage = "en" | "es";

export type ProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type ProductType = "STANDARD" | "VARIABLE";

export type ProductMediaRole = "MAIN" | "GALLERY" | "THUMBNAIL" | "BANNER";

export type MediaType = "IMAGE" | "VIDEO";

export type ProductAttributeInputType =
  | "TEXT"
  | "NUMBER"
  | "BOOLEAN"
  | "DATE"
  | "JSON"
  | "SELECT"
  | "MULTISELECT";

export type ProductOfferType = "SALE_PRICE" | "PERCENTAGE" | "FIXED_AMOUNT";

export type ProductRelationType = "RELATED" | "UPSELL" | "CROSS_SELL";

export type ProductOptionInputType = "SINGLE_SELECT" | "MULTI_SELECT";

export type ProductSortField =
  | "displayOrder"
  | "name"
  | "regularPrice"
  | "inventoryQuantity"
  | "createdAt"
  | "updatedAt"
  | "publishedAt";

export type SortDirection = "asc" | "desc";

export type JsonPrimitive = string | number | boolean | null;

export type JsonValue =
  | JsonPrimitive
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
  timestamp: string;
}

export interface CommercePage<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ProductLocalizedField {
  en: string;
  es: string;
}

export interface ProductImage {
  file: File;
  name: string;
  dimensions: string;
  size: string;
  url: string;
}

export interface ProductCategoryOption {
  id: string;
  name: string;
  parentId: string | null;
  parentName: string | null;
  isActive: boolean;
  isVisible: boolean;
}

export interface ProductProducerOption {
  id: string;
  name: string;
  isActive: boolean;
  isPublished: boolean;
}

export interface ProductSectionSettings {
  id?: string;
  code: "PRODUCTS";
  title: string;
  description: string;
  orderSection: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductSectionSettingsPayload {
  title: string;
  description: string;
  orderSection: number;
}

export interface ProductListParams {
  search?: string;
  status?: ProductStatus;
  productType?: ProductType;
  primaryCategoryId?: string;
  producerId?: string;
  isFeatured?: boolean;
  page?: number;
  size?: number;
  sortBy?: ProductSortField;
  sortDir?: SortDirection;
}

export interface ProductPayload {
  primaryCategoryId: string;
  producerId: string;
  slug: ProductLocalizedField;
  sku: string;
  name: ProductLocalizedField;
  shortDescription: ProductLocalizedField;
  description: ProductLocalizedField;
  content: ProductLocalizedField;
  productType: ProductType;
  status: ProductStatus;
  regularPrice: string;
  compareAtPrice: string;
  costPrice: string;
  currencyCode: string;
  trackInventory: boolean;
  inventoryQuantity: string;
  allowBackorder: boolean;
  weightGrams: string;
  isFeatured: boolean;
  displayOrder: string;
}

export interface ProductVariantPayload {
  sku: string;
  name: ProductLocalizedField;
  optionValues: Record<string, JsonValue>;
  regularPrice: string;
  compareAtPrice: string;
  currencyCode: string;
  trackInventory: boolean;
  inventoryQuantity: string;
  allowBackorder: boolean;
  isDefault: boolean;
  isActive: boolean;
  displayOrder: string;
}

export interface ProductAttributePayload {
  code: string;
  label: ProductLocalizedField;
  groupCode: string;
  inputType: ProductAttributeInputType;
  valueText: ProductLocalizedField;
  valueNumber: string;
  valueBoolean: boolean;
  valueDate: string;
  valueJson: string;
  unit: ProductLocalizedField;
  isVisible: boolean;
  isFilterable: boolean;
  displayOrder: string;
}

export interface ProductOfferPayload {
  variantId: string;
  name: ProductLocalizedField;
  description: ProductLocalizedField;
  offerType: ProductOfferType;
  discountValue: string;
  salePrice: string;
  currencyCode: string;
  startsAt: string;
  endsAt: string;
  priority: string;
  isActive: boolean;
}

export interface ProductOptionValuePayload {
  id?: string;
  code: string;
  label: string;
  description: string;
  priceDelta: string;
  isDefault: boolean;
  displayOrder: string;
  isActive: boolean;
}

export interface ProductOptionGroupPayload {
  code: string;
  name: string;
  description: string;
  inputType: ProductOptionInputType;
  isRequired: boolean;
  minSelections: string;
  maxSelections: string;
  displayOrder: string;
  isActive: boolean;
  values: ProductOptionValuePayload[];
}

export interface ProductRequest {
  primaryCategoryId: string;
  producerId?: string;
  slug?: string;
  sku?: string;
  name: string;
  shortDescription?: string;
  description?: string;
  content?: string;
  productType?: ProductType;
  status?: ProductStatus;
  regularPrice: number;
  compareAtPrice?: number;
  costPrice?: number;
  currencyCode?: string;
  trackInventory?: boolean;
  inventoryQuantity?: number;
  allowBackorder?: boolean;
  weightGrams?: number;
  isFeatured?: boolean;
  displayOrder?: number;
}

export interface ProductTranslationRequest {
  slug?: string;
  name?: string;
  shortDescription?: string;
  description?: string;
  content?: string;
}

export interface ProductTranslationResponse {
  id: string;
  languageId: string;
  languageCode: string;
  slug: string | null;
  name: string | null;
  shortDescription: string | null;
  description: string | null;
  content: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetResponse {
  id: string;
  mediaType: MediaType;
  storageProvider: string;
  bucketName: string;
  objectKey: string;
  url: string;
  fileName: string;
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  posterMediaAssetId: string | null;
  posterUrl: string | null;
  altText: string | null;
  caption: string | null;
  isPublic: boolean;
  isActive: boolean;
}

export interface ProductMediaAttachRequest {
  mediaAssetId: string;
  imageRole: ProductMediaRole;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ProductMediaResponse {
  id: string;
  imageRole: ProductMediaRole;
  displayOrder: number;
  isActive: boolean;
  media: MediaAssetResponse;
}

export interface ProductMediaSummaryResponse {
  id: string;
  imageRole: ProductMediaRole;
  displayOrder: number;
  isActive: boolean;
  mediaAssetId: string;
  mediaType: MediaType;
  url: string;
  altText: string | null;
  caption: string | null;
}

export interface ProductVariantRequest {
  sku?: string;
  name?: string;
  optionValues?: Record<string, JsonValue>;
  regularPrice?: number;
  compareAtPrice?: number;
  currencyCode?: string;
  trackInventory?: boolean;
  inventoryQuantity?: number;
  allowBackorder?: boolean;
  isDefault?: boolean;
  isActive?: boolean;
  displayOrder?: number;
}

export interface ProductVariantTranslationRequest {
  name?: string;
}

export interface ProductVariantTranslationResponse {
  id: string;
  languageId: string;
  languageCode: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariantResponse {
  id: string;
  productId: string;
  sku: string | null;
  name: string | null;
  optionValues: Record<string, JsonValue>;
  regularPrice: number | null;
  compareAtPrice: number | null;
  currencyCode: string | null;
  trackInventory: boolean;
  inventoryQuantity: number;
  allowBackorder: boolean;
  isDefault: boolean;
  isActive: boolean;
  displayOrder: number;
  translations: ProductVariantTranslationResponse[];
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface ProductCategoryAssignmentRequest {
  categoryId: string;
  displayOrder?: number;
}

export interface ProductCategoryAssignmentResponse {
  productId: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  isPrimary: boolean;
  displayOrder: number;
  createdAt: string;
  createdBy: string;
}

export interface ProductAttributeRequest {
  code: string;
  label: string;
  groupCode?: string;
  inputType?: ProductAttributeInputType;
  valueText?: string;
  valueNumber?: number;
  valueBoolean?: boolean;
  valueDate?: string;
  valueJson?: JsonValue;
  unit?: string;
  isVisible?: boolean;
  isFilterable?: boolean;
  displayOrder?: number;
}

export interface ProductAttributeTranslationRequest {
  label?: string;
  valueText?: string;
  unit?: string;
}

export interface ProductAttributeTranslationResponse {
  id: string;
  languageId: string;
  languageCode: string;
  label: string | null;
  valueText: string | null;
  unit: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductAttributeResponse {
  id: string;
  productId: string;
  code: string;
  label: string;
  groupCode: string | null;
  inputType: ProductAttributeInputType;
  value: JsonValue;
  unit: string | null;
  isVisible: boolean;
  isFilterable: boolean;
  displayOrder: number;
  translations: ProductAttributeTranslationResponse[];
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface ProductAttributeSummaryResponse {
  id: string;
  code: string;
  label: string;
  groupCode: string | null;
  inputType: ProductAttributeInputType;
  value: JsonValue;
  unit: string | null;
  isVisible: boolean;
  isFilterable: boolean;
  displayOrder: number;
}

export interface ProductOfferRequest {
  variantId?: string;
  name: string;
  description?: string;
  offerType: ProductOfferType;
  discountValue?: number;
  salePrice?: number;
  currencyCode?: string;
  startsAt?: string;
  endsAt?: string;
  priority?: number;
  isActive?: boolean;
}

export interface ProductOfferTranslationRequest {
  name?: string;
  description?: string;
}

export interface ProductOfferTranslationResponse {
  id: string;
  languageId: string;
  languageCode: string;
  name: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductOfferResponse {
  id: string;
  productId: string;
  variantId: string | null;
  variantSku: string | null;
  variantName: string | null;
  name: string;
  description: string | null;
  offerType: ProductOfferType;
  discountValue: number | null;
  salePrice: number | null;
  currencyCode: string | null;
  startsAt: string | null;
  endsAt: string | null;
  priority: number;
  isActive: boolean;
  translations: ProductOfferTranslationResponse[];
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export type ProductOfferSummaryResponse = Omit<
  ProductOfferResponse,
  | "productId"
  | "description"
  | "translations"
  | "createdAt"
  | "createdBy"
  | "updatedAt"
  | "updatedBy"
>;

export interface ProductRelatedRequest {
  relatedProductId: string;
  relationType?: ProductRelationType;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ProductRelatedResponse {
  id: string;
  productId: string;
  relatedProductId: string;
  relatedProductSlug: string;
  relatedProductSku: string | null;
  relatedProductName: string;
  relatedProductStatus: ProductStatus;
  relationType: ProductRelationType;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
}

export type ProductRelatedSummaryResponse = Omit<
  ProductRelatedResponse,
  "productId" | "createdAt" | "createdBy"
>;

export interface ProductRewardPointsRequest {
  rewardPoints: number | null;
}

export interface ProductVariantRewardPointsResponse {
  variantId: string;
  sku: string | null;
  name: string | null;
  rewardPoints: number | null;
  effectiveRewardPoints: number;
  isDefault: boolean;
  isActive: boolean;
}

export interface ProductRewardPointsResponse {
  productId: string;
  sku: string | null;
  name: string;
  rewardPoints: number | null;
  variants: ProductVariantRewardPointsResponse[];
}

export interface ProductOptionValueRequest {
  code: string;
  label: string;
  description?: string;
  priceDelta?: number;
  isDefault?: boolean;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ProductOptionValueResponse {
  id: string;
  code: string;
  label: string;
  description: string | null;
  priceDelta: number;
  isDefault: boolean;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductOptionGroupRequest {
  code: string;
  name: string;
  description?: string;
  inputType: ProductOptionInputType;
  isRequired?: boolean;
  minSelections?: number;
  maxSelections?: number;
  displayOrder?: number;
  isActive?: boolean;
  values?: ProductOptionValueRequest[];
}

export interface ProductOptionGroupResponse {
  id: string;
  code: string;
  name: string;
  description: string | null;
  inputType: ProductOptionInputType;
  isRequired: boolean;
  minSelections: number;
  maxSelections: number;
  displayOrder: number;
  isActive: boolean;
  values: ProductOptionValueResponse[];
}

export interface ProductOptionAssignmentRequest {
  optionGroupId: string;
  isRequiredOverride?: boolean;
  displayOrderOverride?: number;
  isActive?: boolean;
}

export interface ProductOptionAssignmentResponse {
  id: string;
  productId: string;
  optionGroup: ProductOptionGroupResponse;
  isRequired: boolean;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductSummaryResponse {
  id: string;
  primaryCategoryId: string;
  primaryCategorySlug: string;
  primaryCategoryName: string;
  producerId: string | null;
  producerName: string | null;
  slug: string;
  sku: string | null;
  name: string;
  shortDescription: string | null;
  productType: ProductType;
  status: ProductStatus;
  regularPrice: number;
  compareAtPrice: number | null;
  currencyCode: string;
  trackInventory: boolean;
  inventoryQuantity: number;
  allowBackorder: boolean;
  isFeatured: boolean;
  displayOrder: number;
  mainMedia: ProductMediaSummaryResponse | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDetailResponse {
  id: string;
  primaryCategoryId: string;
  primaryCategorySlug: string;
  primaryCategoryName: string;
  producerId: string | null;
  producerSlug: string | null;
  producerName: string | null;
  slug: string;
  sku: string | null;
  name: string;
  shortDescription: string | null;
  description: string | null;
  content: string | null;
  productType: ProductType;
  status: ProductStatus;
  regularPrice: number;
  compareAtPrice: number | null;
  costPrice: number | null;
  currencyCode: string;
  trackInventory: boolean;
  inventoryQuantity: number;
  allowBackorder: boolean;
  weightGrams: number | null;
  isFeatured: boolean;
  displayOrder: number;
  publishedAt: string | null;
  translations: ProductTranslationResponse[];
  mediaItems: ProductMediaResponse[];
  variants: ProductVariantResponse[];
  secondaryCategories: ProductCategoryAssignmentResponse[];
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export type ProductRecord = ProductSummaryResponse;
