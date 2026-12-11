import { apiClient } from "../../../services/apiClient";
import type { ApiResponse, MediaAssetResponse, MediaType } from "../types/product.types";
import type {
  ProductWebDetailCompactResponse,
  ProductWebDetailConfigurationRequest,
  ProductWebDetailDraft,
  ProductWebDetailFact,
  ProductWebDetailInformation,
  ProductWebDetailIngredient,
  ProductWebDetailInstruction,
  ProductWebDetailMediaDraft,
  ProductWebDetailMetric,
  ProductWebDetailRecipeStep,
  ProductWebDetailTastingNote,
  ProductWebDetailType,
  ProductWebDetailTypeARequest,
  ProductWebDetailTypeBRequest,
} from "../types/productWebDetail.types";
import { validateProductMediaFile } from "../utils/productValidation";
import { optimizeProductImageForUpload } from "../utils/productImageOptimization";

const PRODUCTS_ENDPOINT = "/api/v1/cms/products";

type UnknownRecord = Record<string, unknown>;

const emptyMedia = (): ProductWebDetailMediaDraft => ({
  mediaAssetId: null,
  url: "",
  mediaType: null,
  fileName: "",
  altText: "",
});

const defaultMetrics: ProductWebDetailMetric[] = [
  ["GENERAL", "General", 1],
  ["AROMA", "Fragancia / Aroma", 2],
  ["FLAVOR", "Sabor", 3],
  ["ACIDITY", "Acidez", 4],
  ["BODY", "Cuerpo", 5],
  ["AFTERTASTE", "Retrogusto", 6],
  ["BALANCE", "Balance", 7],
].map(([code, label, displayOrder]) => ({
  code: String(code),
  label: String(label),
  value: 0,
  maxValue: 10,
  displayOrder: Number(displayOrder),
  isActive: true,
}));

export function createEmptyProductWebDetailDraft(): ProductWebDetailDraft {
  return {
    detailType: "TYPE_A",
    isActive: false,
    typeA: {
      hero: {
        backgroundMedia: emptyMedia(),
        productMedia: emptyMedia(),
        tastingNotes: [],
        leftFacts: [],
        rightFacts: [],
        displayOrder: 1,
        isActive: true,
      },
      process: {
        eyebrow: "PROCESO",
        title: "",
        content: "",
        displayOrder: 2,
        isActive: true,
      },
      origin: {
        productMedia: emptyMedia(),
        actionLabel: "SOBRE LA FINCA",
        displayOrder: 3,
        isActive: true,
      },
      sensoryProfile: {
        title: "PERFIL SENSORIAL",
        media: emptyMedia(),
        metrics: defaultMetrics,
        displayOrder: 4,
        isActive: true,
      },
      recipe: {
        title: "RECETA",
        method: "",
        media: emptyMedia(),
        ingredients: [],
        steps: [],
        displayOrder: 5,
        isActive: true,
      },
    },
    typeB: {
      hero: {
        media: emptyMedia(),
        displayOrder: 1,
        isActive: true,
      },
      about: {
        title: "SOBRE ESTE PRODUCTO",
        content: "",
        information: [],
        ingredients: {
          label: "INGREDIENTES",
          value: "",
          content: "",
          displayOrder: 10,
          isActive: true,
        },
        displayOrder: 2,
        isActive: true,
      },
      monthlySelection: {
        enabled: false,
        promoId: "",
        displayOrder: 3,
        isActive: true,
      },
      relatedProducts: {
        title: "PRODUCTOS RELACIONADOS",
        itemLimit: 4,
        displayOrder: 4,
        isActive: true,
      },
    },
  };
}

function asRecord(value: unknown): UnknownRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : {};
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function number(value: unknown, fallback: number) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function boolean(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}

function mediaType(value: unknown): MediaType | null {
  return value === "IMAGE" || value === "VIDEO" ? value : null;
}

function firstRecord(source: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const candidate = asRecord(source[key]);
    if (Object.keys(candidate).length > 0) return candidate;
  }
  return {};
}

