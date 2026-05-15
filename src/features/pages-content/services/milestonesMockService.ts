import type { MilestonePayload, MilestoneRecord } from "../types/milestone.types"

const MOCK_DELAY = 250

let mockMilestones: MilestoneRecord[] = [
    {
        id: "subcampeona-nacional-de-barismo",
        name: "Subcampeona nacional de barismo",
        slug: "subcampeona-nacional-de-barismo",
        person: "Alejandra Schamisseddine",
        year: "2023",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "IMG_8896.avif",
            dimensions: "1535×2156",
            size: "138 kB",
        },
    },
    {
        id: "campeon-nacional-de-barismo",
        name: "Campeon nacional de barismo",
        slug: "campeon-nacional-de-barismo",
        person: "Leonardo Saucedo",
        year: "2024",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "campeon-barismo.avif",
            dimensions: "1535×2156",
            size: "128 kB",
        },
    },
    {
        id: "campeon-nacional-de-brewing",
        name: "Campeon nacional de brewing",
        slug: "campeon-nacional-de-brewing",
        person: "Nicolás Vargas",
        year: "2024",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "campeon-brewing.avif",
            dimensions: "1535×2156",
            size: "134 kB",
        },
    },
    {
        id: "lugar-nro-30",
        name: "Lugar Nro 30",
        slug: "lugar-nro-30",
        person: "Oswaldo Falcon",
        year: "2025",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "lugar-nro-30.avif",
            dimensions: "1535×2156",
            size: "121 kB",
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
    const cleanSlug = slug || `hito-${Date.now()}`
    const exists = mockMilestones.some((milestone) => milestone.id === cleanSlug)

    if (!exists) {
        return cleanSlug
    }

    return `${cleanSlug}-${Date.now()}`
}

export function createMilestoneSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
}

export function createEmptyMilestonePayload(): MilestonePayload {
    return {
        name: "",
        slug: "",
        person: "",
        year: "",
        status: "draft",
        image: null,
    }
}

export function mapMilestoneToPayload(milestone: MilestoneRecord): MilestonePayload {
    return {
        name: milestone.name,
        slug: milestone.slug,
        person: milestone.person,
        year: milestone.year,
        status: milestone.status,
        image: milestone.image,
    }
}

export async function getMockMilestones() {
    return resolveMock(mockMilestones)
}

export async function createMockMilestone(payload: MilestonePayload) {
    const slug = payload.slug || createMilestoneSlug(payload.name)

    const newMilestone: MilestoneRecord = {
        id: createUniqueId(slug),
        name: payload.name,
        slug,
        person: payload.person,
        year: payload.year,
        status: payload.status,
        image: payload.image,
        publishedAt: formatPublishedDate(),
    }

    mockMilestones = [newMilestone, ...mockMilestones]

    return resolveMock(newMilestone)
}

export async function updateMockMilestone(id: string, payload: MilestonePayload) {
    const currentMilestone = mockMilestones.find((milestone) => milestone.id === id)

    if (!currentMilestone) {
        throw new Error("No se encontró el hito seleccionado.")
    }

    const updatedMilestone: MilestoneRecord = {
        ...currentMilestone,
        name: payload.name,
        slug: payload.slug || createMilestoneSlug(payload.name),
        person: payload.person,
        year: payload.year,
        status: payload.status,
        image: payload.image,
    }

    mockMilestones = mockMilestones.map((milestone) => {
        if (milestone.id === id) {
            return updatedMilestone
        }

        return milestone
    })

    return resolveMock(updatedMilestone)
}

export async function deleteMockMilestone(id: string) {
    mockMilestones = mockMilestones.filter((milestone) => milestone.id !== id)

    return resolveMock(undefined)
}