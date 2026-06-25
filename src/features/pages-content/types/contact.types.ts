export interface ContactLinkField {
    value: string
    link: string
}

export interface ContactPayload {
    email: string
    whatsapp: ContactLinkField
    address: ContactLinkField
    instagram: ContactLinkField
    tiktok: ContactLinkField
    facebook: ContactLinkField
}