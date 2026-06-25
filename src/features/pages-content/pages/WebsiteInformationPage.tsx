import {
    Award,
    Camera,
    Coffee,
    Images,
    Newspaper,
    UserRound,
} from "lucide-react"
import { Link } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"

const informationCards = [
    {
        title: "Baristas",
        description: "Gestiona perfiles, reconocimientos e imágenes de baristas.",
        to: APP_ROUTES.websiteBaristas,
        icon: UserRound,
    },
    {
        title: "Experiencias",
        description: "Administra experiencias sensoriales, catas y actividades.",
        to: APP_ROUTES.websiteExperiences,
        icon: Coffee,
    },
    {
        title: "Hitos",
        description: "Gestiona logros, premios, personas destacadas y años.",
        to: APP_ROUTES.websiteMilestones,
        icon: Award,
    },
    {
        title: "Prensa",
        description: "Administra notas, menciones, enlaces e idioma del contenido.",
        to: APP_ROUTES.websitePress,
        icon: Newspaper,
    },
    {
        title: "Contacto",
        description: "Edita correo, redes sociales, dirección y enlaces públicos.",
        to: APP_ROUTES.websiteContact,
        icon: Camera,
    },
    {
        title: "Galería",
        description: "Gestiona imágenes, nombres y textos alternativos.",
        to: APP_ROUTES.websiteGallery,
        icon: Images,
    },
]

export function WebsiteInformationPage() {
    return (
        <section className="space-y-6 font-alquimia-sans">
            <header className="space-y-2">
                <div className="flex items-end gap-2">
                    <h1 className="text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                        Información general
                    </h1>

                    <span className="pb-0.5 text-xl font-semibold leading-none text-alquimia-muted/65">
                        {informationCards.length} Secciones
                    </span>
                </div>

                <p className="max-w-2xl text-sm leading-6 text-alquimia-muted">
                    Selecciona una sección para administrar el contenido principal de la página web.
                </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {informationCards.map((card) => {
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