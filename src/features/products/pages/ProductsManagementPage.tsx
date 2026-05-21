import { useEffect, useMemo, useState } from "react"
import { ProductDetailView } from "../components/general/ProductDetailView"
import { ProductsListView } from "../components/general/ProductsListView"
import {
    createEmptyProductPayload,
    createMockProduct,
    createProductSlug,
    deleteMockProduct,
    getMockProducts,
    mapProductToPayload,
    updateMockProduct,
} from "../services/productsMockService"
import type {
    ProductImage,
    ProductLanguage,
    ProductPayload,
    ProductRecord,
    ProductStatus,
} from "../types/product.types"

type ProductsViewMode = "list" | "detail"

function createImageFromFile(file: File): ProductImage {
    return {
        name: file.name,
        dimensions: "Pendiente de procesar",
        size: `${Math.max(1, Math.round(file.size / 1024))} kB`,
    }
}

export function ProductsManagementPage() {
    const [products, setProducts] = useState<ProductRecord[]>([])
    const [query, setQuery] = useState("")
    const [language, setLanguage] = useState<ProductLanguage>("es")
    const [viewMode, setViewMode] = useState<ProductsViewMode>("list")
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
    const [draft, setDraft] = useState<ProductPayload>(() => createEmptyProductPayload())
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isActionsOpen, setIsActionsOpen] = useState(false)
    const [isLanguageOpen, setIsLanguageOpen] = useState(false)
    const [formError, setFormError] = useState("")

    async function loadProducts() {
        setIsLoading(true)

        try {
            const response = await getMockProducts()
            setProducts(response)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        void loadProducts()
    }, [])

    const filteredProducts = useMemo(() => {
        const cleanQuery = query.trim().toLowerCase()

        if (!cleanQuery) {
            return products
        }

        return products.filter((product) => {
            return (
                product.name.es.toLowerCase().includes(cleanQuery) ||
                product.name.en.toLowerCase().includes(cleanQuery) ||
                product.category.toLowerCase().includes(cleanQuery) ||
                product.status.toLowerCase().includes(cleanQuery)
            )
        })
    }, [products, query])

    function handleCreate() {
        setDraft(createEmptyProductPayload())
        setSelectedProductId(null)
        setIsCreating(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleSelect(product: ProductRecord) {
        setDraft(mapProductToPayload(product))
        setSelectedProductId(product.id)
        setIsCreating(false)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setViewMode("detail")
    }

    function handleBack() {
        setViewMode("list")
        setSelectedProductId(null)
        setIsCreating(false)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")
        setDraft(createEmptyProductPayload())
    }

    function handleDraftChange(
        field: keyof ProductPayload,
        value: ProductPayload[keyof ProductPayload],
    ) {
        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleLocalizedChange(field: "name" | "slug" | "description", value: string) {
        setFormError("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            [field]: {
                ...currentDraft[field],
                [language]: field === "slug" ? createProductSlug(value) : value,
            },
        }))
    }

    function handleNameChange(value: string) {
        setFormError("")

        setDraft((currentDraft) => ({
            ...currentDraft,
            name: {
                ...currentDraft.name,
                [language]: value,
            },
            slug: {
                ...currentDraft.slug,
                [language]: isCreating
                    ? createProductSlug(value)
                    : currentDraft.slug[language],
            },
        }))
    }

    function handleLanguageSelect(selectedLanguage: ProductLanguage) {
        setLanguage(selectedLanguage)
        setIsLanguageOpen(false)
    }

    function handleMainImageChange(file: File | null) {
        if (!file) {
            return
        }

        setDraft((currentDraft) => ({
            ...currentDraft,
            mainImage: createImageFromFile(file),
        }))
    }

    function handleHoverImageChange(file: File | null) {
        if (!file) {
            return
        }

        setDraft((currentDraft) => ({
            ...currentDraft,
            hoverImage: createImageFromFile(file),
        }))
    }

    async function handleSave() {
        if (!draft.name.es.trim()) {
            setFormError("El nombre en español es obligatorio.")
            setLanguage("es")
            return
        }

        if (!draft.slug.es.trim()) {
            setFormError("El slug en español es obligatorio.")
            setLanguage("es")
            return
        }

        if (!draft.category.trim()) {
            setFormError("La categoría es obligatoria.")
            return
        }

        if (!draft.price.trim()) {
            setFormError("El precio es obligatorio.")
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)
        setFormError("")

        try {
            const payload: ProductPayload = {
                ...draft,
                slug: {
                    es: draft.slug.es || createProductSlug(draft.name.es),
                    en: draft.slug.en || createProductSlug(draft.name.en),
                },
            }

            if (isCreating) {
                const createdProduct = await createMockProduct(payload)
                await loadProducts()
                setSelectedProductId(createdProduct.id)
                setDraft(mapProductToPayload(createdProduct))
                setIsCreating(false)
                setViewMode("detail")
                return
            }

            if (selectedProductId) {
                const updatedProduct = await updateMockProduct(selectedProductId, payload)
                await loadProducts()
                setDraft(mapProductToPayload(updatedProduct))
            }
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete() {
        if (!selectedProductId) {
            return
        }

        const shouldDelete = window.confirm("¿Seguro que deseas eliminar este producto?")

        if (!shouldDelete) {
            return
        }

        setIsSaving(true)
        setIsActionsOpen(false)
        setIsLanguageOpen(false)

        try {
            await deleteMockProduct(selectedProductId)
            await loadProducts()
            handleBack()
        } finally {
            setIsSaving(false)
        }
    }

    async function handleSetStatus(status: ProductStatus) {
        const nextDraft = {
            ...draft,
            status,
        }

        setDraft(nextDraft)
        setIsActionsOpen(false)

        if (isCreating || !selectedProductId) {
            return
        }

        setIsSaving(true)

        try {
            const updatedProduct = await updateMockProduct(selectedProductId, nextDraft)
            await loadProducts()
            setDraft(mapProductToPayload(updatedProduct))
        } finally {
            setIsSaving(false)
        }
    }

    if (viewMode === "detail") {
        return (
            <ProductDetailView
                draft={draft}
                language={language}
                isCreating={isCreating}
                isSaving={isSaving}
                isActionsOpen={isActionsOpen}
                isLanguageOpen={isLanguageOpen}
                error={formError}
                onBack={handleBack}
                onDraftChange={handleDraftChange}
                onLocalizedChange={handleLocalizedChange}
                onNameChange={handleNameChange}
                onSave={() => void handleSave()}
                onDelete={() => void handleDelete()}
                onSetStatus={(status) => void handleSetStatus(status)}
                onToggleActions={() => {
                    setIsActionsOpen((currentValue) => !currentValue)
                    setIsLanguageOpen(false)
                }}
                onLanguageToggle={() => {
                    setIsLanguageOpen((currentValue) => !currentValue)
                    setIsActionsOpen(false)
                }}
                onLanguageSelect={handleLanguageSelect}
                onMainImageChange={handleMainImageChange}
                onHoverImageChange={handleHoverImageChange}
            />
        )
    }

    return (
        <ProductsListView
            products={filteredProducts}
            totalCount={products.length}
            query={query}
            language={language}
            isLoading={isLoading}
            isLanguageOpen={isLanguageOpen}
            onQueryChange={setQuery}
            onLanguageToggle={() => setIsLanguageOpen((currentValue) => !currentValue)}
            onLanguageSelect={handleLanguageSelect}
            onSelect={handleSelect}
            onCreate={handleCreate}
        />
    )
}