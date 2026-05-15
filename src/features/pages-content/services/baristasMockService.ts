import type { BaristaPayload, BaristaRecord } from "../types/barista.types"

const MOCK_DELAY = 250

let mockBaristas: BaristaRecord[] = [
    {
        id: "alejandra-schamisseddine",
        name: "Alejandra Schamisseddine",
        slug: "alejandra-schamisseddine",
        recognition: "Subcampeona Nacional de Barismo de Bolivia 2023",
        description:
            "Alejandra Schamisseddine es una profesional boliviana dedicada al café de especialidad. Se desempeña como barista, tostadora, Q grader e instructora AST, trabajando de manera integral en la evaluación, el tueste y la calidad del café. Es founder de Amé Specialty Coffee y co-founder de Alquimia Specialty Coffee y The black sheep coffee, proyectos desde los que impulsa el desarrollo del café de calidad en Bolivia y colabora con productores para mejorar el perfil y el valor de sus granos. Su enfoque está en seguir elevando el estándar del café boliviano, aportando desde la técnica, la experiencia sensorial y la construcción de una cultura cafetera más sólida.",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "IMG_8896.avif",
            dimensions: "1535×2156",
            size: "138 kB",
        },
    },
    {
        id: "leonardo-saucedo",
        name: "Leonardo Saucedo",
        slug: "leonardo-saucedo",
        recognition: "Barista especializado en métodos de filtrado",
        description:
            "Leonardo Saucedo forma parte del equipo de baristas de Alquimia, aportando experiencia en extracción, servicio y preparación de bebidas de especialidad. Su trabajo se enfoca en mantener consistencia en taza, resaltar los perfiles sensoriales del café boliviano y crear una experiencia cercana para cada cliente.",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "leonardo-saucedo.avif",
            dimensions: "1400×2100",
            size: "126 kB",
        },
    },
    {
        id: "nicolas-vargas",
        name: "Nicolás Vargas",
        slug: "nicolas-vargas",
        recognition: "Especialista en espresso y calibración",
        description:
            "Nicolás Vargas trabaja en la preparación y control de calidad de bebidas a base de espresso. Su perfil combina técnica, precisión y servicio, cuidando cada detalle del proceso para entregar una taza equilibrada y alineada con la identidad de Alquimia.",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "nicolas-vargas.avif",
            dimensions: "1400×2100",
            size: "119 kB",
        },
    },
    {
        id: "oswaldo-falcon",
        name: "Oswaldo Falcon",
        slug: "oswaldo-falcon",
        recognition: "Barista y anfitrión de experiencias",
        description:
            "Oswaldo Falcon acompaña la experiencia de los clientes desde la preparación hasta la explicación del café servido. Su trabajo busca conectar al consumidor con el origen, el proceso y las características sensoriales de cada bebida.",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "oswaldo-falcon.avif",
            dimensions: "1400×2100",
            size: "132 kB",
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
    const cleanSlug = slug || `barista-${Date.now()}`
    const exists = mockBaristas.some((barista) => barista.id === cleanSlug)

    if (!exists) {
        return cleanSlug
    }

    return `${cleanSlug}-${Date.now()}`
}

export function createBaristaSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
}

export function createEmptyBaristaPayload(): BaristaPayload {
    return {
        name: "",
        slug: "",
        recognition: "",
        description: "",
        status: "draft",
        image: null,
    }
}

export function mapBaristaToPayload(barista: BaristaRecord): BaristaPayload {
    return {
        name: barista.name,
        slug: barista.slug,
        recognition: barista.recognition,
        description: barista.description,
        status: barista.status,
        image: barista.image,
    }
}

export async function getMockBaristas() {
    return resolveMock(mockBaristas)
}

export async function createMockBarista(payload: BaristaPayload) {
    const slug = payload.slug || createBaristaSlug(payload.name)

    const newBarista: BaristaRecord = {
        id: createUniqueId(slug),
        name: payload.name,
        slug,
        recognition: payload.recognition,
        description: payload.description,
        status: payload.status,
        image: payload.image,
        publishedAt: formatPublishedDate(),
    }

    mockBaristas = [newBarista, ...mockBaristas]

    return resolveMock(newBarista)
}

export async function updateMockBarista(id: string, payload: BaristaPayload) {
    const currentBarista = mockBaristas.find((barista) => barista.id === id)

    if (!currentBarista) {
        throw new Error("No se encontró el barista seleccionado.")
    }

    const updatedBarista: BaristaRecord = {
        ...currentBarista,
        name: payload.name,
        slug: payload.slug || createBaristaSlug(payload.name),
        recognition: payload.recognition,
        description: payload.description,
        status: payload.status,
        image: payload.image,
    }

    mockBaristas = mockBaristas.map((barista) => {
        if (barista.id === id) {
            return updatedBarista
        }

        return barista
    })

    return resolveMock(updatedBarista)
}

export async function deleteMockBarista(id: string) {
    mockBaristas = mockBaristas.filter((barista) => barista.id !== id)

    return resolveMock(undefined)
}