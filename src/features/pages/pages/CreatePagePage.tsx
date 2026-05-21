import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { PageForm } from "../components/PageForm"
import { PageSectionsListView } from "../components/PageSectionsListView"
import { createPage } from "../services/pagesMockService"
import type { PageFormValues } from "../types/page.types"

export function CreatePagePage() {
    const navigate = useNavigate()

    const [values, setValues] = useState<PageFormValues>({
        name: "",
        description: "",
        status: "active",
    })

    const [sectionsSearch, setSectionsSearch] = useState("")

    const sections = useMemo(() => {
        return []
    }, [])

    function handleSubmit() {
        const newPage = createPage({
            name: values.name.trim() || "Nueva página",
            description: values.description.trim() || "Sin descripción",
            unit: "PÁGINA PRINCIPAL",
            order: 0,
            status: values.status,
        })

        navigate(APP_ROUTES.pagesEdit.replace(":id", newPage.id))
    }

    return (
        <div className="space-y-8">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                        <button
                            type="button"
                            onClick={() => navigate(APP_ROUTES.pages)}
                            className="font-bold text-alquimia-black transition hover:text-alquimia-gold"
                        >
                            Páginas
                        </button>
                        <span>/</span>
                        <span>Crear</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        Crear Página
                    </h1>
                </div>
            </section>

            <PageForm
                values={values}
                submitLabel="Guardar página"
                onChange={setValues}
                onSubmit={handleSubmit}
                onCancel={() => navigate(APP_ROUTES.pages)}
            />

            <PageSectionsListView
                sections={sections}
                search={sectionsSearch}
                onSearchChange={setSectionsSearch}
                showSearch={false}
                emptyTitle="La página todavía no tiene secciones"
                emptyDescription="Guarda la página para comenzar a organizar sus secciones."
            />
        </div>
    )
}