export type MilestoneStatus = "published" | "draft"

export interface MilestoneImage {
    name: string
    dimensions: string
    size: string
}

export interface MilestoneRecord {
    id: string
    name: string
    slug: string
    person: string
    year: string
    publishedAt: string
    status: MilestoneStatus
    image: MilestoneImage | null
}

export interface MilestonePayload {
    name: string
    slug: string
    person: string
    year: string
    status: MilestoneStatus
    image: MilestoneImage | null
}