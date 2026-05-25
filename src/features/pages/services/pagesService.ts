import { apiClient } from "../../../services/apiClient"
import type {
    BuilderImage,
    BuilderLink,
    CardFormValues,
    CardTranslation,
    CmsPage,
    CommonTypeGroupCode,
    CommonTypeOption,
    PageSection,
    PageStatus,
    PageStatusOption,
    PageTypeLevel,
    SectionCard,
    SectionTemplateCategory,
} from "../types/page.types"

interface ApiResponse<T> {
    success: boolean
    code?: string
    message?: string
    data: T
    timestamp?: string
}

type ApiMaybeResponse<T> = ApiResponse<T> | T

interface ApiStatus {
    id: string
    code: string
    description: string
    displayOrder?: number
}

interface ApiCommonType {
    id: string
    code: string
    description?: string | null
    displayOrder?: number
}

interface ApiBuilderImage {
    id?: string
    url?: string
    altText?: string
    caption?: string
    imageRole?: string
    imageRoleId?: string
    displayOrder?: number | string
    mediaType?: string
}

interface ApiBuilderLink {
    id?: string
    label?: string
    url?: string
    linkType?: string
    linkTypeId?: string
    linkTarget?: string
    linkTargetId?: string
    displayOrder?: number
}

interface ApiBuilderCard {
    id: string
    title?: string
    subtitle?: string
    content?: string
    displayOrder?: number
    isVisible?: boolean
    images?: ApiBuilderImage[] | ApiBuilderImage
    links?: ApiBuilderLink[] | ApiBuilderLink
}

interface ApiCardTranslation {
    id?: string
    languageCode?: string
    language?: string
    languageName?: string
    title?: string
    subtitle?: string
    content?: string
}

interface ApiBuilderSection {
    id: string
    name?: string
    displayType?: string
    displayTypeId?: string
    displayTypeCode?: string
    displayOrder?: number
    isVisible?: boolean
    typeLevel?: PageTypeLevel | string
    cards?: ApiBuilderCard[] | ApiBuilderCard
    images?: ApiBuilderImage[] | ApiBuilderImage
    links?: ApiBuilderLink[] | ApiBuilderLink
}

interface ApiBuilderPage {
    id: string
    path?: string
    name?: string
    title?: string
    description?: string
    status?: string
    statusId?: string
    typeLevel?: PageTypeLevel | string
    sections?: ApiBuilderSection[] | ApiBuilderSection
    images?: ApiBuilderImage[] | ApiBuilderImage
    links?: ApiBuilderLink[] | ApiBuilderLink
}

export interface CreatePagePayload {
    path: string
    name: string
    statusId: string
    title: string
    description: string
    typeLevel: PageTypeLevel
    images: ApiBuilderImage[]
    links: ApiBuilderLink[]
}

export type UpdatePagePayload = CreatePagePayload

export interface PageTranslationPayload {
    title: string
    description: string
}

export interface CreateSectionPayload {
    name: string
    displayTypeId: string
    displayOrder: number
    isVisible: boolean
    typeLevel: PageTypeLevel
}

export type UpdateSectionPayload = CreateSectionPayload

export interface CreateCardPayload {
    title: string
    subtitle: string
    content: string
    displayOrder: number
    isVisible: boolean
}

export type UpdateCardPayload = CreateCardPayload

export interface UploadMediaPayload {
    file: File
    altText: string
    caption: string
    imageRoleId?: string
    displayOrder: number
    pageId?: string
    sectionId?: string
    cardId?: string
}

export interface UpdateImagePayload {
    url: string
    altText: string
    caption: string
    imageRoleId?: string
    displayOrder: number
}

export interface CreateLinkPayload {
    label: string
    url: string
    linkTypeId?: string
    linkTargetId?: string
    displayOrder: number
}

export type UpdateLinkPayload = CreateLinkPayload

export interface LinkOwnerPayload {
    pageId?: string
    sectionId?: string
    cardId?: string
}

function normalizeArray<T>(value: T[] | T | null | undefined): T[] {
    if (!value) {
        return []
    }

    return Array.isArray(value) ? value : [value]
}

function normalizeNumber(value: unknown, fallback = 0) {
    const parsedValue = Number(value)

    return Number.isFinite(parsedValue) ? parsedValue : fallback
}

