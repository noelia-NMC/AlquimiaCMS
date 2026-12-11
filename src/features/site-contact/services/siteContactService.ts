import { apiClient } from "../../../services/apiClient"
import type {
    ContactChannel,
    ContactChannelDraft,
    ContactGalleryDraft,
    ContactGalleryItem,
    ContactGeneralDraft,
    ContactLocation,
    ContactLocationDraft,
    ContactMediaAsset,
    ContactSocialDraft,
    ContactSocialLink,
    ContactTranslation,
    SiteContact,
} from "../types/siteContact.types"
import { hasEnglishTranslation } from "../utils/siteContactHelpers"

interface ApiResponse<T> {
    success: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
}

interface ApiTranslation {
    id?: string
    languageCode?: string
    languageName?: string
    title?: string
    socialTitle?: string
    galleryTitle?: string
    createdAt?: string
    updatedAt?: string
}

interface ApiChannel {
    id?: string
    channelType?: ContactChannel["channelType"]
    label?: string
    value?: string
    url?: string
    displayOrder?: number
    isVisible?: boolean
    createdAt?: string
    updatedAt?: string
}

interface ApiSocialLink {
    id?: string
    platform?: ContactSocialLink["platform"]
    displayName?: string
    handle?: string
    url?: string
    displayOrder?: number
    isVisible?: boolean
    createdAt?: string
    updatedAt?: string
}

interface ApiLocation {
    id?: string
    code?: string
    name?: string
    address?: string
    latitude?: number
    longitude?: number
    mapsUrl?: string
    isPrimary?: boolean
    displayOrder?: number
    isVisible?: boolean
    createdAt?: string
    updatedAt?: string
}

interface ApiMediaAsset {
    id?: string
    mediaType?: "IMAGE" | "VIDEO"
    url?: string
    fileName?: string
    originalFileName?: string
    mimeType?: string
    sizeBytes?: number
    width?: number
    height?: number
    altText?: string
    caption?: string
    isPublic?: boolean
    isActive?: boolean
}

interface ApiGalleryItem {
    id?: string
    mediaAssetId?: string
    media?: ApiMediaAsset | null
    altText?: string
    caption?: string
    displayOrder?: number
    isVisible?: boolean
    createdAt?: string
    updatedAt?: string
}

interface ApiSiteContact {
    id?: string
    code?: string
    title?: string
    socialTitle?: string
    galleryTitle?: string
    isActive?: boolean
    mapEnabled?: boolean
    mapZoom?: number
    translations?: ApiTranslation[]
    channels?: ApiChannel[]
    socialLinks?: ApiSocialLink[]
    locations?: ApiLocation[]
    gallery?: ApiGalleryItem[]
    createdAt?: string
    createdBy?: string
    updatedAt?: string
    updatedBy?: string
}

const CONTACT_BASE = "/api/v1/cms/site/contact"

function mapTranslation(item: ApiTranslation): ContactTranslation {
    return {
        id: item.id || "",
        languageCode: item.languageCode || "",
        languageName: item.languageName || "",
        title: item.title || "",
        socialTitle: item.socialTitle || "",
        galleryTitle: item.galleryTitle || "",
        createdAt: item.createdAt || "",
        updatedAt: item.updatedAt || "",
    }
}

function mapChannel(item: ApiChannel): ContactChannel {
    return {
        id: item.id || "",
        channelType: item.channelType || "OTHER",
        label: item.label || "",
        value: item.value || "",
        url: item.url || "",
        displayOrder: item.displayOrder ?? 0,
        isVisible: item.isVisible ?? false,
        createdAt: item.createdAt || "",
        updatedAt: item.updatedAt || "",
    }
}

function mapSocialLink(item: ApiSocialLink): ContactSocialLink {
    return {
        id: item.id || "",
        platform: item.platform || "OTHER",
        displayName: item.displayName || "",
        handle: item.handle || "",
        url: item.url || "",
        displayOrder: item.displayOrder ?? 0,
        isVisible: item.isVisible ?? false,
        createdAt: item.createdAt || "",
        updatedAt: item.updatedAt || "",
    }
}

