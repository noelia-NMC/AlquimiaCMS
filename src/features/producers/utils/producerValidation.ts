import type { ProducerLanguage, ProducerPayload } from "../types/producer.types"

interface ProducerValidationResult {
    message: string
    language?: ProducerLanguage
}

export function validateProducerPayload(payload: ProducerPayload): ProducerValidationResult | null {
    if (!payload.name.es.trim() && !payload.name.en.trim()) {
        return {
            message: "El nombre del productor es obligatorio.",
            language: "es",
        }
    }

    return null
}