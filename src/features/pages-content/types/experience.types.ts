export type ExperienceStatus = "published" | "draft"

export interface ExperienceImage {
    name: string
    dimensions: string
    size: string
}

export interface ExperienceRecord {
    id: string
    name: string
    slug: string
    description: string
    publishedAt: string
    status: ExperienceStatus
    image: ExperienceImage | null
}

export interface ExperiencePayload {
    name: string
    slug: string
    description: string
    status: ExperienceStatus
    image: ExperienceImage | null
}