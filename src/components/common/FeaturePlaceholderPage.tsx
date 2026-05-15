interface FeaturePlaceholderPageProps {
    title: string
    description: string
}

export function FeaturePlaceholderPage({ title, description }: FeaturePlaceholderPageProps) {
    return (
        <section className="space-y-6">
            <div>
                <p className="text-sm font-medium text-[#8d8578]">Alquimia CMS</p>

                <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[#282827]">
                    {title}
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#8d8578]">
                    {description}
                </p>
            </div>

            <div className="border border-[#e7e0d2] bg-white p-8 shadow-[0_18px_45px_rgba(40,40,39,0.04)]">
                <p className="text-sm font-medium text-[#282827]">
                    Esta sección está lista para conectar contenido, formularios y servicios del CMS.
                </p>
            </div>
        </section>
    )
}