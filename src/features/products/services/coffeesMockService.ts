import type { CoffeePayload, CoffeeRecord } from "../types/coffee.types"

const MOCK_DELAY = 250

let mockCoffees: CoffeeRecord[] = [
    {
        id: "aire",
        name: {
            es: "Aire",
            en: "Aire",
        },
        slug: {
            es: "aire",
            en: "aire",
        },
        notes: {
            es: "Té de limón, Miel, Flor de café, Mandarina",
            en: "Lemon tea, Honey, Coffee flower, Tangerine",
        },
        producer: "Carmelo Yujra",
        price: "50",
        variety: "Geisha",
        process: "Lavado",
        grind: "En grano",
        altitude: "1750 msnm",
        fobPrice: "4$us/LB",
        cuppingScore: "87 puntos",
        lotId: "AU1302",
        purchaseDate: "13/2/26",
        acidity: 5,
        balance: 6,
        sweetness: 1,
        body: 6,
        recommendedEquipment: ["Equipamiento 1", "Equipamiento 2", "Equipamiento 3", "Equipamiento 4"],
        relatedProducts: ["Producto 1", "Producto 2", "Producto 3", "Producto 4"],
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: null,
        sensoryProfileImage: null,
    },
    {
        id: "ambar",
        name: {
            es: "Ambar",
            en: "Amber",
        },
        slug: {
            es: "ambar",
            en: "amber",
        },
        notes: {
            es: "Caramelo, Naranja, Chocolate",
            en: "Caramel, Orange, Chocolate",
        },
        producer: "Carmelo Yujra",
        price: "48",
        variety: "Caturra",
        process: "Natural",
        grind: "En grano",
        altitude: "1700 msnm",
        fobPrice: "3.8$us/LB",
        cuppingScore: "86 puntos",
        lotId: "AM1302",
        purchaseDate: "13/2/26",
        acidity: 4,
        balance: 5,
        sweetness: 5,
        body: 5,
        recommendedEquipment: ["Equipamiento 1", "Equipamiento 2"],
        relatedProducts: ["Producto 1", "Producto 3"],
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: null,
        sensoryProfileImage: null,
    },
    {
        id: "aura",
        name: {
            es: "Aura",
            en: "Aura",
        },
        slug: {
            es: "aura",
            en: "aura",
        },
        notes: {
            es: "Jazmín, Durazno, Miel",
            en: "Jasmine, Peach, Honey",
        },
        producer: "Finca Alquimia",
        price: "52",
        variety: "Geisha",
        process: "Honey",
        grind: "En grano",
        altitude: "1800 msnm",
        fobPrice: "4.2$us/LB",
        cuppingScore: "88 puntos",
        lotId: "AR1302",
        purchaseDate: "13/2/26",
        acidity: 6,
        balance: 6,
        sweetness: 5,
        body: 4,
        recommendedEquipment: ["Equipamiento 2", "Equipamiento 4"],
        relatedProducts: ["Producto 2", "Producto 4"],
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: null,
        sensoryProfileImage: null,
    },
    {
        id: "zafiro",
        name: {
            es: "Zafiro",
            en: "Sapphire",
        },
        slug: {
            es: "zafiro",
            en: "sapphire",
        },
        notes: {
            es: "Frutos rojos, Cacao, Panela",
            en: "Red fruits, Cacao, Panela",
        },
        producer: "Finca Alquimia",
        price: "45",
        variety: "Typica",
        process: "Lavado",
        grind: "En grano",
        altitude: "1650 msnm",
        fobPrice: "3.5$us/LB",
        cuppingScore: "85 puntos",
        lotId: "ZF1302",
        purchaseDate: "13/2/26",
        acidity: 4,
        balance: 5,
        sweetness: 4,
        body: 6,
        recommendedEquipment: ["Equipamiento 1"],
        relatedProducts: ["Producto 1"],
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: null,
        sensoryProfileImage: null,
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
    const cleanSlug = slug || `cafe-${Date.now()}`
    const exists = mockCoffees.some((coffee) => coffee.id === cleanSlug)

    if (!exists) {
        return cleanSlug
    }

    return `${cleanSlug}-${Date.now()}`
}

export function createCoffeeSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
}

export function createEmptyCoffeePayload(): CoffeePayload {
    return {
        name: {
            es: "",
            en: "",
        },
        slug: {
            es: "",
            en: "",
        },
        notes: {
            es: "",
            en: "",
        },
        producer: "",
        price: "",
        variety: "",
        process: "",
        grind: "",
        altitude: "",
        fobPrice: "",
        cuppingScore: "",
        lotId: "",
        purchaseDate: "",
        acidity: 1,
        balance: 1,
        sweetness: 1,
        body: 1,
        recommendedEquipment: [],
        relatedProducts: [],
        status: "draft",
        image: null,
        sensoryProfileImage: null,
    }
}

export function mapCoffeeToPayload(coffee: CoffeeRecord): CoffeePayload {
    return {
        name: coffee.name,
        slug: coffee.slug,
        notes: coffee.notes,
        producer: coffee.producer,
        price: coffee.price,
        variety: coffee.variety,
        process: coffee.process,
        grind: coffee.grind,
        altitude: coffee.altitude,
        fobPrice: coffee.fobPrice,
        cuppingScore: coffee.cuppingScore,
        lotId: coffee.lotId,
        purchaseDate: coffee.purchaseDate,
        acidity: coffee.acidity,
        balance: coffee.balance,
        sweetness: coffee.sweetness,
        body: coffee.body,
        recommendedEquipment: coffee.recommendedEquipment,
        relatedProducts: coffee.relatedProducts,
        status: coffee.status,
        image: coffee.image,
        sensoryProfileImage: coffee.sensoryProfileImage,
    }
}

export async function getMockCoffees() {
    return resolveMock(mockCoffees)
}

export async function createMockCoffee(payload: CoffeePayload) {
    const spanishSlug = payload.slug.es || createCoffeeSlug(payload.name.es)
    const englishSlug = payload.slug.en || createCoffeeSlug(payload.name.en)

    const newCoffee: CoffeeRecord = {
        id: createUniqueId(spanishSlug || englishSlug),
        ...payload,
        slug: {
            es: spanishSlug,
            en: englishSlug,
        },
        publishedAt: formatPublishedDate(),
    }

    mockCoffees = [newCoffee, ...mockCoffees]

    return resolveMock(newCoffee)
}

export async function updateMockCoffee(id: string, payload: CoffeePayload) {
    const currentCoffee = mockCoffees.find((coffee) => coffee.id === id)

    if (!currentCoffee) {
        throw new Error("No se encontró el café seleccionado.")
    }

    const updatedCoffee: CoffeeRecord = {
        ...currentCoffee,
        ...payload,
        slug: {
            es: payload.slug.es || createCoffeeSlug(payload.name.es),
            en: payload.slug.en || createCoffeeSlug(payload.name.en),
        },
    }

    mockCoffees = mockCoffees.map((coffee) => {
        if (coffee.id === id) {
            return updatedCoffee
        }

        return coffee
    })

    return resolveMock(updatedCoffee)
}

export async function deleteMockCoffee(id: string) {
    mockCoffees = mockCoffees.filter((coffee) => coffee.id !== id)

    return resolveMock(undefined)
}