function mapLocation(item: ApiLocation): ContactLocation {
    return {
        id: item.id || "",
        code: item.code || "",
        name: item.name || "",
        address: item.address || "",
        latitude: Number(item.latitude ?? 0),
        longitude: Number(item.longitude ?? 0),
        mapsUrl: item.mapsUrl || "",
        isPrimary: item.isPrimary ?? false,
        displayOrder: item.displayOrder ?? 0,
        isVisible: item.isVisible ?? false,
        createdAt: item.createdAt || "",
        updatedAt: item.updatedAt || "",
    }
}

function mapMediaAsset(item?: ApiMediaAsset | null): ContactMediaAsset | null {
    if (!item?.id) {
        return null
    }

    return {
        id: item.id,
        mediaType: item.mediaType || "IMAGE",
        url: item.url || "",
        fileName: item.fileName || "",
        originalFileName: item.originalFileName || "",
        mimeType: item.mimeType || "image/*",
        sizeBytes: item.sizeBytes ?? 0,
        width: item.width,
        height: item.height,
        altText: item.altText || "",
        caption: item.caption || "",
        isPublic: item.isPublic ?? true,
        isActive: item.isActive ?? true,
    }
}

function mapGalleryItem(item: ApiGalleryItem): ContactGalleryItem {
    return {
        id: item.id || "",
        mediaAssetId: item.mediaAssetId || item.media?.id || "",
        media: mapMediaAsset(item.media),
        altText: item.altText || item.media?.altText || "",
        caption: item.caption || item.media?.caption || "",
        displayOrder: item.displayOrder ?? 0,
        isVisible: item.isVisible ?? false,
        createdAt: item.createdAt || "",
        updatedAt: item.updatedAt || "",
    }
}

function sortByOrder<T extends { displayOrder: number }>(items: T[]) {
    return [...items].sort((first, second) => first.displayOrder - second.displayOrder)
}

function mapSiteContact(contact: ApiSiteContact): SiteContact {
    return {
        id: contact.id || "",
        code: contact.code || "DEFAULT",
        title: contact.title || "",
        socialTitle: contact.socialTitle || "",
        galleryTitle: contact.galleryTitle || "",
        isActive: contact.isActive ?? false,
        mapEnabled: contact.mapEnabled ?? false,
        mapZoom: contact.mapZoom ?? 13,
        translations: (contact.translations || []).map(mapTranslation),
        channels: sortByOrder((contact.channels || []).map(mapChannel)),
        socialLinks: sortByOrder((contact.socialLinks || []).map(mapSocialLink)),
        locations: sortByOrder((contact.locations || []).map(mapLocation)),
        gallery: sortByOrder((contact.gallery || []).map(mapGalleryItem)),
        createdAt: contact.createdAt || "",
        createdBy: contact.createdBy || "",
        updatedAt: contact.updatedAt || "",
        updatedBy: contact.updatedBy || "",
    }
}

export async function getSiteContact() {
    const response = await apiClient.get<ApiResponse<ApiSiteContact>>(CONTACT_BASE)
    return mapSiteContact(response.data.data)
}

export async function updateContactGeneral(
    draft: ContactGeneralDraft,
    englishExists: boolean,
) {
    await apiClient.put(CONTACT_BASE, {
        title: draft.title.trim(),
        socialTitle: draft.socialTitle.trim(),
        galleryTitle: draft.galleryTitle.trim(),
        isActive: draft.isActive,
        mapEnabled: draft.mapEnabled,
        mapZoom: Number(draft.mapZoom),
    })

    if (hasEnglishTranslation(draft)) {
        await apiClient.put(`${CONTACT_BASE}/translations/en`, {
            title: draft.englishTitle.trim(),
            socialTitle: draft.englishSocialTitle.trim(),
            galleryTitle: draft.englishGalleryTitle.trim(),
        })
    } else if (englishExists) {
        await apiClient.delete(`${CONTACT_BASE}/translations/en`)
    }
}

