import type {
    CmsPage,
    LocalizedTextValue,
    PageSection,
    PageStatus,
    SectionContent,
    SectionParameterDefinition,
    SectionTemplate,
    SectionTemplateCategory,
} from "../types/page.types"

const PAGES_STORAGE_KEY = "alquimia-cms-pages"
const SECTIONS_STORAGE_KEY = "alquimia-cms-page-sections"
const PAGES_STORAGE_VERSION_KEY = "alquimia-cms-pages-version"
const PAGES_DATA_VERSION = "alquimia-coffee-pages-v3"

export const sectionTemplateCategories: {
    id: SectionTemplateCategory
    label: string
    description: string
}[] = [
    {
        id: "hero",
        label: "Hero",
        description: "Portadas principales para presentar una página.",
    },
    {
        id: "carousel",
        label: "Carrusel",
        description: "Bloques deslizables para productos, imágenes o campañas.",
    },
    {
        id: "cards",
        label: "Cards",
        description: "Listados visuales para cafés, experiencias o beneficios.",
    },
    {
        id: "banner",
        label: "Banner",
        description: "Llamadas a la acción y bloques promocionales.",
    },
    {
        id: "text",
        label: "Texto",
        description: "Contenido editorial, descripciones y bloques informativos.",
    },
    {
        id: "gallery",
        label: "Galería",
        description: "Composiciones visuales para fotografías de tienda o productos.",
    },
]

export const sectionTemplates: SectionTemplate[] = [
    {
        id: "hero-editorial",
        name: "Hero editorial",
        category: "hero",
        description: "Imagen principal, título, subtítulo y llamada a la acción.",
        previewTitle: "Hero con imagen principal",
        previewDescription: "Ideal para inicio, cafés destacados o experiencias.",
        parameters: [
            {
                id: "eyebrow",
                label: "Texto superior",
                type: "text",
                localized: true,
            },
            {
                id: "title",
                label: "Título principal",
                type: "text",
                required: true,
                localized: true,
            },
            {
                id: "description",
                label: "Descripción",
                type: "textarea",
                localized: true,
            },
            {
                id: "image",
                label: "Imagen principal",
                type: "image",
                required: true,
            },
            {
                id: "ctaLabel",
                label: "Texto del botón",
                type: "text",
                localized: true,
            },
            {
                id: "ctaUrl",
                label: "URL del botón",
                type: "url",
            },
        ],
    },
    {
        id: "coffee-carousel",
        name: "Carrusel de cafés",
        category: "carousel",
        description: "Carrusel para mostrar cafés destacados o productos de temporada.",
        previewTitle: "Carrusel horizontal",
        previewDescription: "Perfecto para destacar bolsas de café, métodos o promociones.",
        parameters: [
            {
                id: "title",
                label: "Título de sección",
                type: "text",
                localized: true,
                required: true,
            },
            {
                id: "description",
                label: "Descripción corta",
                type: "textarea",
                localized: true,
            },
            {
                id: "image",
                label: "Imagen de referencia",
                type: "image",
            },
        ],
    },
    {
        id: "experience-cards",
        name: "Cards de experiencias",
        category: "cards",
        description: "Bloque de tarjetas para catas, cursos o experiencias en tienda.",
        previewTitle: "Grid de tarjetas",
        previewDescription: "Muestra varias experiencias con imagen, texto y botón.",
        parameters: [
            {
                id: "title",
                label: "Título de bloque",
                type: "text",
                localized: true,
                required: true,
            },
            {
                id: "cardOneTitle",
                label: "Tarjeta 1",
                type: "text",
                localized: true,
            },
            {
                id: "cardTwoTitle",
                label: "Tarjeta 2",
                type: "text",
                localized: true,
            },
            {
                id: "cardThreeTitle",
                label: "Tarjeta 3",
                type: "text",
                localized: true,
            },
        ],
    },
    {
        id: "promo-banner",
        name: "Banner promocional",
        category: "banner",
        description: "Banner para campañas, lanzamientos o reservas.",
        previewTitle: "Banner con CTA",
        previewDescription: "Una franja visual con texto fuerte y acción principal.",
        parameters: [
            {
                id: "title",
                label: "Mensaje principal",
                type: "text",
                localized: true,
                required: true,
            },
            {
                id: "description",
                label: "Mensaje secundario",
                type: "textarea",
                localized: true,
            },
            {
                id: "ctaLabel",
                label: "Texto del botón",
                type: "text",
                localized: true,
            },
            {
                id: "ctaUrl",
                label: "URL del botón",
                type: "url",
            },
        ],
    },
    {
        id: "editorial-text",
        name: "Texto editorial",
        category: "text",
        description: "Bloque de contenido para historias de origen, barismo o marca.",
        previewTitle: "Bloque editorial",
        previewDescription: "Texto amplio con jerarquía clara para lectura.",
        parameters: [
            {
                id: "title",
                label: "Título",
                type: "text",
                localized: true,
                required: true,
            },
            {
                id: "body",
                label: "Contenido",
                type: "textarea",
                localized: true,
                required: true,
            },
        ],
    },
    {
        id: "store-gallery",
        name: "Galería de cafetería",
        category: "gallery",
        description: "Composición visual para fotos de tienda, baristas o productos.",
        previewTitle: "Galería visual",
        previewDescription: "Grid de imágenes con texto contextual.",
        parameters: [
            {
                id: "title",
                label: "Título de galería",
                type: "text",
                localized: true,
            },
            {
                id: "imageOne",
                label: "Imagen 1",
                type: "image",
            },
            {
                id: "imageTwo",
                label: "Imagen 2",
                type: "image",
            },
            {
                id: "imageThree",
                label: "Imagen 3",
                type: "image",
            },
        ],
    },
]

