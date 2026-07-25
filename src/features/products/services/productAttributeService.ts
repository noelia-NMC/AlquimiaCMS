import { apiClient } from "../../../services/apiClient";
import type {
  ApiResponse,
  JsonValue,
  ProductAttributePayload,
  ProductAttributeRequest,
  ProductAttributeResponse,
  ProductAttributeSummaryResponse,
  ProductAttributeTranslationRequest,
  ProductAttributeTranslationResponse,
  ProductLanguage,
} from "../types/product.types";

const PRODUCTS_ENDPOINT = "/api/v1/cms/products";

function getAttributesEndpoint(productId: string) {
  return `${PRODUCTS_ENDPOINT}/${productId}/attributes`;
}

function getAttributeEndpoint(productId: string, attributeId: string) {
  return `${getAttributesEndpoint(productId)}/${attributeId}`;
}

function cleanText(value: string) {
  return value.trim();
}

function toInteger(value: string) {
  const numericValue = Number(value.trim());
  return Number.isFinite(numericValue) ? Math.trunc(numericValue) : 0;
}

function toOptionalNumber(value: string) {
  const cleanValue = value.trim();

  if (!cleanValue) {
    return undefined;
  }

  const numericValue = Number(cleanValue);
  return Number.isFinite(numericValue) ? numericValue : undefined;
}

function formatJsonValue(value: JsonValue) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "";
  }
}

function formatSelectableValue(
  value: JsonValue,
  inputType: ProductAttributePayload["inputType"],
) {
  if (inputType === "SELECT" && typeof value === "string") {
    return value;
  }

  if (inputType === "MULTISELECT" && Array.isArray(value)) {
    return value
      .filter((item): item is string | number | boolean =>
        ["string", "number", "boolean"].includes(typeof item),
      )
      .map(String)
      .join("\n");
  }

  return formatJsonValue(value);
}

export function parseProductAttributeJson(
  value: string,
): JsonValue | undefined {
  const cleanValue = value.trim();

  if (!cleanValue) {
    return undefined;
  }

  return JSON.parse(cleanValue) as JsonValue;
}

export function createEmptyAttributePayload(): ProductAttributePayload {
  return {
    code: "",
    label: {
      en: "",
      es: "",
    },
    groupCode: "",
    inputType: "TEXT",
    valueText: {
      en: "",
      es: "",
    },
    valueNumber: "",
    valueBoolean: false,
    valueDate: "",
    valueJson: "",
    unit: {
      en: "",
      es: "",
    },
    isVisible: true,
    isFilterable: false,
    displayOrder: "0",
  };
}

export function normalizeProductAttributePayload(
  draft: ProductAttributePayload,
): ProductAttributePayload {
  return {
    ...draft,
    code: cleanText(draft.code).toUpperCase(),
    label: {
      en: cleanText(draft.label.en),
      es: cleanText(draft.label.es),
    },
    groupCode: cleanText(draft.groupCode).toUpperCase(),
    valueText: {
      en: cleanText(draft.valueText.en),
      es: cleanText(draft.valueText.es),
    },
    valueNumber: cleanText(draft.valueNumber),
    valueDate: cleanText(draft.valueDate),
    valueJson: draft.valueJson.trim(),
    unit: {
      en: cleanText(draft.unit.en),
      es: cleanText(draft.unit.es),
    },
    displayOrder: String(Math.max(0, toInteger(draft.displayOrder))),
  };
}

export function createProductAttributeRequest(
  draft: ProductAttributePayload,
): ProductAttributeRequest {
  const payload = normalizeProductAttributePayload(draft);
  const request: ProductAttributeRequest = {
    code: payload.code,
    label: payload.label.en,
    groupCode: payload.groupCode,
    inputType: payload.inputType,
    unit: payload.unit.en,
    isVisible: payload.isVisible,
    isFilterable: payload.isFilterable,
    displayOrder: Math.max(0, toInteger(payload.displayOrder)),
  };

  if (payload.inputType === "TEXT") {
    request.valueText = payload.valueText.en;
  }

  if (payload.inputType === "NUMBER") {
    const valueNumber = toOptionalNumber(payload.valueNumber);

    if (valueNumber !== undefined) {
      request.valueNumber = valueNumber;
    }
  }

  if (payload.inputType === "BOOLEAN") {
    request.valueBoolean = payload.valueBoolean;
  }

  if (payload.inputType === "DATE" && payload.valueDate) {
    request.valueDate = payload.valueDate;
  }

  if (payload.inputType === "JSON") {
    const valueJson = parseProductAttributeJson(payload.valueJson);

    if (valueJson !== undefined) {
      request.valueJson = valueJson;
    }
  }

  if (payload.inputType === "SELECT" && payload.valueJson.trim()) {
    request.valueJson = payload.valueJson.trim();
  }

  if (payload.inputType === "MULTISELECT") {
    const selectedValues = payload.valueJson
      .split("\n")
      .map((value) => value.trim())
      .filter(Boolean);

    if (selectedValues.length > 0) {
      request.valueJson = selectedValues;
    }
  }

  return request;
}

