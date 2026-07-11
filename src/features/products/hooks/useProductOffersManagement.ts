import { useState } from "react"
import {
    createEmptyOfferPayload,
    createProductOffer,
    deleteProductOffer,
    getProductOfferById,
    getProductOffers,
    updateProductOffer,
    type ProductOfferPayload,
    type ProductOfferRecord,
} from "../services/productOfferService"

interface UseProductOffersManagementParams {
    onNotice: (type: "success" | "error", message: string) => void
    getErrorMessage: (error: unknown) => string
}

export function useProductOffersManagement({
    onNotice,
    getErrorMessage,
}: UseProductOffersManagementParams) {
    const [offers, setOffers] = useState<ProductOfferRecord[]>([])
    const [offerDraft, setOfferDraft] = useState<ProductOfferPayload>(() =>
        createEmptyOfferPayload(),
    )
    const [editingOfferId, setEditingOfferId] = useState<string | null>(null)

    function resetOfferForm() {
        setOfferDraft(createEmptyOfferPayload())
        setEditingOfferId(null)
    }

    async function loadOffers(productId: string) {
        try {
            const response = await getProductOffers(productId)
            setOffers(response)
        } catch {
            setOffers([])
        }
    }

    function clearOffers() {
        setOffers([])
        resetOfferForm()
    }

    function handleOfferChange(
        field: keyof ProductOfferPayload,
        value: ProductOfferPayload[keyof ProductOfferPayload],
    ) {
        setOfferDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    async function handleEditOffer(productId: string | null, offer: ProductOfferRecord) {
        if (!productId) {
            return
        }

        try {
            const detail = await getProductOfferById(productId, offer.id)

            setEditingOfferId(detail.id)
            setOfferDraft({
                variantId: detail.variantId || "",
                name: detail.name || "",
                description: detail.description || "",
                offerType: detail.offerType,
                discountValue: detail.discountValue ?? 0,
                salePrice: detail.salePrice ?? 0,
                currencyCode: detail.currencyCode || "BOB",
                startsAt: detail.startsAt ? detail.startsAt.slice(0, 16) : "",
                endsAt: detail.endsAt ? detail.endsAt.slice(0, 16) : "",
                priority: detail.priority ?? 0,
                isActive: detail.isActive,
            })
        } catch (error) {
            onNotice("error", getErrorMessage(error))
        }
    }

    async function handleSaveOffer(productId: string | null) {
        if (!productId) {
            return
        }

        if (!offerDraft.name.trim()) {
            onNotice("error", "El nombre de la promoción es obligatorio.")
            return
        }

        if (offerDraft.offerType !== "SALE_PRICE" && offerDraft.discountValue <= 0) {
            onNotice("error", "El descuento de la promoción debe ser mayor a 0.")
            return
        }

        if (offerDraft.offerType === "SALE_PRICE" && offerDraft.salePrice <= 0) {
            onNotice("error", "El precio promocional debe ser mayor a 0.")
            return
        }

        try {
            if (editingOfferId) {
                await updateProductOffer(productId, editingOfferId, offerDraft)
                onNotice("success", "Promoción modificada correctamente.")
            } else {
                await createProductOffer(productId, offerDraft)
                onNotice("success", "Promoción agregada correctamente.")
            }

            resetOfferForm()
            await loadOffers(productId)
        } catch (error) {
            onNotice("error", getErrorMessage(error))
        }
    }

    async function handleDeleteOffer(productId: string | null, offerId: string) {
        if (!productId) {
            return
        }

        try {
            await deleteProductOffer(productId, offerId)
            await loadOffers(productId)
            onNotice("success", "Promoción eliminada correctamente.")
        } catch (error) {
            onNotice("error", getErrorMessage(error))
        }
    }

    return {
        offers,
        offerDraft,
        editingOfferId,
        setOffers,
        loadOffers,
        clearOffers,
        resetOfferForm,
        handleOfferChange,
        handleEditOffer,
        handleSaveOffer,
        handleDeleteOffer,
    }
}