const defaultPages: CmsPage[] = [
    {
        id: "inicio",
        name: "Inicio",
        description: "Página principal de Alquimia Specialty Coffee.",
        unit: "PÁGINA PRINCIPAL",
        order: 0,
        status: "active",
        slug: "inicio",
    },
    {
        id: "nuestros-cafes",
        name: "Nuestros cafés",
        description: "Catálogo de cafés, métodos, tuestes y perfiles.",
        unit: "PÁGINA PRINCIPAL",
        order: 0,
        status: "active",
        slug: "nuestros-cafes",
    },
    {
        id: "experiencias",
        name: "Experiencias",
        description: "Catas, degustaciones y experiencias en tienda.",
        unit: "PÁGINA PRINCIPAL",
        order: 0,
        status: "active",
        slug: "experiencias",
    },
    {
        id: "baristas",
        name: "Baristas",
        description: "Equipo, cultura cafetera y especialistas de Alquimia.",
        unit: "PÁGINA PRINCIPAL",
        order: 0,
        status: "active",
        slug: "baristas",
    },
    {
        id: "productores",
        name: "Productores",
        description: "Historias de productores, origen y trazabilidad del café.",
        unit: "PÁGINA PRINCIPAL",
        order: 0,
        status: "active",
        slug: "productores",
    },
    {
        id: "contacto",
        name: "Contacto",
        description: "Ubicación, horarios, redes sociales y canales de contacto.",
        unit: "PÁGINA PRINCIPAL",
        order: 0,
        status: "active",
        slug: "contacto",
    },
    {
        id: "cursos",
        name: "Cursos",
        description: "Cursos de barismo, filtrados, espresso y cultura cafetera.",
        unit: "PÁGINA PRINCIPAL",
        order: 0,
        status: "inactive",
        slug: "cursos",
    },
]

function createLocalizedValue(es = "", en = ""): LocalizedTextValue {
    return { es, en }
}

function createDefaultContent(parameters: SectionParameterDefinition[]): SectionContent {
    return parameters.reduce<SectionContent>((content, parameter) => {
        if (parameter.localized) {
            content[parameter.id] = createLocalizedValue()
            return content
        }

        content[parameter.id] = ""
        return content
    }, {})
}