function normalizeSlugFromPath(path?: string) {
    if (!path) {
        return ""
    }

    return path.replace(/^\/+/, "")
}

function normalizeTypeLevel(value?: string): PageTypeLevel {
    return value === "ZERO_LEVEL" ? "ZERO_LEVEL" : "ONE_LEVEL"
}

function unwrapApiData<T>(response: ApiMaybeResponse<T>) {
    if (
        response &&
        typeof response === "object" &&
        "data" in response &&
        "success" in response
    ) {
        return (response as ApiResponse<T>).data
    }

    return response as T
}

function removeEmptyValues<T extends object>(payload: T): Partial<T> {
    return Object.fromEntries(
        Object.entries(payload as Record<string, unknown>).filter(([, value]) => {
            return value !== undefined && value !== null && value !== ""
        }),
    ) as Partial<T>
}

function mapStatusCodeToPageStatus(status?: string): PageStatus {
    const normalizedStatus = String(status ?? "").trim().toUpperCase()

    if (
        normalizedStatus === "ACTIVE" ||
        normalizedStatus === "PUBLISHED" ||
        normalizedStatus === "ENABLED"
    ) {
        return "active"
    }

    return "inactive"
}

function mapStatusOption(status: ApiStatus): PageStatusOption | null {
    const code = status.code.trim().toUpperCase()

    if (code === "ACTIVE" || code === "PUBLISHED") {
        return {
            id: status.id,
            code: status.code,
            label: "Activo",
            value: "active",
        }
    }

    if (code === "INACTIVE" || code === "DRAFT" || code === "DISABLED") {
        return {
            id: status.id,
            code: status.code,
            label: "Inactivo",
            value: "inactive",
        }
    }

    return null
}

function mapDisplayTypeToCategory(displayType?: string): SectionTemplateCategory {
    const normalizedDisplayType = String(displayType ?? "").trim().toUpperCase()

    if (
        normalizedDisplayType.includes("CAROUSEL") ||
        normalizedDisplayType.includes("SLIDER")
    ) {
        return "carousel"
    }

    if (
        normalizedDisplayType.includes("GRID") ||
        normalizedDisplayType.includes("CARD") ||
        normalizedDisplayType.includes("LIST")
    ) {
        return "cards"
    }

    if (normalizedDisplayType.includes("BANNER")) {
        return "banner"
    }

    if (normalizedDisplayType.includes("GALLERY")) {
        return "gallery"
    }

    if (
        normalizedDisplayType.includes("HERO") ||
        normalizedDisplayType.includes("HEADER")
    ) {
        return "hero"
    }

    return "text"
}

function mapApiImage(image: ApiBuilderImage): BuilderImage {
    return {
        id: image.id ?? crypto.randomUUID(),
        url: image.url ?? "",
        altText: image.altText ?? "",
        caption: image.caption ?? "",
        imageRole: image.imageRole ?? image.imageRoleId ?? "",
        displayOrder: normalizeNumber(image.displayOrder, 0),
        mediaType: image.mediaType ?? "IMAGE",
    }
}

function mapApiLink(link: ApiBuilderLink): BuilderLink {
    return {
        id: link.id ?? crypto.randomUUID(),
        label: link.label ?? "",
        url: link.url ?? "",
        linkType: link.linkType ?? link.linkTypeId ?? "",
        linkTarget: link.linkTarget ?? link.linkTargetId ?? "",
        displayOrder: normalizeNumber(link.displayOrder, 0),
    }
}

function mapApiCard(card: ApiBuilderCard): SectionCard {
    const isVisible = card.isVisible !== false

    return {
        id: card.id,
        title: card.title ?? "",
        subtitle: card.subtitle ?? "",
        content: card.content ?? "",
        order: normalizeNumber(card.displayOrder, 0),
        isVisible,
        status: isVisible ? "active" : "inactive",
        images: normalizeArray(card.images).map(mapApiImage),
        links: normalizeArray(card.links).map(mapApiLink),
    }
}

function mapApiCardTranslation(translation: ApiCardTranslation): CardTranslation {
    return {
        id: translation.id ?? crypto.randomUUID(),
        languageCode: translation.languageCode ?? translation.language ?? "",
        languageName: translation.languageName ?? "",
        title: translation.title ?? "",
        subtitle: translation.subtitle ?? "",
        content: translation.content ?? "",
    }
}