export function createProductAttributeTranslationRequest(
  draft: ProductAttributePayload,
): ProductAttributeTranslationRequest {
  return {
    label: draft.label.es.trim(),
    valueText: draft.valueText.es.trim(),
    unit: draft.unit.es.trim(),
  };
}

export function hasProductAttributeTranslation(draft: ProductAttributePayload) {
  return Boolean(
    draft.label.es.trim() || draft.valueText.es.trim() || draft.unit.es.trim(),
  );
}

export function findProductAttributeTranslation(
  translations: ProductAttributeTranslationResponse[],
  language: ProductLanguage,
) {
  return translations.find(
    (translation) => translation.languageCode.toLowerCase() === language,
  );
}

export function mapProductAttributeToPayload(
  attribute: ProductAttributeResponse,
): ProductAttributePayload {
  const spanishTranslation = findProductAttributeTranslation(
    attribute.translations ?? [],
    "es",
  );
  const value = attribute.value;

  return {
    code: attribute.code ?? "",
    label: {
      en: attribute.label ?? "",
      es: spanishTranslation?.label ?? "",
    },
    groupCode: attribute.groupCode ?? "",
    inputType: attribute.inputType,
    valueText: {
      en:
        attribute.inputType === "TEXT" && typeof value === "string"
          ? value
          : "",
      es: spanishTranslation?.valueText ?? "",
    },
    valueNumber:
      attribute.inputType === "NUMBER" && typeof value === "number"
        ? String(value)
        : "",
    valueBoolean:
      attribute.inputType === "BOOLEAN" && typeof value === "boolean"
        ? value
        : false,
    valueDate:
      attribute.inputType === "DATE" && typeof value === "string" ? value : "",
    valueJson: ["JSON", "SELECT", "MULTISELECT"].includes(attribute.inputType)
      ? formatSelectableValue(value, attribute.inputType)
      : "",
    unit: {
      en: attribute.unit ?? "",
      es: spanishTranslation?.unit ?? "",
    },
    isVisible: attribute.isVisible,
    isFilterable: attribute.isFilterable,
    displayOrder: String(attribute.displayOrder ?? 0),
  };
}

export async function getProductAttributes(productId: string) {
  const response = await apiClient.get<
    ApiResponse<ProductAttributeSummaryResponse[]>
  >(getAttributesEndpoint(productId));

  return response.data.data;
}

export async function getProductAttribute(
  productId: string,
  attributeId: string,
) {
  const response = await apiClient.get<ApiResponse<ProductAttributeResponse>>(
    getAttributeEndpoint(productId, attributeId),
  );

  return response.data.data;
}

export async function createProductAttribute(
  productId: string,
  draft: ProductAttributePayload,
) {
  const response = await apiClient.post<ApiResponse<ProductAttributeResponse>>(
    getAttributesEndpoint(productId),
    createProductAttributeRequest(draft),
  );

  return response.data.data;
}

export async function updateProductAttribute(
  productId: string,
  attributeId: string,
  draft: ProductAttributePayload,
) {
  const response = await apiClient.put<ApiResponse<ProductAttributeResponse>>(
    getAttributeEndpoint(productId, attributeId),
    createProductAttributeRequest(draft),
  );

  return response.data.data;
}

export async function deleteProductAttribute(
  productId: string,
  attributeId: string,
) {
  await apiClient.delete(getAttributeEndpoint(productId, attributeId));
}

export async function upsertProductAttributeTranslation(
  productId: string,
  attributeId: string,
  languageCode: Exclude<ProductLanguage, "en">,
  payload: ProductAttributeTranslationRequest,
) {
  const response = await apiClient.put<
    ApiResponse<ProductAttributeTranslationResponse>
  >(
    `${getAttributeEndpoint(productId, attributeId)}/translations/${languageCode}`,
    payload,
  );

  return response.data.data;
}