const defaultSections: PageSection[] = [
    {
        id: "inicio-hero",
        name: "Hero principal",
        pageId: "inicio",
        pageName: "Inicio",
        unit: "PÁGINA PRINCIPAL",
        template: "Hero editorial",
        templateId: "hero-editorial",
        templateCategory: "hero",
        order: 1,
        status: "active",
        content: {
            eyebrow: createLocalizedValue("Café de especialidad", "Specialty coffee"),
            title: createLocalizedValue("Alquimia Specialty Coffee", "Alquimia Specialty Coffee"),
            description: createLocalizedValue(
                "Café, origen y experiencia en cada taza.",
                "Coffee, origin and experience in every cup.",
            ),
            image: "",
            ctaLabel: createLocalizedValue("Conoce nuestros cafés", "Explore our coffees"),
            ctaUrl: "/website/products/coffees",
        },
    },
    {
        id: "inicio-cafes-destacados",
        name: "Cafés destacados",
        pageId: "inicio",
        pageName: "Inicio",
        unit: "PÁGINA PRINCIPAL",
        template: "Carrusel de cafés",
        templateId: "coffee-carousel",
        templateCategory: "carousel",
        order: 2,
        status: "active",
        content: {
            title: createLocalizedValue("Cafés destacados", "Featured coffees"),
            description: createLocalizedValue(
                "Selecciones de temporada tostadas para resaltar su origen.",
                "Seasonal selections roasted to highlight their origin.",
            ),
            image: "",
        },
    },
    {
        id: "inicio-experiencia-tienda",
        name: "Experiencia en tienda",
        pageId: "inicio",
        pageName: "Inicio",
        unit: "PÁGINA PRINCIPAL",
        template: "Banner promocional",
        templateId: "promo-banner",
        templateCategory: "banner",
        order: 3,
        status: "active",
        content: {
            title: createLocalizedValue("Vive la experiencia Alquimia", "Experience Alquimia"),
            description: createLocalizedValue(
                "Visítanos para probar filtrados, espresso y cafés de origen.",
                "Visit us for pour overs, espresso and origin coffees.",
            ),
            ctaLabel: createLocalizedValue("Ver ubicación", "View location"),
            ctaUrl: "/website/information/contact",
        },
    },
    {
        id: "nuestros-cafes-header",
        name: "Header de cafés",
        pageId: "nuestros-cafes",
        pageName: "Nuestros cafés",
        unit: "PÁGINA PRINCIPAL",
        template: "Texto editorial",
        templateId: "editorial-text",
        templateCategory: "text",
        order: 1,
        status: "active",
        content: {
            title: createLocalizedValue("Nuestros cafés", "Our coffees"),
            body: createLocalizedValue(
                "Trabajamos con cafés seleccionados por origen, proceso y perfil sensorial.",
                "We work with coffees selected by origin, process and sensory profile.",
            ),
        },
    },
]

function canUseStorage() {
    return typeof window !== "undefined" && Boolean(window.localStorage)
}

function ensureMockDataVersion() {
    if (!canUseStorage()) {
        return
    }

    const currentVersion = window.localStorage.getItem(PAGES_STORAGE_VERSION_KEY)

    if (currentVersion === PAGES_DATA_VERSION) {
        return
    }

    window.localStorage.setItem(PAGES_STORAGE_KEY, JSON.stringify(defaultPages))
    window.localStorage.setItem(SECTIONS_STORAGE_KEY, JSON.stringify(defaultSections))
    window.localStorage.setItem(PAGES_STORAGE_VERSION_KEY, PAGES_DATA_VERSION)
}

function readFromStorage<T>(key: string, fallback: T): T {
    if (!canUseStorage()) {
        return fallback
    }

    ensureMockDataVersion()

    const savedValue = window.localStorage.getItem(key)

    if (!savedValue) {
        return fallback
    }

    try {
        return JSON.parse(savedValue) as T
    } catch {
        return fallback
    }
}

function writeToStorage<T>(key: string, value: T) {
    if (!canUseStorage()) {
        return
    }

    window.localStorage.setItem(key, JSON.stringify(value))
}

function normalizeSlug(value: string) {
    return value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
}

export function getSectionTemplates() {
    return sectionTemplates
}

export function getSectionTemplateById(templateId: string) {
    return sectionTemplates.find((template) => template.id === templateId)
}

export function getPages() {
    return readFromStorage<CmsPage[]>(PAGES_STORAGE_KEY, defaultPages)
}

export function getPageById(id: string) {
    return getPages().find((page) => page.id === id)
}