function channelRequest(draft: ContactChannelDraft) {
    return {
        channelType: draft.channelType,
        label: draft.label.trim(),
        value: draft.value.trim(),
        url: draft.url.trim() || null,
        displayOrder: Number(draft.displayOrder || 0),
        isVisible: draft.isVisible,
    }
}

export async function saveContactChannel(draft: ContactChannelDraft, id?: string) {
    if (id) {
        await apiClient.put(`${CONTACT_BASE}/channels/${id}`, channelRequest(draft))
        return
    }

    await apiClient.post(`${CONTACT_BASE}/channels`, channelRequest(draft))
}

function socialRequest(draft: ContactSocialDraft) {
    return {
        platform: draft.platform,
        displayName: draft.displayName.trim(),
        handle: draft.handle.trim() || null,
        url: draft.url.trim(),
        displayOrder: Number(draft.displayOrder || 0),
        isVisible: draft.isVisible,
    }
}

export async function saveContactSocialLink(draft: ContactSocialDraft, id?: string) {
    if (id) {
        await apiClient.put(`${CONTACT_BASE}/social-links/${id}`, socialRequest(draft))
        return
    }

    await apiClient.post(`${CONTACT_BASE}/social-links`, socialRequest(draft))
}

function locationRequest(draft: ContactLocationDraft) {
    return {
        code: draft.code.trim().toUpperCase(),
        name: draft.name.trim(),
        address: draft.address.trim(),
        latitude: Number(draft.latitude),
        longitude: Number(draft.longitude),
        mapsUrl: draft.mapsUrl.trim() || null,
        isPrimary: draft.isPrimary,
        displayOrder: Number(draft.displayOrder || 0),
        isVisible: draft.isVisible,
    }
}

export async function saveContactLocation(draft: ContactLocationDraft, id?: string) {
    if (id) {
        await apiClient.put(`${CONTACT_BASE}/locations/${id}`, locationRequest(draft))
        return
    }

    await apiClient.post(`${CONTACT_BASE}/locations`, locationRequest(draft))
}

export async function uploadContactGalleryImage(draft: ContactGalleryDraft) {
    if (!draft.file) {
        return draft.mediaAssetId
    }

    const formData = new FormData()
    formData.append("file", draft.file)

    const response = await apiClient.post<ApiResponse<ApiMediaAsset>>(
        "/api/v1/cms/media/assets/upload",
        formData,
        {
            params: {
                folder: "contact/gallery",
                altText: draft.altText.trim(),
                caption: draft.caption.trim() || undefined,
            },
            headers: {
                "Content-Type": "multipart/form-data",
            },
        },
    )

    return response.data.data.id || ""
}

function galleryRequest(draft: ContactGalleryDraft, mediaAssetId: string) {
    return {
        mediaAssetId,
        altText: draft.altText.trim(),
        caption: draft.caption.trim() || null,
        displayOrder: Number(draft.displayOrder || 0),
        isVisible: draft.isVisible,
    }
}

export async function saveContactGalleryItem(
    draft: ContactGalleryDraft,
    mediaAssetId: string,
    id?: string,
) {
    if (id) {
        await apiClient.put(
            `${CONTACT_BASE}/gallery/${id}`,
            galleryRequest(draft, mediaAssetId),
        )
        return
    }

    await apiClient.post(
        `${CONTACT_BASE}/gallery`,
        galleryRequest(draft, mediaAssetId),
    )
}

export async function deleteContactItem(
    kind: "CHANNEL" | "SOCIAL" | "LOCATION" | "GALLERY",
    id: string,
) {
    const segments = {
        CHANNEL: "channels",
        SOCIAL: "social-links",
        LOCATION: "locations",
        GALLERY: "gallery",
    } as const

    await apiClient.delete(`${CONTACT_BASE}/${segments[kind]}/${id}`)
}
