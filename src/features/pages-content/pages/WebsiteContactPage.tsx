import { useEffect, useState } from "react"
import { ContactForm } from "../components/contact/ContactForm"
import { ContactPageHeader } from "../components/contact/ContactPageHeader"
import {
    createEmptyContactPayload,
    getMockContact,
    updateMockContact,
} from "../services/contactMockService"
import type { ContactPayload } from "../types/contact.types"

export function WebsiteContactPage() {
    const [contact, setContact] = useState<ContactPayload>(() => createEmptyContactPayload())
    const [query, setQuery] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const [formError, setFormError] = useState("")

    async function loadContact() {
        const response = await getMockContact()
        setContact(response)
    }

    useEffect(() => {
        void loadContact()
    }, [])

    function handleEmailChange(value: string) {
        setFormError("")

        setContact((currentContact) => ({
            ...currentContact,
            email: value,
        }))
    }

    function handleLinkedFieldChange(
        field: keyof Omit<ContactPayload, "email">,
        key: "value" | "link",
        value: string,
    ) {
        setFormError("")

        setContact((currentContact) => ({
            ...currentContact,
            [field]: {
                ...currentContact[field],
                [key]: value,
            },
        }))
    }

    function handleNewContact() {
        setContact(createEmptyContactPayload())
        setFormError("")
    }

    async function handleSave() {
        if (!contact.email.trim()) {
            setFormError("El correo es obligatorio.")
            return
        }

        if (!contact.whatsapp.value.trim()) {
            setFormError("El WhatsApp es obligatorio.")
            return
        }

        if (!contact.address.value.trim()) {
            setFormError("La dirección es obligatoria.")
            return
        }

        setIsSaving(true)
        setFormError("")

        try {
            const response = await updateMockContact(contact)
            setContact(response)
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className="space-y-6">
            <ContactPageHeader
                totalCount={6}
                query={query}
                onQueryChange={setQuery}
                onNewContact={handleNewContact}
            />

            <ContactForm
                contact={contact}
                query={query}
                isSaving={isSaving}
                error={formError}
                onEmailChange={handleEmailChange}
                onLinkedFieldChange={handleLinkedFieldChange}
                onSave={() => void handleSave()}
            />
        </section>
    )
}