export function createPage(payload: Omit<CmsPage, "id" | "slug">) {
    const pages = getPages()
    const slugBase = normalizeSlug(payload.name) || "nueva-pagina"
    let slug = slugBase
    let counter = 1

    while (pages.some((page) => page.slug === slug)) {
        slug = `${slugBase}-${counter}`
        counter += 1
    }

    const newPage: CmsPage = {
        ...payload,
        id: slug,
        slug,
    }

    writeToStorage(PAGES_STORAGE_KEY, [...pages, newPage])

    return newPage
}

export function updatePage(id: string, payload: Omit<CmsPage, "id" | "slug">) {
    const pages = getPages()

    const updatedPages = pages.map((page) => {
        if (page.id !== id) {
            return page
        }

        return {
            ...page,
            ...payload,
        }
    })

    writeToStorage(PAGES_STORAGE_KEY, updatedPages)

    return updatedPages.find((page) => page.id === id)
}

export function deletePage(pageId: string) {
    const pages = getPages()
    const sections = getSections()

    const updatedPages = pages.filter((page) => page.id !== pageId)
    const updatedSections = sections.filter((section) => section.pageId !== pageId)

    writeToStorage(PAGES_STORAGE_KEY, updatedPages)
    writeToStorage(SECTIONS_STORAGE_KEY, updatedSections)

    return updatedPages
}

export function getSections() {
    return readFromStorage<PageSection[]>(SECTIONS_STORAGE_KEY, defaultSections)
}

export function getSectionById(sectionId: string) {
    return getSections().find((section) => section.id === sectionId)
}

export function getSectionsByPageId(pageId: string) {
    return getSections()
        .filter((section) => section.pageId === pageId)
        .sort((firstSection, secondSection) => firstSection.order - secondSection.order)
}

export function createSection(page: CmsPage, template: SectionTemplate) {
    const sections = getSections()
    const pageSections = sections.filter((section) => section.pageId === page.id)
    const nextOrder = pageSections.length + 1

    const newSection: PageSection = {
        id: `${page.id}-${template.id}-${Date.now()}`,
        name: template.name,
        pageId: page.id,
        pageName: page.name,
        unit: page.unit,
        template: template.name,
        templateId: template.id,
        templateCategory: template.category,
        order: nextOrder,
        status: "active",
        content: createDefaultContent(template.parameters),
    }

    writeToStorage(SECTIONS_STORAGE_KEY, [...sections, newSection])

    return newSection
}

export function updateSectionContent(sectionId: string, content: SectionContent) {
    const sections = getSections()

    const updatedSections = sections.map((section) => {
        if (section.id !== sectionId) {
            return section
        }

        return {
            ...section,
            content,
        }
    })

    writeToStorage(SECTIONS_STORAGE_KEY, updatedSections)

    return updatedSections.find((section) => section.id === sectionId)
}

export function updateSectionsOrder(pageId: string, orderedSections: PageSection[]) {
    const normalizedOrderedSections = orderedSections.map((section, index) => ({
        ...section,
        order: index + 1,
    }))

    const sections = getSections()

    const updatedSections = sections.map((section) => {
        if (section.pageId !== pageId) {
            return section
        }

        const orderedSection = normalizedOrderedSections.find(
            (currentSection) => currentSection.id === section.id,
        )

        return orderedSection ?? section
    })

    writeToStorage(SECTIONS_STORAGE_KEY, updatedSections)

    return normalizedOrderedSections
}

export function deleteSection(sectionId: string) {
    const sections = getSections()
    const sectionToDelete = sections.find((section) => section.id === sectionId)

    if (!sectionToDelete) {
        return []
    }

    const remainingSections = sections.filter((section) => section.id !== sectionId)

    const normalizedSections = remainingSections.map((section) => {
        if (section.pageId !== sectionToDelete.pageId) {
            return section
        }

        const pageSections = remainingSections
            .filter((currentSection) => currentSection.pageId === section.pageId)
            .sort(
                (firstSection, secondSection) =>
                    firstSection.order - secondSection.order,
            )

        const nextOrder =
            pageSections.findIndex(
                (currentSection) => currentSection.id === section.id,
            ) + 1

        return {
            ...section,
            order: nextOrder,
        }
    })

    writeToStorage(SECTIONS_STORAGE_KEY, normalizedSections)

    return normalizedSections
}

export function getStatusLabel(status: PageStatus) {
    return status === "active" ? "Activo" : "Inactivo"
}