import type { MediaType } from "./product.types";

export type ProductWebDetailType = "TYPE_A" | "TYPE_B";

export interface ProductWebDetailMediaDraft {
  mediaAssetId: string | null;
  url: string;
  mediaType: MediaType | null;
  fileName: string;
  altText: string;
}

export interface ProductWebDetailSectionBase {
  displayOrder: number;
  isActive: boolean;
}

export interface ProductWebDetailTastingNote {
  value: string;
  content: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductWebDetailFact {
  code: string;
  label: string;
  value: string;
  unit: string;
  content: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductWebDetailMetric {
  code: string;
  label: string;
  value: number;
  maxValue: number;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductWebDetailIngredient {
  label: string;
  value: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductWebDetailInstruction {
  instruction: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductWebDetailRecipeStep {
  title: string;
  instructions: ProductWebDetailInstruction[];
  displayOrder: number;
  isActive: boolean;
}

export interface ProductWebDetailTypeAHeroDraft
  extends ProductWebDetailSectionBase {
  backgroundMedia: ProductWebDetailMediaDraft;
  productMedia: ProductWebDetailMediaDraft;
  tastingNotes: ProductWebDetailTastingNote[];
  leftFacts: ProductWebDetailFact[];
  rightFacts: ProductWebDetailFact[];
}

export interface ProductWebDetailTypeAProcessDraft
  extends ProductWebDetailSectionBase {
  eyebrow: string;
  title: string;
  content: string;
}

export interface ProductWebDetailTypeAOriginDraft
  extends ProductWebDetailSectionBase {
  productMedia: ProductWebDetailMediaDraft;
  actionLabel: string;
}

export interface ProductWebDetailTypeASensoryDraft
  extends ProductWebDetailSectionBase {
  title: string;
  media: ProductWebDetailMediaDraft;
  metrics: ProductWebDetailMetric[];
}

export interface ProductWebDetailTypeARecipeDraft
  extends ProductWebDetailSectionBase {
  title: string;
  method: string;
  media: ProductWebDetailMediaDraft;
  ingredients: ProductWebDetailIngredient[];
  steps: ProductWebDetailRecipeStep[];
}

export interface ProductWebDetailTypeADraft {
  hero: ProductWebDetailTypeAHeroDraft;
  process: ProductWebDetailTypeAProcessDraft;
  origin: ProductWebDetailTypeAOriginDraft;
  sensoryProfile: ProductWebDetailTypeASensoryDraft;
  recipe: ProductWebDetailTypeARecipeDraft;
}

export interface ProductWebDetailInformation {
  label: string;
  value: string;
  content: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductWebDetailTypeBHeroDraft
  extends ProductWebDetailSectionBase {
  media: ProductWebDetailMediaDraft;
}

export interface ProductWebDetailTypeBIngredientsDraft {
  label: string;
  value: string;
  content: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductWebDetailTypeBAboutDraft
  extends ProductWebDetailSectionBase {
  title: string;
  content: string;
  information: ProductWebDetailInformation[];
  ingredients: ProductWebDetailTypeBIngredientsDraft;
}

export interface ProductWebDetailTypeBMonthlySelectionDraft
  extends ProductWebDetailSectionBase {
  enabled: boolean;
  promoId: string;
}

export interface ProductWebDetailTypeBRelatedDraft
  extends ProductWebDetailSectionBase {
  title: string;
  itemLimit: number;
}

export interface ProductWebDetailTypeBDraft {
  hero: ProductWebDetailTypeBHeroDraft;
  about: ProductWebDetailTypeBAboutDraft;
  monthlySelection: ProductWebDetailTypeBMonthlySelectionDraft;
  relatedProducts: ProductWebDetailTypeBRelatedDraft;
}

export interface ProductWebDetailDraft {
  detailType: ProductWebDetailType;
  isActive: boolean;
  typeA: ProductWebDetailTypeADraft;
  typeB: ProductWebDetailTypeBDraft;
}

export interface ProductWebDetailConfigurationRequest {
  detailType: ProductWebDetailType;
  isActive: boolean;
}

export interface ProductWebDetailTypeAHeroRequest
  extends ProductWebDetailSectionBase {
  backgroundMediaAssetId: string | null;
  productMediaAssetId: string | null;
  tastingNotes: ProductWebDetailTastingNote[];
  leftFacts: Array<Omit<ProductWebDetailFact, "unit"> & { unit: string | null }>;
  rightFacts: Array<Omit<ProductWebDetailFact, "unit"> & { unit: string | null }>;
}

export interface ProductWebDetailTypeARequest {
  hero: ProductWebDetailTypeAHeroRequest;
  process: ProductWebDetailTypeAProcessDraft;
  origin: Omit<ProductWebDetailTypeAOriginDraft, "productMedia"> & {
    productMediaAssetId: string | null;
  };
  sensoryProfile: Omit<ProductWebDetailTypeASensoryDraft, "media"> & {
    mediaAssetId: string | null;
  };
  recipe: Omit<ProductWebDetailTypeARecipeDraft, "media"> & {
    mediaAssetId: string | null;
  };
}

export interface ProductWebDetailTypeBRequest {
  hero: Omit<ProductWebDetailTypeBHeroDraft, "media"> & {
    mediaAssetId: string | null;
  };
  about: ProductWebDetailTypeBAboutDraft;
  monthlySelection: null | {
    promoId: string;
    displayOrder: number;
    isActive: boolean;
  };
  relatedProducts: ProductWebDetailTypeBRelatedDraft;
}

export interface ProductWebDetailCompactResponse {
  productId: string;
  detailType: ProductWebDetailType;
  isActive: boolean;
}
