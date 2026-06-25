import type { ProductPayload, ProductRecord } from "../types/product.types"

const MOCK_DELAY = 250

let mockProducts: ProductRecord[] = Array.from({ length: 17 }).map((_, index) => ({
    id: `cheesecake-${index + 1}`,
    name: {
        es: "Cheesecake",
        en: "Cheesecake",
    },
    slug: {
        es: "cheesecake",
        en: "cheesecake",
    },
    category: "Pastelería",
    price: "50",
    description: {
        es: "Corem ipsum dolor sit amet, consectetur adipiscing elit. Etiam eu turpis molestie, dictum est a, mattis tellus. Sed dignissim, metus nec fringilla accumsan, risus sem sollicitudin lacus, ut interdum tellus elit sed risus.",
        en: "Corem ipsum dolor sit amet, consectetur adipiscing elit. Etiam eu turpis molestie, dictum est a, mattis tellus. Sed dignissim, metus nec fringilla accumsan, risus sem sollicitudin lacus, ut interdum tellus elit sed risus.",
    },
    relatedProducts: ["Producto 1", "Producto 2", "Producto 3", "Producto 4"],
    publishedAt: "Abril 23, 2026 9:34 AM",
    status: "published",
    mainImage: null,
    hoverImage: null,
}))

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
    const cleanSlug = slug || `producto-${Date.now()}`
    const exists = mockProducts.some((product) => product.id === cleanSlug)

    if (!exists) {
        return cleanSlug
    }

    return `${cleanSlug}-${Date.now()}`
}

export function createProductSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
}

export function createEmptyProductPayload(): ProductPayload {
    return {
        name: {
            es: "",
            en: "",
        },
        slug: {
            es: "",
            en: "",
        },
        category: "",
        price: "",
        description: {
            es: "",
            en: "",
        },
        relatedProducts: [],
        status: "draft",
        mainImage: null,
        hoverImage: null,
    }
}

export function mapProductToPayload(product: ProductRecord): ProductPayload {
    return {
        name: product.name,
        slug: product.slug,
        category: product.category,
        price: product.price,
        description: product.description,
        relatedProducts: product.relatedProducts,
        status: product.status,
        mainImage: product.mainImage,
        hoverImage: product.hoverImage,
    }
}

export async function getMockProducts() {
    return resolveMock(mockProducts)
}

export async function createMockProduct(payload: ProductPayload) {
    const spanishSlug = payload.slug.es || createProductSlug(payload.name.es)
    const englishSlug = payload.slug.en || createProductSlug(payload.name.en)

    const newProduct: ProductRecord = {
        id: createUniqueId(spanishSlug || englishSlug),
        ...payload,
        slug: {
            es: spanishSlug,
            en: englishSlug,
        },
        publishedAt: formatPublishedDate(),
    }

    mockProducts = [newProduct, ...mockProducts]

    return resolveMock(newProduct)
}

export async function updateMockProduct(id: string, payload: ProductPayload) {
    const currentProduct = mockProducts.find((product) => product.id === id)

    if (!currentProduct) {
        throw new Error("No se encontró el producto seleccionado.")
    }

    const updatedProduct: ProductRecord = {
        ...currentProduct,
        ...payload,
        slug: {
            es: payload.slug.es || createProductSlug(payload.name.es),
            en: payload.slug.en || createProductSlug(payload.name.en),
        },
    }

    mockProducts = mockProducts.map((product) => {
        if (product.id === id) {
            return updatedProduct
        }

        return product
    })

    return resolveMock(updatedProduct)
}

export async function deleteMockProduct(id: string) {
    mockProducts = mockProducts.filter((product) => product.id !== id)

    return resolveMock(undefined)
}