function mapApiSectionToPageSection(
    section: ApiBuilderSection,
    page: Pick<ApiBuilderPage, "id" | "name">,
): PageSection {
    const displayType = section.displayType ?? section.displayTypeCode ?? "SECTION"
    const isVisible = section.isVisible !== false

    return {
        id: section.id,
        name: section.name?.trim() || displayType || "Sección",
        pageId: page.id,
        pageName: page.name ?? "Página",
        unit: "PÁGINA PRINCIPAL",
        template: displayType,
        templateId: section.displayTypeId ?? section.id,
        templateCategory: mapDisplayTypeToCategory(displayType),
        displayTypeId: section.displayTypeId,
        displayTypeCode: displayType,
        order: normalizeNumber(section.displayOrder, 0),
        isVisible,
        status: isVisible ? "active" : "inactive",
        typeLevel: normalizeTypeLevel(section.typeLevel),
        content: {},
        cards: normalizeArray(section.cards)
            .map(mapApiCard)
            .sort((firstCard, secondCard) => firstCard.order - secondCard.order),
        images: normalizeArray(section.images).map(mapApiImage),
        links: normalizeArray(section.links).map(mapApiLink),
    }
}

function mapApiPageToCmsPage(page: ApiBuilderPage): CmsPage {
    const path = page.path ?? ""

    return {
        id: page.id,
        path,
        name: page.name ?? "Página sin nombre",
        title: page.title ?? page.name ?? "Página sin título",
        description: page.description ?? "",
        unit: "PÁGINA PRINCIPAL",
        order: 0,
        status: mapStatusCodeToPageStatus(page.status),
        slug: normalizeSlugFromPath(path),
        statusId: page.statusId,
        typeLevel: normalizeTypeLevel(page.typeLevel),
    }
}

function mapApiCommonType(type: ApiCommonType): CommonTypeOption {
    return {
        id: type.id,
        code: type.code,
        description: type.description ?? type.code,
        displayOrder: normalizeNumber(type.displayOrder, 0),
    }
}

export function mapApiPageSections(page: ApiBuilderPage): PageSection[] {
    return normalizeArray(page.sections)
        .map((section) => mapApiSectionToPageSection(section, page))
        .sort((firstSection, secondSection) => firstSection.order - secondSection.order)
}

export async function getPageStatuses() {
    const response = await apiClient.get<ApiResponse<ApiStatus[]>>(
        "/api/v1/common/status-groups/PAGE_STATUS/statuses",
    )

    return response.data.data
        .map(mapStatusOption)
        .filter((status): status is PageStatusOption => Boolean(status))
        .sort((firstStatus, secondStatus) => {
            if (firstStatus.value === "active") {
                return -1
            }

            if (secondStatus.value === "active") {
                return 1
            }

            return 0
        })
}

export async function getCommonTypesByGroup(code: CommonTypeGroupCode) {
    const response = await apiClient.get<ApiResponse<ApiCommonType[]>>(
        `/api/v1/common/type-groups/${code}/types`,
    )

    return response.data.data.map(mapApiCommonType).sort((firstType, secondType) => {
        return firstType.displayOrder - secondType.displayOrder
    })
}

export async function getDisplayTypes() {
    return getCommonTypesByGroup("DISPLAY_TYPE")
}

export async function getRoleMediaTypes() {
    return getCommonTypesByGroup("ROLE_MEDIA")
}

export async function getLinkTypes() {
    return getCommonTypesByGroup("LINK_TYPE")
}

export async function getLinkTargetTypes() {
    return getCommonTypesByGroup("LINK_TARGET")
}

export async function getPages() {
    const response = await apiClient.get<ApiResponse<ApiBuilderPage[]>>(
        "/api/v1/builder-site/pages",
    )

    return response.data.data.map(mapApiPageToCmsPage)
}

export async function getPageById(id: string) {
    const response = await apiClient.get<ApiResponse<ApiBuilderPage>>(
        `/api/v1/builder-site/pages/${id}`,
    )

    return {
        page: mapApiPageToCmsPage(response.data.data),
        sections: mapApiPageSections(response.data.data),
        rawPage: response.data.data,
    }
}