function readMedia(
  source: UnknownRecord,
  idKeys: string[],
  objectKeys: string[],
): ProductWebDetailMediaDraft {
  const media = firstRecord(source, objectKeys);
  const nestedAsset = firstRecord(media, ["mediaAsset", "asset", "media"]);
  const resolved = Object.keys(nestedAsset).length > 0 ? nestedAsset : media;
  let mediaAssetId = "";

  for (const key of idKeys) {
    const candidate = text(source[key]);
    if (candidate) {
      mediaAssetId = candidate;
      break;
    }
  }

  mediaAssetId =
    mediaAssetId ||
    text(resolved.mediaAssetId) ||
    text(resolved.id) ||
    text(media.mediaAssetId) ||
    text(media.id);

  return {
    mediaAssetId: mediaAssetId || null,
    url:
      text(resolved.url) ||
      text(resolved.publicUrl) ||
      text(media.url) ||
      text(media.publicUrl),
    mediaType:
      mediaType(resolved.mediaType) ||
      mediaType(resolved.type) ||
      mediaType(media.mediaType) ||
      mediaType(media.type),
    fileName:
      text(resolved.originalFileName) ||
      text(resolved.fileName) ||
      text(media.originalFileName) ||
      text(media.fileName),
    altText: text(resolved.altText) || text(media.altText),
  };
}

function mapTastingNotes(value: unknown): ProductWebDetailTastingNote[] {
  return asArray(value).map((item, index) => {
    const record = asRecord(item);
    return {
      value: text(record.value),
      content: text(record.content),
      displayOrder: number(record.displayOrder, index + 1),
      isActive: boolean(record.isActive, true),
    };
  });
}

function mapFacts(value: unknown): ProductWebDetailFact[] {
  return asArray(value).map((item, index) => {
    const record = asRecord(item);
    return {
      code: text(record.code),
      label: text(record.label),
      value: text(record.value),
      unit: text(record.unit),
      content: text(record.content),
      displayOrder: number(record.displayOrder, index + 1),
      isActive: boolean(record.isActive, true),
    };
  });
}

function mapMetrics(value: unknown): ProductWebDetailMetric[] {
  const items = asArray(value);
  if (items.length === 0) return defaultMetrics;
  return items.map((item, index) => {
    const record = asRecord(item);
    return {
      code: text(record.code),
      label: text(record.label),
      value: number(record.value, 0),
      maxValue: number(record.maxValue, 10),
      displayOrder: number(record.displayOrder, index + 1),
      isActive: boolean(record.isActive, true),
    };
  });
}

function mapIngredients(value: unknown): ProductWebDetailIngredient[] {
  return asArray(value).map((item, index) => {
    const record = asRecord(item);
    return {
      label: text(record.label),
      value: text(record.value),
      displayOrder: number(record.displayOrder, index + 1),
      isActive: boolean(record.isActive, true),
    };
  });
}

function mapInstructions(value: unknown): ProductWebDetailInstruction[] {
  return asArray(value).map((item, index) => {
    const record = asRecord(item);
    return {
      instruction: text(record.instruction),
      displayOrder: number(record.displayOrder, index + 1),
      isActive: boolean(record.isActive, true),
    };
  });
}

function mapSteps(value: unknown): ProductWebDetailRecipeStep[] {
  return asArray(value).map((item, index) => {
    const record = asRecord(item);
    return {
      title: text(record.title),
      instructions: mapInstructions(record.instructions),
      displayOrder: number(record.displayOrder, index + 1),
      isActive: boolean(record.isActive, true),
    };
  });
}

function mapInformation(value: unknown): ProductWebDetailInformation[] {
  return asArray(value).map((item, index) => {
    const record = asRecord(item);
    return {
      label: text(record.label),
      value: text(record.value),
      content: text(record.content),
      displayOrder: number(record.displayOrder, index + 1),
      isActive: boolean(record.isActive, true),
    };
  });
}

