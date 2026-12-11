import { useCallback, useEffect, useState } from "react"
import {
    deleteContactItem,
    getSiteContact,
    saveContactChannel,
    saveContactGalleryItem,
    saveContactLocation,
    saveContactSocialLink,
    updateContactGeneral,
    uploadContactGalleryImage,
} from "../services/siteContactService"
import type {
    ContactChannelDraft,
    ContactDeleteTarget,
    ContactGalleryDraft,
    ContactGeneralDraft,
    ContactLocationDraft,
    ContactNotice,
    ContactSocialDraft,
    SiteContact,
} from "../types/siteContact.types"

function getErrorMessage(error: unknown) {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = error.response as {
            data?: { message?: string }
            status?: number
        }

        if (response.data?.message) {
            return response.data.message
        }

        if (response.status === 401) {
            return "Tu sesión venció o no estás autenticada."
        }

        if (response.status === 403) {
            return "No tienes permisos para administrar Contacto WEB."
        }

        if (response.status === 404) {
            return "El contenido solicitado ya no existe o fue eliminado."
        }

        if (response.status === 409) {
            return "Ya existe un registro con esos datos."
        }
    }

    return error instanceof Error
        ? error.message
        : "No se pudo completar la operación. Intenta nuevamente."
}

export function useSiteContact() {
    const [contact, setContact] = useState<SiteContact | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [notice, setNotice] = useState<ContactNotice | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<ContactDeleteTarget | null>(null)

    const loadContact = useCallback(async (refresh = false) => {
        if (refresh) {
            setIsRefreshing(true)
        } else {
            setIsLoading(true)
        }

        try {
            const result = await getSiteContact()
            setContact(result)
        } catch (error) {
            setNotice({ type: "error", message: getErrorMessage(error) })
        } finally {
            setIsLoading(false)
            setIsRefreshing(false)
        }
    }, [])

    useEffect(() => {
        void loadContact()
    }, [loadContact])

    async function runMutation(action: () => Promise<void>, successMessage: string) {
        setIsSaving(true)

        try {
            await action()
            const result = await getSiteContact()
            setContact(result)
            setNotice({ type: "success", message: successMessage })
            return true
        } catch (error) {
            setNotice({ type: "error", message: getErrorMessage(error) })
            return false
        } finally {
            setIsSaving(false)
        }
    }

    function saveGeneral(draft: ContactGeneralDraft) {
        const englishExists = Boolean(
            contact?.translations.some(
                (translation) => translation.languageCode.toLowerCase() === "en",
            ),
        )

        return runMutation(
            () => updateContactGeneral(draft, englishExists),
            "La configuración de Contacto WEB se guardó correctamente.",
        )
    }

    function saveChannel(draft: ContactChannelDraft, id?: string) {
        return runMutation(
            () => saveContactChannel(draft, id),
            id
                ? "El canal de contacto se actualizó correctamente."
                : "El canal de contacto se agregó correctamente.",
        )
    }

    function saveSocial(draft: ContactSocialDraft, id?: string) {
        return runMutation(
            () => saveContactSocialLink(draft, id),
            id
                ? "La red social se actualizó correctamente."
                : "La red social se agregó correctamente.",
        )
    }

    function saveLocation(draft: ContactLocationDraft, id?: string) {
        return runMutation(
            () => saveContactLocation(draft, id),
            id
                ? "La ubicación se actualizó correctamente."
                : "La ubicación se agregó correctamente.",
        )
    }

    function saveGallery(draft: ContactGalleryDraft, id?: string) {
        return runMutation(async () => {
            const mediaAssetId = await uploadContactGalleryImage(draft)

            if (!mediaAssetId) {
                throw new Error("No se recibió el identificador de la imagen subida.")
            }

            await saveContactGalleryItem(draft, mediaAssetId, id)
        }, id ? "La imagen se actualizó correctamente." : "La imagen se agregó a la galería.")
    }

    function confirmDelete() {
        if (!deleteTarget) {
            return Promise.resolve(false)
        }

        return runMutation(
            () => deleteContactItem(deleteTarget.kind, deleteTarget.id),
            "El registro se eliminó correctamente.",
        ).then((success) => {
            if (success) {
                setDeleteTarget(null)
            }

            return success
        })
    }

    return {
        contact,
        isLoading,
        isRefreshing,
        isSaving,
        notice,
        deleteTarget,
        loadContact,
        saveGeneral,
        saveChannel,
        saveSocial,
        saveLocation,
        saveGallery,
        confirmDelete,
        setDeleteTarget,
        closeNotice: () => setNotice(null),
    }
}