export async function createPage(payload: CreatePagePayload) {
    const response = await apiClient.post<ApiResponse<ApiBuilderPage>>(
        "/api/v1/builder-site/pages",
        payload,
    )

    return mapApiPageToCmsPage(response.data.data)
}

export async function updatePage(id: string, payload: UpdatePagePayload) {
    const response = await apiClient.put<ApiResponse<ApiBuilderPage>>(
        `/api/v1/builder-site/pages/${id}`,
        payload,
    )

    return mapApiPageToCmsPage(response.data.data)
}

export async function deletePage(id: string) {
    await apiClient.delete(`/api/v1/builder-site/pages/${id}`)
}

export async function publishPage(id: string) {
    const response = await apiClient.patch<ApiResponse<ApiBuilderPage>>(
        `/api/v1/builder-site/pages/${id}/publish`,
    )

    return mapApiPageToCmsPage(response.data.data)
}

export async function getPageTranslations(id: string) {
    const response = await apiClient.get<ApiResponse<unknown[]>>(
        `/api/v1/builder-site/pages/${id}/translations`,
    )

    return response.data.data
}

export async function upsertPageTranslation(
    id: string,
    langCode: string,
    payload: PageTranslationPayload,
) {
    const response = await apiClient.put<ApiResponse<unknown>>(
        `/api/v1/builder-site/pages/${id}/translations/${langCode}`,
        payload,
    )

    return response.data.data
}

export async function getSections() {
    const response = await apiClient.get<ApiResponse<ApiBuilderSection[]>>(
        "/api/v1/builder-site/sections",
    )

    return response.data.data.map((section) =>
        mapApiSectionToPageSection(section, {
            id: "",
            name: "Página",
        }),
    )
}

