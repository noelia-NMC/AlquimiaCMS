import { FeaturePlaceholderPage } from "../../../components/common/FeaturePlaceholderPage"

export function ProductsPage() {
    return (
        <FeaturePlaceholderPage
            title="Productos"
            description="Administra el catálogo principal de productos del CMS."
        />
    )
}

export function WebsiteProductsPage() {
    return (
        <FeaturePlaceholderPage
            title="Productos web"
            description="Administra la información general de productos que se muestra en la página web de Alquimia."
        />
    )
}

export function WebsiteProductCoffeesPage() {
    return (
        <FeaturePlaceholderPage
            title="Cafés"
            description="Gestiona los cafés disponibles dentro del sitio web."
        />
    )
}

export function WebsiteProductGeneralPage() {
    return (
        <FeaturePlaceholderPage
            title="General"
            description="Gestiona la configuración general relacionada con productos."
        />
    )
}