function findTypeSource(
  root: UnknownRecord,
  type: ProductWebDetailType,
): UnknownRecord {
  const details = firstRecord(root, ["details", "webDetails", "content"]);
  const keys =
    type === "TYPE_A"
      ? ["typeA", "typeADetail", "webDetailA", "typeAContent"]
      : ["typeB", "typeBDetail", "webDetailB", "typeBContent"];
  const direct = firstRecord(root, keys);
  if (Object.keys(direct).length > 0) return direct;
  const nested = firstRecord(details, keys);
  if (Object.keys(nested).length > 0) return nested;

  const sectionKeys =
    type === "TYPE_A"
      ? ["process", "origin", "sensoryProfile", "recipe"]
      : ["about", "monthlySelection", "relatedProducts"];
  if (sectionKeys.some((key) => key in root)) return root;
  return {};
}

export function normalizeProductWebDetail(value: unknown): ProductWebDetailDraft {
  const draft = createEmptyProductWebDetailDraft();
  const root = asRecord(value);
  const configuration = firstRecord(root, ["configuration", "config"]);
  const detailTypeValue =
    text(root.detailType) ||
    text(root.webDetailType) ||
    text(configuration.detailType) ||
    text(configuration.webDetailType);

  if (detailTypeValue === "TYPE_A" || detailTypeValue === "TYPE_B") {
    draft.detailType = detailTypeValue;
  }

  draft.isActive = boolean(
    root.isActive,
    boolean(configuration.isActive, false),
  );

  const typeA = findTypeSource(root, "TYPE_A");
  const heroA = asRecord(typeA.hero);
  const process = asRecord(typeA.process);
  const origin = asRecord(typeA.origin);
  const sensory = asRecord(typeA.sensoryProfile);
  const recipe = asRecord(typeA.recipe);

  if (Object.keys(heroA).length > 0) {
    draft.typeA.hero = {
      backgroundMedia: readMedia(
        heroA,
        ["backgroundMediaAssetId"],
        ["backgroundMedia", "backgroundMediaAsset"],
      ),
      productMedia: readMedia(
        heroA,
        ["productMediaAssetId"],
        ["productMedia", "productMediaAsset"],
      ),
      tastingNotes: mapTastingNotes(heroA.tastingNotes),
      leftFacts: mapFacts(heroA.leftFacts),
      rightFacts: mapFacts(heroA.rightFacts),
      displayOrder: number(heroA.displayOrder, 1),
      isActive: boolean(heroA.isActive, true),
    };
  }

  if (Object.keys(process).length > 0) {
    draft.typeA.process = {
      eyebrow: text(process.eyebrow),
      title: text(process.title),
      content: text(process.content),
      displayOrder: number(process.displayOrder, 2),
      isActive: boolean(process.isActive, true),
    };
  }

  if (Object.keys(origin).length > 0) {
    draft.typeA.origin = {
      productMedia: readMedia(
        origin,
        ["productMediaAssetId"],
        ["productMedia", "productMediaAsset"],
      ),
      actionLabel: text(origin.actionLabel, "SOBRE LA FINCA"),
      displayOrder: number(origin.displayOrder, 3),
      isActive: boolean(origin.isActive, true),
    };
  }

  if (Object.keys(sensory).length > 0) {
    draft.typeA.sensoryProfile = {
      title: text(sensory.title, "PERFIL SENSORIAL"),
      media: readMedia(
        sensory,
        ["mediaAssetId"],
        ["media", "mediaAsset"],
      ),
      metrics: mapMetrics(sensory.metrics),
      displayOrder: number(sensory.displayOrder, 4),
      isActive: boolean(sensory.isActive, true),
    };
  }

  if (Object.keys(recipe).length > 0) {
    draft.typeA.recipe = {
      title: text(recipe.title, "RECETA"),
      method: text(recipe.method),
      media: readMedia(
        recipe,
        ["mediaAssetId"],
        ["media", "mediaAsset"],
      ),
      ingredients: mapIngredients(recipe.ingredients),
      steps: mapSteps(recipe.steps),
      displayOrder: number(recipe.displayOrder, 5),
      isActive: boolean(recipe.isActive, true),
    };
  }

  const typeB = findTypeSource(root, "TYPE_B");
  const heroB = asRecord(typeB.hero);
  const about = asRecord(typeB.about);
  const monthlySelection = asRecord(typeB.monthlySelection);
  const relatedProducts = asRecord(typeB.relatedProducts);

  if (Object.keys(heroB).length > 0) {
    draft.typeB.hero = {
      media: readMedia(heroB, ["mediaAssetId"], ["media", "mediaAsset"]),
      displayOrder: number(heroB.displayOrder, 1),
      isActive: boolean(heroB.isActive, true),
    };
  }

  if (Object.keys(about).length > 0) {
    const ingredients = asRecord(about.ingredients);
    draft.typeB.about = {
      title: text(about.title, "SOBRE ESTE PRODUCTO"),
      content: text(about.content),
      information: mapInformation(about.information),
      ingredients: {
        label: text(ingredients.label, "INGREDIENTES"),
        value: text(ingredients.value),
        content: text(ingredients.content),
        displayOrder: number(ingredients.displayOrder, 10),
        isActive: boolean(ingredients.isActive, true),
      },
      displayOrder: number(about.displayOrder, 2),
      isActive: boolean(about.isActive, true),
    };
  }

  if (Object.keys(monthlySelection).length > 0) {
    draft.typeB.monthlySelection = {
      enabled: true,
      promoId: text(monthlySelection.promoId),
      displayOrder: number(monthlySelection.displayOrder, 3),
      isActive: boolean(monthlySelection.isActive, true),
    };
  }

  if (Object.keys(relatedProducts).length > 0) {
    draft.typeB.relatedProducts = {
      title: text(relatedProducts.title, "PRODUCTOS RELACIONADOS"),
      itemLimit: number(relatedProducts.itemLimit, 4),
      displayOrder: number(relatedProducts.displayOrder, 4),
      isActive: boolean(relatedProducts.isActive, true),
    };
  }

  return draft;
}

