import type { ExperiencePayload, ExperienceRecord } from "../types/experience.types"

const MOCK_DELAY = 250

let mockExperiences: ExperienceRecord[] = [
    {
        id: "experiencia-en-cata",
        name: "Experiencia en cata",
        slug: "experiencia-en-cata",
        description:
            "Vive nuestra Experiencia Sensorial: una cata guiada de tres cafés de especialidad, diseñada para llevarte a un recorrido completo por diferentes perfiles, procesos y expresiones del café. Durante la experiencia, podrás explorar cómo cambian los sabores, aromas y texturas según el origen, el más procesamiento y el tueste de cada grano, entendiendo de forma práctica lo que hace único a cada café.\nA lo largo de la cata, nuestros expertos baristas te acompañarán paso a paso, guiándote en la identificación de notas sensoriales, la percepción de acidez, cuerpo y dulzura, y explicando cómo cada variable influye en la taza final. Más que una degustación, es un espacio de aprendizaje práctico donde el café se vive desde la experiencia directa.\nCada café ha sido cuidadosamente seleccionado para mostrar contrastes claros y enriquecer tu percepción sensorial, permitiéndote descubrir nuevas referencias de sabor y desarrollar una mejor comprensión del café de especialidad.\nEs una experiencia pensada tanto para quienes se inician en este mundo como para quienes buscan profundizar su conocimiento, siempre en un entorno cercano, guiado y enfocado en la exploración sensorial del café en su máxima expresión.",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "IMG_8896.avif",
            dimensions: "1535×2156",
            size: "138 kB",
        },
    },
    {
        id: "tueste-ikawa",
        name: "Tueste ikawa",
        slug: "tueste-ikawa",
        description:
            "Experiencia enfocada en conocer el proceso de tueste de café de especialidad mediante Ikawa, explorando variables como temperatura, tiempo, desarrollo y perfil sensorial. Esta actividad permite entender cómo el tueste influye directamente en el sabor final de cada café.",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "tueste-ikawa.avif",
            dimensions: "1535×2156",
            size: "142 kB",
        },
    },
    {
        id: "experiencia-con-compass",
        name: "Experiencia con compass",
        slug: "experiencia-con-compass",
        description:
            "Experiencia diseñada para aprender a ajustar recetas de café usando herramientas de orientación sensorial. A través de ejercicios prácticos, se analizan variables como molienda, proporción, tiempo y extracción para mejorar la calidad final en taza.",
        publishedAt: "Abril 23, 2026 9:34 AM",
        status: "published",
        image: {
            name: "experiencia-compass.avif",
            dimensions: "1535×2156",
            size: "135 kB",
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
    const cleanSlug = slug || `experiencia-${Date.now()}`
    const exists = mockExperiences.some((experience) => experience.id === cleanSlug)

    if (!exists) {
        return cleanSlug
    }

    return `${cleanSlug}-${Date.now()}`
}

export function createExperienceSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
}

export function createEmptyExperiencePayload(): ExperiencePayload {
    return {
        name: "",
        slug: "",
        description: "",
        status: "draft",
        image: null,
    }
}

export function mapExperienceToPayload(experience: ExperienceRecord): ExperiencePayload {
    return {
        name: experience.name,
        slug: experience.slug,
        description: experience.description,
        status: experience.status,
        image: experience.image,
    }
}

export async function getMockExperiences() {
    return resolveMock(mockExperiences)
}

export async function createMockExperience(payload: ExperiencePayload) {
    const slug = payload.slug || createExperienceSlug(payload.name)

    const newExperience: ExperienceRecord = {
        id: createUniqueId(slug),
        name: payload.name,
        slug,
        description: payload.description,
        status: payload.status,
        image: payload.image,
        publishedAt: formatPublishedDate(),
    }

    mockExperiences = [newExperience, ...mockExperiences]

    return resolveMock(newExperience)
}

export async function updateMockExperience(id: string, payload: ExperiencePayload) {
    const currentExperience = mockExperiences.find((experience) => experience.id === id)

    if (!currentExperience) {
        throw new Error("No se encontró la experiencia seleccionada.")
    }

    const updatedExperience: ExperienceRecord = {
        ...currentExperience,
        name: payload.name,
        slug: payload.slug || createExperienceSlug(payload.name),
        description: payload.description,
        status: payload.status,
        image: payload.image,
    }

    mockExperiences = mockExperiences.map((experience) => {
        if (experience.id === id) {
            return updatedExperience
        }

        return experience
    })

    return resolveMock(updatedExperience)
}

export async function deleteMockExperience(id: string) {
    mockExperiences = mockExperiences.filter((experience) => experience.id !== id)

    return resolveMock(undefined)
}