import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { PageForm } from "../components/PageForm"
import { PageSectionsListView } from "../components/PageSectionsListView"
import {
    createPage,
    getPageStatuses,
    getStatusIdByPageStatus,
} from "../services/pagesService"
import type { PageFormValues, PageStatusOption } from "../types/page.types"

export function CreatePagePage() {
    const navigate = useNavigate()

    const [values, setValues] = useState<PageFormValues>({
        path: "",
        name: "",
        title: "",
        description: "",
        status: "active",
    })

    const [statusOptions, setStatusOptions] = useState<PageStatusOption[]>([])
    const [sectionsSearch, setSectionsSearch] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadStatuses()
    }, [])

    async function loadStatuses() {
        try {
            setErrorMessage("")

            const statuses = await getPageStatuses()

            setStatusOptions(statuses)

            if (statuses.length > 0) {
                setValues((currentValues) => ({
                    ...currentValues,
                    status: statuses[0].value,
                }))
            }
        } catch {
            setErrorMessage("No se pudieron cargar los estados de página.")
        }
    }

    async function handleSubmit() {
        const statusId = getStatusIdByPageStatus(statusOptions, values.status)

        if (!statusId) {
            setErrorMessage("No existe un estado válido para crear la página.")
            return
        }

        if (!values.name.trim() || !values.path.trim() || !values.title.trim()) {
            setErrorMessage("Completa Name, Path y Title antes de guardar.")
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage("")

            const newPage = await createPage({
                path: values.path.trim(),
                name: values.name.trim(),
                statusId,
                title: values.title.trim(),
                description: values.description.trim(),
                typeLevel: "ONE_LEVEL",
                images: [],
                actions: [],
            })

            navigate(APP_ROUTES.pagesEdit.replace(":id", newPage.id))
        } catch {
            setErrorMessage("No se pudo crear la página.")
        } finally {
            setIsSubmitting(false)
        }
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

                    <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-alquimia-black">
                        Primero crea la página base. Después podrás asignarle secciones
                        existentes o crear nuevas secciones desde el módulo Sections.
                    </p>
                </div>
            </section>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <PageForm
                values={values}
                submitLabel="Guardar página"
                statusOptions={statusOptions}
                isSubmitting={isSubmitting}
                onChange={setValues}
                onSubmit={handleSubmit}
                onCancel={() => navigate(APP_ROUTES.pages)}
            />

            <PageSectionsListView
                sections={[]}
                search={sectionsSearch}
                onSearchChange={setSectionsSearch}
                showSearch={false}
                emptyTitle="La página todavía no tiene secciones"
                emptyDescription="Guarda la página para poder asignar secciones."
            />
        </div>
    )
}