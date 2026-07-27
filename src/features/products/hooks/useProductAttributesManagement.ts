import { useState } from "react";
import type {
  ProductAttributePayload,
  ProductAttributeResponse,
  ProductAttributeSummaryResponse,
} from "../types/product.types";
import {
  createEmptyAttributePayload,
  createProductAttribute,
  createProductAttributeTranslationRequest,
  deleteProductAttribute,
  getProductAttribute,
  getProductAttributes,
  hasProductAttributeTranslation,
  mapProductAttributeToPayload,
  normalizeProductAttributePayload,
  parseProductAttributeJson,
  updateProductAttribute,
  upsertProductAttributeTranslation,
} from "../services/productAttributeService";

interface UseProductAttributesManagementParams {
  onRefreshProduct?: () => Promise<void> | void;
  onNotice: (type: "success" | "error", message: string) => void;
  getErrorMessage: (error: unknown) => string;
}

function isNonNegativeInteger(value: string) {
  const numericValue = Number(value.trim());
  return Number.isInteger(numericValue) && numericValue >= 0;
}

function isValidNumber(value: string) {
  if (!value.trim()) {
    return true;
  }

  return Number.isFinite(Number(value));
}

function isValidDate(value: string) {
  if (!value.trim()) {
    return true;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function createAttributeCode(value: string) {
  return value
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);
}

export function useProductAttributesManagement({
  onRefreshProduct,
  onNotice,
  getErrorMessage,
}: UseProductAttributesManagementParams) {
  const [attributes, setAttributes] = useState<
    ProductAttributeSummaryResponse[]
  >([]);
  const [attributeDraft, setAttributeDraft] = useState<ProductAttributePayload>(
    () => createEmptyAttributePayload(),
  );
  const [editingAttributeId, setEditingAttributeId] = useState<string | null>(
    null,
  );
  const [
    editingAttributeHadSpanishTranslation,
    setEditingAttributeHadSpanishTranslation,
  ] = useState(false);
  const [isLoadingAttributes, setIsLoadingAttributes] = useState(false);
  const [isLoadingAttributeDetail, setIsLoadingAttributeDetail] =
    useState(false);
  const [isSavingAttribute, setIsSavingAttribute] = useState(false);
  const [deletingAttributeId, setDeletingAttributeId] = useState<string | null>(
    null,
  );

  function resetAttributeForm() {
    setAttributeDraft(createEmptyAttributePayload());
    setEditingAttributeId(null);
    setEditingAttributeHadSpanishTranslation(false);
  }

  async function loadAttributes(productId: string) {
    setIsLoadingAttributes(true);

    try {
      const response = await getProductAttributes(productId);
      setAttributes(response);
      return response;
    } catch (error) {
      setAttributes([]);
      onNotice("error", getErrorMessage(error));
      return [];
    } finally {
      setIsLoadingAttributes(false);
    }
  }

  function clearAttributes() {
    setAttributes([]);
    setIsLoadingAttributes(false);
    setIsLoadingAttributeDetail(false);
    setIsSavingAttribute(false);
    setDeletingAttributeId(null);
    resetAttributeForm();
  }

  function handleAttributeChange<K extends keyof ProductAttributePayload>(
    field: K,
    value: ProductAttributePayload[K],
  ) {
    setAttributeDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }));
  }

  function handleAttributeLocalizedChange(
    field: "label" | "valueText" | "unit",
    language: "en" | "es",
    value: string,
  ) {
    setAttributeDraft((currentDraft) => {
      const nextDraft: ProductAttributePayload = {
        ...currentDraft,
        [field]: {
          ...currentDraft[field],
          [language]: value,
        },
      };

      if (field === "label" && language === "en" && !editingAttributeId) {
        const codeWasAutomatic =
          !currentDraft.code.trim() ||
          currentDraft.code === createAttributeCode(currentDraft.label.en);

        if (codeWasAutomatic) {
          nextDraft.code = createAttributeCode(value);
        }
      }

      return nextDraft;
    });
  }

  async function handleEditAttribute(
    productId: string | null,
    attribute: ProductAttributeSummaryResponse | ProductAttributeResponse,
  ) {
    if (!productId || isLoadingAttributeDetail) {
      return false;
    }

    setIsLoadingAttributeDetail(true);

    try {
      const detail = await getProductAttribute(productId, attribute.id);

      setEditingAttributeId(detail.id);
      setEditingAttributeHadSpanishTranslation(
        (detail.translations ?? []).some(
          (translation) => translation.languageCode.toLowerCase() === "es",
        ),
      );
      setAttributeDraft(mapProductAttributeToPayload(detail));
      return true;
    } catch (error) {
      onNotice("error", getErrorMessage(error));
      return false;
    } finally {
      setIsLoadingAttributeDetail(false);
    }
  }

  function validateAttribute() {
    const draft = normalizeProductAttributePayload(attributeDraft);

    if (!draft.code) {
      return "Escribe el nombre de la característica en inglés.";
    }

    if (draft.code.length > 80) {
      return "El código del atributo no puede superar 80 caracteres.";
    }

    if (!draft.label.en) {
      return "El nombre de la característica en inglés es obligatorio.";
    }

    if (draft.label.en.length > 150 || draft.label.es.length > 150) {
      return "El nombre de la característica no puede superar 150 caracteres.";
    }

    if (draft.groupCode.length > 80) {
      return "El grupo del atributo no puede superar 80 caracteres.";
    }

    if (draft.unit.en.length > 50 || draft.unit.es.length > 50) {
      return "La unidad del atributo no puede superar 50 caracteres.";
    }

    if (!isNonNegativeInteger(draft.displayOrder)) {
      return "El orden de aparición debe ser un número entero mayor o igual a 0.";
    }

    if (draft.inputType === "NUMBER" && !isValidNumber(draft.valueNumber)) {
      return "El valor del atributo debe ser un número válido.";
    }

    if (draft.inputType === "DATE" && !isValidDate(draft.valueDate)) {
      return "La fecha del atributo no es válida.";
    }

    if (draft.inputType === "JSON" && draft.valueJson.trim()) {
      try {
        parseProductAttributeJson(draft.valueJson);
      } catch {
        return "El valor JSON no tiene un formato válido.";
      }
    }

    return "";
  }

  async function handleSaveAttribute(productId: string | null) {
    if (!productId || isSavingAttribute) {
      return false;
    }

    const validationMessage = validateAttribute();

    if (validationMessage) {
      onNotice("error", validationMessage);
      return false;
    }

    setIsSavingAttribute(true);

    try {
      const savedAttribute = editingAttributeId
        ? await updateProductAttribute(
            productId,
            editingAttributeId,
            attributeDraft,
          )
        : await createProductAttribute(productId, attributeDraft);
      const shouldSaveSpanishTranslation = editingAttributeId
        ? editingAttributeHadSpanishTranslation ||
          hasProductAttributeTranslation(attributeDraft)
        : hasProductAttributeTranslation(attributeDraft);

      if (shouldSaveSpanishTranslation) {
        try {
          await upsertProductAttributeTranslation(
            productId,
            savedAttribute.id,
            "es",
            createProductAttributeTranslationRequest(attributeDraft),
          );
        } catch (translationError) {
          await loadAttributes(productId);

          if (onRefreshProduct) {
            await onRefreshProduct();
          }

          onNotice(
            "error",
            `El atributo se guardó, pero falló su traducción en español: ${getErrorMessage(
              translationError,
            )}`,
          );
          return false;
        }
      }

      resetAttributeForm();
      await loadAttributes(productId);

      if (onRefreshProduct) {
        await onRefreshProduct();
      }

      onNotice(
        "success",
        editingAttributeId
          ? "Característica actualizada correctamente."
          : "Característica agregada correctamente.",
      );
      return true;
    } catch (error) {
      onNotice("error", getErrorMessage(error));
      return false;
    } finally {
      setIsSavingAttribute(false);
    }
  }

  async function handleDeleteAttribute(
    productId: string | null,
    attributeId: string,
  ) {
    if (!productId || deletingAttributeId) {
      return false;
    }

    setDeletingAttributeId(attributeId);

    try {
      await deleteProductAttribute(productId, attributeId);

      if (editingAttributeId === attributeId) {
        resetAttributeForm();
      }

      await loadAttributes(productId);

      if (onRefreshProduct) {
        await onRefreshProduct();
      }

      onNotice("success", "Característica eliminada correctamente.");
      return true;
    } catch (error) {
      onNotice("error", getErrorMessage(error));
      return false;
    } finally {
      setDeletingAttributeId(null);
    }
  }

  return {
    attributes,
    attributeDraft,
    editingAttributeId,
    isLoadingAttributes,
    isLoadingAttributeDetail,
    isSavingAttribute,
    deletingAttributeId,
    setAttributes,
    setAttributeDraft,
    loadAttributes,
    clearAttributes,
    resetAttributeForm,
    handleAttributeChange,
    handleAttributeLocalizedChange,
    handleEditAttribute,
    handleSaveAttribute,
    handleDeleteAttribute,
  };
}
