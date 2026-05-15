export type BaristaStatus = "published" | "draft"

export interface BaristaImage {
    name: string
    dimensions: string
    size: string
}

export interface BaristaRecord {
    id: string
    name: string
    slug: string
    recognition: string
    description: string
    publishedAt: string
    status: BaristaStatus
    image: BaristaImage | null
}

export interface BaristaPayload {
    name: string
    slug: string
    recognition: string
    description: string
    status: BaristaStatus
    image: BaristaImage | null
}