export async function getProductWebDetail(productId: string) {
  try {
    const response = await apiClient.get<ApiResponse<unknown>>(
      `${PRODUCTS_ENDPOINT}/${productId}/web-detail`,
    );
    return normalizeProductWebDetail(response.data.data);
  } catch (error) {
    const response = asRecord(asRecord(error).response);
    if (number(response.status, 0) === 404) {
      return createEmptyProductWebDetailDraft();
    }
    throw error;
  }
}

export async function saveProductWebDetailConfiguration(
  productId: string,
  request: ProductWebDetailConfigurationRequest,
) {
  const response = await apiClient.put<ApiResponse<ProductWebDetailCompactResponse>>(
    `${PRODUCTS_ENDPOINT}/${productId}/web-detail`,
    request,
  );
  return response.data.data;
}

export async function saveProductWebDetailTypeA(
  productId: string,
  request: ProductWebDetailTypeARequest,
) {
  const response = await apiClient.put<ApiResponse<ProductWebDetailCompactResponse>>(
    `${PRODUCTS_ENDPOINT}/${productId}/web-detail/type-a`,
    request,
  );
  return response.data.data;
}

export async function saveProductWebDetailTypeB(
  productId: string,
  request: ProductWebDetailTypeBRequest,
) {
  const response = await apiClient.put<ApiResponse<ProductWebDetailCompactResponse>>(
    `${PRODUCTS_ENDPOINT}/${productId}/web-detail/type-b`,
    request,
  );
  return response.data.data;
}

export async function uploadProductWebDetailMedia(
  file: File,
  altText: string,
): Promise<MediaAssetResponse> {
  const validationError = validateProductMediaFile(file);
  if (validationError) throw new Error(validationError);

  const uploadFile = file.type.startsWith("image/")
    ? await optimizeProductImageForUpload(file, "WEB_DETAIL")
    : file;
  const formData = new FormData();
  formData.append("file", uploadFile);

  const response = await apiClient.post<ApiResponse<MediaAssetResponse>>(
    "/api/v1/cms/media/assets/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      params: {
        folder: "products/web-detail",
        altText: altText.trim() || undefined,
      },
    },
  );

  return response.data.data;
}
