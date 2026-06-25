import { useState, type SyntheticEvent } from "react"
import { ChevronLeft, Eye, EyeOff, Lock, Mail } from "lucide-react"
import { useNavigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import alquimiaLoginVideo from "../../../assets/videos/Clip 3.mp4"
import { BrandLogo } from "../../../components/common/BrandLogo"
import { useAuth } from "../context/AuthContext"

export function LoginForm() {
    const navigate = useNavigate()
    const { login } = useAuth()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [rememberMe, setRememberMe] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault()
        setError("")
        setIsSubmitting(true)

        try {
            await login({
                email,
                password,
                rememberMe,
            })

            navigate(APP_ROUTES.dashboard, { replace: true })
        } catch (loginError) {
            setError(loginError instanceof Error ? loginError.message : "No se pudo iniciar sesión.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <main className="fixed inset-0 z-50 flex h-screen w-screen items-center justify-center overflow-hidden bg-alquimia-black font-alquimia-sans">
            <video
                className="absolute inset-0 h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-hidden="true"
            >
                <source src={alquimiaLoginVideo} type="video/mp4" />
            </video>

            <div className="absolute inset-0 bg-alquimia-black/55" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--color-alquimia-white)/8,var(--color-alquimia-black)/42_55%,var(--color-alquimia-black)/74_100%)]" />

            <section className="relative z-10 flex h-full w-full flex-col items-center justify-between px-5 py-8">
                <div className="flex w-full justify-center">
                    <BrandLogo
                        variant="full"
                        tone="black"
                        className="w-44 max-w-full brightness-0 invert sm:w-48"
                    />
                </div>

                <div className="w-full max-w-135 bg-alquimia-white px-6 py-7 shadow-2xl sm:px-8 sm:py-8">
                    <h1 className="text-center text-[30px] font-bold leading-tight tracking-[-0.04em] text-alquimia-black sm:text-[32px]">
                        Web administrator
                    </h1>

                    <form onSubmit={handleSubmit} className="mt-7">
                        <label className="block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Correo electrónico
                            </span>

                            <div className="mt-2 flex h-10 items-center gap-2 rounded-md border border-alquimia-border bg-alquimia-white px-3 transition focus-within:border-alquimia-gold">
                                <Mail size={16} className="shrink-0 text-alquimia-muted" />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="nombre@mail.com"
                                    autoComplete="email"
                                    required
                                    className="h-full w-full border-0 bg-transparent text-sm text-alquimia-black outline-none placeholder:text-alquimia-muted/55"
                                />
                            </div>
                        </label>

                        <label className="mt-4 block">
                            <span className="text-[13px] font-medium text-alquimia-black">
                                Contraseña
                            </span>

                            <div className="mt-2 flex h-10 items-center gap-2 rounded-md border border-alquimia-border bg-alquimia-white px-3 transition focus-within:border-alquimia-gold">
                                <Lock size={16} className="shrink-0 text-alquimia-muted" />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="********"
                                    autoComplete="current-password"
                                    required
                                    className="h-full w-full border-0 bg-transparent text-sm text-alquimia-black outline-none placeholder:text-alquimia-muted/55"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((currentValue) => !currentValue)}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-alquimia-muted transition hover:bg-alquimia-soft hover:text-alquimia-black"
                                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </label>

                        <div className="mt-4 flex items-center justify-between gap-4">
                            <label className="flex cursor-pointer items-center gap-2 whitespace-nowrap text-[13px] text-alquimia-black">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(event) => setRememberMe(event.target.checked)}
                                    className="h-3.5 w-3.5 rounded border-alquimia-border accent-alquimia-black"
                                />
                                Recuérdame
                            </label>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSubmitting ? "Ingresando..." : "Ingresar"}
                            </button>
                        </div>

                        {error && (
                            <div className="mt-4 rounded-md border border-alquimia-danger/20 bg-alquimia-danger/5 px-3 py-2 text-[13px] font-medium text-alquimia-danger">
                                {error}
                            </div>
                        )}

                        <div className="mt-5 border-t border-alquimia-border pt-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <button
                                    type="button"
                                    className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-alquimia-border bg-alquimia-soft px-4 text-[13px] font-medium text-alquimia-black transition hover:bg-alquimia-white"
                                >
                                    ¿Olvidaste tu contraseña?
                                </button>

                                <a
                                    href="https://web-dev.alquimiacoffeelab.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap text-[13px] font-medium text-alquimia-black transition hover:text-alquimia-gold"
                                >
                                    <ChevronLeft size={15} />
                                    Ir a alquimiabolivia.com
                                </a>
                            </div>
                        </div>
                    </form>
                </div>

                <p className="text-center text-[11px] font-medium text-alquimia-white/80">
                    © 2026 Alquimia Specialty Coffee. Todos los derechos reservados.
                </p>
            </section>
        </main>
    )
}