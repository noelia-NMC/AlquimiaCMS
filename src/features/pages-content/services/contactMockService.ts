import type { ContactPayload } from "../types/contact.types"

const MOCK_DELAY = 250

let mockContact: ContactPayload = {
    email: "hola@alquimiacoffee.com",
    whatsapp: {
        value: "(+591) 62101031",
        link: "wa.me/66666666/",
    },
    address: {
        value: "Av. San Martín, C/F. Santa Cruz de la Sierra",
        link: "maps.com",
    },
    instagram: {
        value: "alquimiaspecialtycoffee",
        link: "alquimiaspecialtycoffee.com",
    },
    tiktok: {
        value: "alquimiaspecialtycoffee",
        link: "alquimiaspecialtycoffee.com",
    },
    facebook: {
        value: "Alquimia Specialty Coffee Shop",
        link: "facebook.com",
    },
}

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

export function createEmptyContactPayload(): ContactPayload {
    return {
        email: "",
        whatsapp: {
            value: "",
            link: "",
        },
        address: {
            value: "",
            link: "",
        },
        instagram: {
            value: "",
            link: "",
        },
        tiktok: {
            value: "",
            link: "",
        },
        facebook: {
            value: "",
            link: "",
        },
    }
}

export async function getMockContact() {
    return resolveMock(mockContact)
}

export async function updateMockContact(payload: ContactPayload) {
    mockContact = payload

    return resolveMock(mockContact)
}