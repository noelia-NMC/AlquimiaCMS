import { Boxes, Tags } from "lucide-react"
import { Link } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"

const productCards = [
    {
        title: "Productos",
        description: "Administra productos, precios, imágenes, presentaciones, promociones y recomendados.",
        to: APP_ROUTES.websiteProductsList,
        icon: Boxes,
    },
    {
        title: "Categorías",
        description: "Crea y organiza las categorías que se usarán dentro del catálogo ecommerce.",
        to: APP_ROUTES.websiteProductCategories,
        icon: Tags,
    },
]

export function WebsiteProductsPage() {
    return (
        <section className="space-y-6 font-alquimia-sans">
            <header className="space-y-2">
                <div className="flex items-end gap-2">
                    <h1 className="text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Productos
                    </h1>

                    <span className="pb-0.5 text-xl font-semibold leading-none text-alquimia-muted/65">
                        {productCards.length} Secciones
                    </span>
                </div>

                <p className="max-w-2xl text-sm leading-6 text-alquimia-muted">
                    Selecciona una sección para administrar productos y categorías del catálogo.
                </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {productCards.map((card) => {
                    const Icon = card.icon

                    return (
                        <Link
                            key={card.to}
                            to={card.to}
                            className="group border border-alquimia-border bg-alquimia-white p-5 transition hover:-translate-y-0.5 hover:border-alquimia-gold hover:shadow-xl"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-alquimia-cream text-alquimia-black transition group-hover:bg-alquimia-black group-hover:text-alquimia-white">
                                    <Icon size={20} strokeWidth={1.8} />
                                </div>

                                <span className="text-[12px] font-medium uppercase tracking-[0.18em] text-alquimia-muted">
                                    Abrir
                                </span>
                            </div>

                            <h2 className="mt-5 text-xl font-semibold tracking-[-0.035em] text-alquimia-black">
                                {card.title}
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-alquimia-muted">
                                {card.description}
                            </p>
                        </Link>
                    )
                })}
            </div>
        </section>
    )
}