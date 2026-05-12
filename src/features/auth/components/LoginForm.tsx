import { useState, type SyntheticEvent } from "react"
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react"
import { useNavigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import alquimiaBrewBarImage from "../../../assets/images/alquimia-brew-bar.png"
import { BrandLogo } from "../../../components/common/BrandLogo"
import { useAuth } from "../context/AuthContext"

export function LoginForm() {
    const navigate = useNavigate()
    const { login } = useAuth()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault()
        setError("")
        setIsSubmitting(true)

        try {
            await login({ email, password })
            navigate(APP_ROUTES.dashboard, { replace: true })
        } catch (loginError) {
            setError(loginError instanceof Error ? loginError.message : "Unable to sign in.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-alquimia-gold/25 bg-white shadow-[0_24px_80px_rgba(40,40,39,0.10)] lg:min-h-175 lg:grid-cols-[1fr_1.08fr]">
            <section className="relative hidden overflow-hidden bg-alquimia-black px-8 py-9 text-white lg:flex">
                <div className="pointer-events-none absolute -right-12 -top-10 h-55 w-55 rounded-full border border-alquimia-gold/15" />
                <div className="pointer-events-none absolute -right-27.5 top-17.5 h-90 w-105 rounded-full border border-alquimia-gold/15" />
                <div className="pointer-events-none absolute left-17.5 top-4.5 h-90 w-105 rounded-full border border-dashed border-alquimia-gold/10" />
                <div className="pointer-events-none absolute left-25 top-62.5 h-65 w-105 rounded-full border border-dashed border-alquimia-gold/10" />

                <div className="relative z-10 flex h-full w-full flex-col">
                    <BrandLogo variant="full" tone="gold" className="w-63.75 max-w-full" />

                    <div className="flex flex-1 items-center">
                        <div className="w-full overflow-hidden rounded-[22px] border border-alquimia-gold/25 bg-white/5 p-2 shadow-2xl shadow-black/30">
                            <img
                                src={alquimiaBrewBarImage}
                                alt="Alquimia Specialty Coffee Shop brew bar"
                                className="h-105 w-full rounded-2xl object-cover"
                                draggable={false}
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="flex items-center px-6 py-8 sm:px-10 md:px-14 md:py-12 lg:px-16 lg:py-14">
                <div className="mx-auto w-full max-w-107.5">
                    <div className="mb-10 lg:hidden">
                        <BrandLogo variant="full" tone="black" className="w-52.5 max-w-full" />
                    </div>

                    <div className="hidden lg:block">
                        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-alquimia-gold">
                            Welcome back
                        </p>
                    </div>

                    <h2 className="mt-8 text-[56px] font-semibold leading-none tracking-[-0.065em] text-alquimia-black">
                        Sign in
                    </h2>

                    <p className="mt-4 max-w-95 text-[15px] leading-7 text-alquimia-muted">
                        Access the administration panel to manage the content of Alquimia
                        Specialty Coffee Shop.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-10 space-y-6">
                        <label className="block">
                            <span className="text-sm font-semibold text-alquimia-black">Email</span>

                            <div className="mt-3 flex h-14 items-center gap-3 border border-alquimia-border bg-alquimia-soft px-4 transition focus-within:border-alquimia-gold">
                                <Mail size={18} className="text-alquimia-muted" />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="admin@alquimia.com"
                                    className="w-full border-0 bg-transparent text-sm text-alquimia-black outline-none placeholder:text-alquimia-muted"
                                />
                            </div>
                        </label>

                        <label className="block">
                            <span className="text-sm font-semibold text-alquimia-black">
                                Password
                            </span>

                            <div className="mt-3 flex h-14 items-center gap-3 border border-alquimia-border bg-alquimia-soft px-4 transition focus-within:border-alquimia-gold">
                                <Lock size={18} className="text-alquimia-muted" />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="Enter your password"
                                    className="w-full border-0 bg-transparent text-sm text-alquimia-black outline-none placeholder:text-alquimia-muted"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((currentValue) => !currentValue)}
                                    className="flex h-8 w-8 items-center justify-center text-alquimia-muted transition hover:text-alquimia-black"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </label>

                        {error && (
                            <div className="border border-alquimia-danger/20 bg-alquimia-danger/5 px-4 py-3 text-sm font-medium text-alquimia-danger">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex h-14 w-full items-center justify-center gap-2 bg-alquimia-black px-5 text-sm font-semibold text-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? "Logging in..." : "Login"}
                            <ArrowRight size={18} />
                        </button>
                    </form>
                </div>
            </section>
        </div>
    )
}