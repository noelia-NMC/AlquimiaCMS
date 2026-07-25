import { useState } from "react"
import type {
    ProductOfferPayload,
    ProductOfferResponse,
    ProductOfferSummaryResponse,
} from "../types/product.types"
import {
    createEmptyOfferPayload,
    createProductOffer,
    createProductOfferTranslationRequest,
    deleteProductOffer,
    formatOfferDateTimeForApi,
    getProductOffer,
    getProductOffers,
    hasProductOfferTranslation,
    mapProductOfferToPayload,
    normalizeProductOfferPayload,
    updateProductOffer,
    upsertProductOfferTranslation,
} from "../services/productOfferService"

interface UseProductOffersManagementParams {
    onRefreshProduct?: () => Promise<void> | void
    onNotice: (type: "success" | "error", message: string) => void
    getErrorMessage: (error: unknown) => string
}

function isPositiveNumber(value: string) {
    const numericValue = Number(value.trim())
    return Number.isFinite(numericValue) && numericValue > 0
}

function isNonNegativeInteger(value: string) {
    const numericValue = Number(value.trim())
    return Number.isInteger(numericValue) && numericValue >= 0
}

export function useProductOffersManagement({
    onRefreshProduct,
    onNotice,
    getErrorMessage,
}: UseProductOffersManagementParams) {
    const [offers, setOffers] = useState<ProductOfferSummaryResponse[]>([])
    const [offerDraft, setOfferDraft] = useState<ProductOfferPayload>(() =>
        createEmptyOfferPayload(),
    )
    const [editingOfferId, setEditingOfferId] = useState<string | null>(null)
    const [editingOfferHadSpanishTranslation, setEditingOfferHadSpanishTranslation] =
        useState(false)
    const [isLoadingOffers, setIsLoadingOffers] = useState(false)
    const [isLoadingOfferDetail, setIsLoadingOfferDetail] = useState(false)
    const [isSavingOffer, setIsSavingOffer] = useState(false)
    const [deletingOfferId, setDeletingOfferId] = useState<string | null>(null)

    function resetOfferForm() {
        setOfferDraft(createEmptyOfferPayload())
        setEditingOfferId(null)
        setEditingOfferHadSpanishTranslation(false)
    }

    async function loadOffers(productId: string) {
        setIsLoadingOffers(true)

        try {
            const response = await getProductOffers(productId)
            setOffers(response)
            return response
        } catch (error) {
            setOffers([])
            onNotice("error", getErrorMessage(error))
            return []
        } finally {
            setIsLoadingOffers(false)
        }
    }

    function clearOffers() {
        setOffers([])
        setIsLoadingOffers(false)
        setIsLoadingOfferDetail(false)
        setIsSavingOffer(false)
        setDeletingOfferId(null)
        resetOfferForm()
    }

    function handleOfferChange<K extends keyof ProductOfferPayload>(
        field: K,
        value: ProductOfferPayload[K],
    ) {
        setOfferDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleOfferLocalizedChange(
        field: "name" | "description",
        language: "en" | "es",
        value: string,
    ) {
        setOfferDraft((currentDraft) => ({
            ...currentDraft,
            [field]: {
                ...currentDraft[field],
                [language]: value,
            },
        }))
    }

    async function handleEditOffer(
        productId: string | null,
        offer: ProductOfferSummaryResponse | ProductOfferResponse,
    ) {
        if (!productId || isLoadingOfferDetail) {
            return false
        }

        setIsLoadingOfferDetail(true)

        try {
            const detail = await getProductOffer(productId, offer.id)

            setEditingOfferId(detail.id)
            setEditingOfferHadSpanishTranslation(
                (detail.translations ?? []).some(
                    (translation) => translation.languageCode.toLowerCase() === "es",
                ),
            )
            setOfferDraft(mapProductOfferToPayload(detail))
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsLoadingOfferDetail(false)
        }
    }

    function validateOffer() {
        const draft = normalizeProductOfferPayload(offerDraft)

        if (!draft.name.en) {
            return "El nombre en inglés de la promoción es obligatorio."
        }

        if (draft.name.en.length > 150 || draft.name.es.length > 150) {
            return "El nombre de la promoción no puede superar 150 caracteres."
        }

        if (draft.offerType === "SALE_PRICE") {
            if (!isPositiveNumber(draft.salePrice)) {
                return "El precio promocional debe ser un número mayor a 0."
            }
        } else {
            if (!isPositiveNumber(draft.discountValue)) {
                return "El valor del descuento debe ser un número mayor a 0."
            }

            if (
                draft.offerType === "PERCENTAGE" &&
                Number(draft.discountValue) > 100
            ) {
                return "El porcentaje de descuento no puede superar el 100 %."
            }
        }

        if (draft.currencyCode.length !== 3) {
            return "La moneda debe tener exactamente 3 letras, por ejemplo BOB."
        }

        if (!isNonNegativeInteger(draft.priority)) {
            return "La prioridad debe ser un número entero mayor o igual a 0."
        }

        const startsAt = formatOfferDateTimeForApi(draft.startsAt)
        const endsAt = formatOfferDateTimeForApi(draft.endsAt)

        if (draft.startsAt && !startsAt) {
            return "La fecha y hora de inicio no es válida."
        }

        if (draft.endsAt && !endsAt) {
            return "La fecha y hora de finalización no es válida."
        }

        if (
            startsAt &&
            endsAt &&
            new Date(endsAt).getTime() <= new Date(startsAt).getTime()
        ) {
            return "La fecha de finalización debe ser posterior a la fecha de inicio."
        }

        return ""
    }

    async function handleSaveOffer(productId: string | null) {
        if (!productId || isSavingOffer) {
            return false
        }

        const validationMessage = validateOffer()

        if (validationMessage) {
            onNotice("error", validationMessage)
            return false
        }

        setIsSavingOffer(true)

        try {
            const savedOffer = editingOfferId
                ? await updateProductOffer(productId, editingOfferId, offerDraft)
                : await createProductOffer(productId, offerDraft)
            const shouldSaveSpanishTranslation = editingOfferId
                ? editingOfferHadSpanishTranslation ||
                  hasProductOfferTranslation(offerDraft)
                : hasProductOfferTranslation(offerDraft)

            if (shouldSaveSpanishTranslation) {
                try {
                    await upsertProductOfferTranslation(
                        productId,
                        savedOffer.id,
                        "es",
                        createProductOfferTranslationRequest(offerDraft),
                    )
                } catch (translationError) {
                    await loadOffers(productId)

                    if (onRefreshProduct) {
                        await onRefreshProduct()
                    }

                    onNotice(
                        "error",
                        `La promoción se guardó, pero falló su traducción en español: ${getErrorMessage(
                            translationError,
                        )}`,
                    )
                    return false
                }
            }

            resetOfferForm()
            await loadOffers(productId)

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice(
                "success",
                editingOfferId
                    ? "Promoción actualizada correctamente."
                    : "Promoción agregada correctamente.",
            )
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsSavingOffer(false)
        }
    }

    async function handleDeleteOffer(productId: string | null, offerId: string) {
        if (!productId || deletingOfferId) {
            return false
        }

        setDeletingOfferId(offerId)

        try {
            await deleteProductOffer(productId, offerId)

            if (editingOfferId === offerId) {
                resetOfferForm()
            }

            await loadOffers(productId)

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice("success", "Promoción eliminada correctamente.")
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setDeletingOfferId(null)
        }
    }

    return {
        offers,
        offerDraft,
        editingOfferId,
        isLoadingOffers,
        isLoadingOfferDetail,
        isSavingOffer,
        deletingOfferId,
        setOffers,
        setOfferDraft,
        loadOffers,
        clearOffers,
        resetOfferForm,
        handleOfferChange,
        handleOfferLocalizedChange,
        handleEditOffer,
        handleSaveOffer,
        handleDeleteOffer,
    }
}