export async function createSectionForPage(
    page: CmsPage,
    payload: CreateSectionPayload,
) {
    const response = await apiClient.post<ApiResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/pages/${page.id}/sections`,
        payload,
    )

    return mapApiSectionToPageSection(response.data.data, page)
}

export async function updateSection(
    section: PageSection,
    payload: UpdateSectionPayload,
) {
    const response = await apiClient.put<ApiResponse<ApiBuilderSection>>(
        `/api/v1/builder-site/sections/${section.id}`,
        payload,
    )

    return mapApiSectionToPageSection(response.data.data, {
        id: section.pageId,
        name: section.pageName,
    })
}

export async function removeSectionFromPage(sectionId: string, pageId: string) {
    await apiClient.delete(
        `/api/v1/builder-site/sections/${sectionId}/pages/${pageId}`,
    )
}

export async function deleteSection(sectionId: string) {
    await apiClient.delete(`/api/v1/builder-site/sections/${sectionId}`)
}

export async function getCards() {
    const response = await apiClient.get<ApiResponse<ApiBuilderCard[]>>(
        "/api/v1/builder-site/cards",
    )

    return response.data.data
        .map(mapApiCard)
        .sort((firstCard, secondCard) => firstCard.order - secondCard.order)
}

export async function createCardForSection(
    sectionId: string,
    payload: CreateCardPayload,
) {
    const response = await apiClient.post<ApiResponse<ApiBuilderCard>>(
        `/api/v1/builder-site/sections/${sectionId}/cards`,
        payload,
    )

    return mapApiCard(response.data.data)
}

export async function updateCard(id: string, payload: UpdateCardPayload) {
    const response = await apiClient.put<ApiResponse<ApiBuilderCard>>(
        `/api/v1/builder-site/cards/${id}`,
        payload,
    )

    return mapApiCard(response.data.data)
}

export async function removeCardFromSection(cardId: string, sectionId: string) {
    await apiClient.delete(
        `/api/v1/builder-site/cards/${cardId}/sections/${sectionId}`,
    )
}

export async function deleteCard(cardId: string) {
    await apiClient.delete(`/api/v1/builder-site/cards/${cardId}`)
}

export async function getCardTranslations(cardId: string) {
    const response = await apiClient.get<ApiResponse<ApiCardTranslation[]>>(
        `/api/v1/builder-site/cards/${cardId}/translations`,
    )

    return response.data.data.map(mapApiCardTranslation)
}

export async function upsertCardTranslation(
    cardId: string,
    langCode: string,
    payload: CardFormValues,
) {
    const response = await apiClient.put<ApiResponse<ApiCardTranslation>>(
        `/api/v1/builder-site/cards/${cardId}/translations/${langCode}`,
        payload,
    )

    return mapApiCardTranslation(response.data.data)
}

export async function uploadMedia(payload: UploadMediaPayload) {
    const formData = new FormData()

    formData.append("file", payload.file)

    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderImage>>(
        "/api/cms/media/upload",
        formData,
        {
            params: removeEmptyValues({
                altText: payload.altText,
                caption: payload.caption,
                imageRoleId: payload.imageRoleId,
                displayOrder: payload.displayOrder,
                pageId: payload.pageId,
                sectionId: payload.sectionId,
                cardId: payload.cardId,
            }),
            headers: {
                "Content-Type": "multipart/form-data",
                "X-User": "system",
            },
        },
    )

    return mapApiImage(unwrapApiData(response.data))
}

export async function assignImage(
    imageId: string,
    payload: LinkOwnerPayload,
) {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderImage>>(
        `/api/cms/images/${imageId}/assign`,
        removeEmptyValues(payload),
        {
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiImage(unwrapApiData(response.data))
}

export async function updateImage(id: string, payload: UpdateImagePayload) {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderImage>>(
        `/api/cms/images/${id}`,
        removeEmptyValues(payload),
        {
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiImage(unwrapApiData(response.data))
}

export async function deleteImage(id: string) {
    await apiClient.delete(`/api/cms/images/${id}`, {
        headers: {
            "X-User": "system",
        },
    })
}

export async function createLink(
    payload: CreateLinkPayload,
    owner?: LinkOwnerPayload,
) {
    const response = await apiClient.post<ApiMaybeResponse<ApiBuilderLink>>(
        "/api/cms/links",
        removeEmptyValues(payload),
        {
            params: removeEmptyValues(owner ?? {}),
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiLink(unwrapApiData(response.data))
}

export async function assignLink(linkId: string, payload: LinkOwnerPayload) {
    const response = await apiClient.patch<ApiMaybeResponse<ApiBuilderLink>>(
        `/api/cms/links/${linkId}/assign`,
        removeEmptyValues(payload),
        {
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiLink(unwrapApiData(response.data))
}

export async function updateLink(id: string, payload: UpdateLinkPayload) {
    const response = await apiClient.put<ApiMaybeResponse<ApiBuilderLink>>(
        `/api/cms/links/${id}`,
        removeEmptyValues(payload),
        {
            headers: {
                "X-User": "system",
            },
        },
    )

    return mapApiLink(unwrapApiData(response.data))
}

export async function deleteLink(id: string) {
    await apiClient.delete(`/api/cms/links/${id}`, {
        headers: {
            "X-User": "system",
        },
    })
}

export function getStatusLabel(status: PageStatus) {
    return status === "active" ? "Activo" : "Inactivo"
}

export function getStatusIdByPageStatus(
    statuses: PageStatusOption[],
    status: PageStatus,
) {
    return statuses.find((statusOption) => statusOption.value === status)?.id
}

export function createPagePathFromName(name: string) {
    const slug = name
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")

    return slug ? `/${slug}` : ""
}

export function createPageTitleFromName(name: string) {
    const normalizedName = name.trim()

    return normalizedName ? `${normalizedName} | Alquimia` : ""
}

export function getDisplayTypeIdForSection(
    displayTypes: CommonTypeOption[],
    section: PageSection,
) {
    if (section.displayTypeId) {
        return section.displayTypeId
    }

    const normalizedSectionType = String(section.displayTypeCode ?? section.template)
        .trim()
        .toUpperCase()

    return displayTypes.find((displayType) => {
        const normalizedCode = displayType.code.trim().toUpperCase()
        const normalizedDescription =
            displayType.description?.trim().toUpperCase() ?? ""

        return (
            normalizedCode === normalizedSectionType ||
            normalizedDescription === normalizedSectionType
        )
    })?.id
}

export function createSectionNameFromDisplayType(displayType: CommonTypeOption) {
    const description = displayType.description?.trim() ?? ""

    if (description && description !== displayType.code) {
        return description
    }

    return (
        displayType.code
            .toLowerCase()
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ") || "Nueva sección"
    )
}