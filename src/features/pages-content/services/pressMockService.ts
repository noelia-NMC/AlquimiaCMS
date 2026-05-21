import type { PressPayload, PressRecord } from "../types/press.types"

const MOCK_DELAY = 250

let mockPressArticles: PressRecord[] = [
    {
        id: "demanda-cafes-84-86-puntos",
        name: {
            es: "¿Ha cambiado la demanda de cafés de 84 a 86 puntos en los últimos años?",
            en: "Has the demand for 84 to 86 point coffees changed in recent years?",
        },
        slug: {
            es: "ha-cambiado-la-demanda-de-cafes-de-84-a-86-puntos-en-los-ultimos-anos",
            en: "has-the-demand-for-84-to-86-point-coffees-changed-in-recent-years",
        },
        newsLink: "noticia.com",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "IMG_8896.avif",
            dimensions: "1535×2156",
            size: "138 kB",
        },
    },
    {
        id: "crema-en-espresso",
        name: {
            es: "¿Por qué ya no es tan importante la crema del espresso?",
            en: "Why is espresso crema no longer so important?",
        },
        slug: {
            es: "por-que-ya-no-es-tan-importante-la-crema-del-espresso",
            en: "why-is-espresso-crema-no-longer-so-important",
        },
        newsLink: "noticia.com",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "crema-espresso.avif",
            dimensions: "1535×2156",
            size: "121 kB",
        },
    },
    {
        id: "expectativas-cuarta-ola",
        name: {
            es: "¿Cuáles son las expectativas de la cuarta ola del café?",
            en: "What are the expectations for coffee’s fourth wave?",
        },
        slug: {
            es: "cuales-son-las-expectativas-de-la-cuarta-ola-del-cafe",
            en: "what-are-the-expectations-for-coffees-fourth-wave",
        },
        newsLink: "noticia.com",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "cuarta-ola.avif",
            dimensions: "1535×2156",
            size: "129 kB",
        },
    },
    {
        id: "first-modbar-in-bolivia",
        name: {
            es: "La primera modbar en Bolivia",
            en: "The first modbar in Bolivia",
        },
        slug: {
            es: "la-primera-modbar-en-bolivia",
            en: "the-first-modbar-in-bolivia",
        },
        newsLink: "noticia.com",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "modbar-bolivia.avif",
            dimensions: "1535×2156",
            size: "144 kB",
        },
    },
]

function cloneData<T>(data: T): T {
    return JSON.parse(JSON.stringify(data)) as T
}

function resolveMock<T>(data: T): Promise<T> {
    return new Promise((resolve) => {
        window.setTimeout(() => {
            resolve(cloneData(data))
        }, MOCK_DELAY)
    })
}

function formatPublishedDate() {
    return new Intl.DateTimeFormat("es-BO", {
        month: "long",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date())
}

function createUniqueId(slug: string) {
    const cleanSlug = slug || `prensa-${Date.now()}`
    const exists = mockPressArticles.some((article) => article.id === cleanSlug)

    if (!exists) {
        return cleanSlug
    }

    return `${cleanSlug}-${Date.now()}`
}

export function createPressSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
}

export function createEmptyPressPayload(): PressPayload {
    return {
        name: {
            es: "",
            en: "",
        },
        slug: {
            es: "",
            en: "",
        },
        newsLink: "",
        status: "draft",
        image: null,
    }
}

export function mapPressToPayload(article: PressRecord): PressPayload {
    return {
        name: article.name,
        slug: article.slug,
        newsLink: article.newsLink,
        status: article.status,
        image: article.image,
    }
}

export async function getMockPressArticles() {
    return resolveMock(mockPressArticles)
}

export async function createMockPressArticle(payload: PressPayload) {
    const spanishSlug = payload.slug.es || createPressSlug(payload.name.es)
    const englishSlug = payload.slug.en || createPressSlug(payload.name.en)

    const newArticle: PressRecord = {
        id: createUniqueId(spanishSlug || englishSlug),
        name: payload.name,
        slug: {
            es: spanishSlug,
            en: englishSlug,
        },
        newsLink: payload.newsLink,
        status: payload.status,
        image: payload.image,
        publishedAt: formatPublishedDate(),
    }

    mockPressArticles = [newArticle, ...mockPressArticles]

    return resolveMock(newArticle)
}

export async function updateMockPressArticle(id: string, payload: PressPayload) {
    const currentArticle = mockPressArticles.find((article) => article.id === id)

    if (!currentArticle) {
        throw new Error("No se encontró la nota de prensa seleccionada.")
    }

    const updatedArticle: PressRecord = {
        ...currentArticle,
        name: payload.name,
        slug: {
            es: payload.slug.es || createPressSlug(payload.name.es),
            en: payload.slug.en || createPressSlug(payload.name.en),
        },
        newsLink: payload.newsLink,
        status: payload.status,
        image: payload.image,
    }

    mockPressArticles = mockPressArticles.map((article) => {
        if (article.id === id) {
            return updatedArticle
        }

        return article
    })

    return resolveMock(updatedArticle)
}

export async function deleteMockPressArticle(id: string) {
    mockPressArticles = mockPressArticles.filter((article) => article.id !== id)

    return resolveMock(undefined)
}