import {
    ArrowLeft,
    Check,
    Eye,
    EyeOff,
    KeyRound,
    Save,
    ShieldCheck,
    UserRound,
} from "lucide-react"
import { useState } from "react"
import type {
    CmsRoleOption,
    UserFormValues,
} from "../types/user.types"

interface UserFormViewProps {
    mode: "create" | "edit"
    values: UserFormValues
    roles: CmsRoleOption[]
    confirmPassword: string
    newPassword: string
    confirmNewPassword: string
    isSubmitting: boolean
    errorMessage: string
    onChange: (values: UserFormValues) => void
    onConfirmPasswordChange: (value: string) => void
    onNewPasswordChange: (value: string) => void
    onConfirmNewPasswordChange: (value: string) => void
    onBack: () => void
    onSubmit: () => void
}

function FieldLabel({ children }: { children: string }) {
    return (
        <span className="mb-2 block text-[13px] font-semibold text-alquimia-black">
            {children}
        </span>
    )
}

export function UserFormView({
    mode,
    values,
    roles,
    confirmPassword,
    newPassword,
    confirmNewPassword,
    isSubmitting,
    errorMessage,
    onChange,
    onConfirmPasswordChange,
    onNewPasswordChange,
    onConfirmNewPasswordChange,
    onBack,
    onSubmit,
}: UserFormViewProps) {
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false)

    function toggleRole(roleId: string) {
        const exists = values.roleIds.includes(roleId)
        onChange({
            ...values,
            roleIds: exists
                ? values.roleIds.filter((id) => id !== roleId)
                : [...values.roleIds, roleId],
        })
    }

    return (
        <section className="space-y-7 font-alquimia-sans">
            <header className="flex flex-col gap-4 border-b border-alquimia-border pb-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        disabled={isSubmitting}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream disabled:cursor-not-allowed disabled:opacity-60"
                        aria-label="Volver a usuarios"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <h1 className="truncate text-[28px] font-medium leading-tight tracking-[-0.04em] text-alquimia-black">
                            {mode === "create"
                                ? "Nuevo usuario"
                                : `${values.firstName} ${values.lastName}`.trim() ||
                                  "Editar usuario"}
                        </h1>

                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            {mode === "create"
                                ? "Completa la información y asigna los roles de acceso."
                                : "Edita la información, los roles y la contraseña del usuario."}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onSubmit}
                    disabled={isSubmitting}
                    className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60 md:self-auto"
                >
                    <Save size={14} />
                    {isSubmitting ? "Guardando..." : "Guardar"}
                </button>
            </header>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/20 bg-alquimia-danger/5 px-5 py-4 text-[13px] font-medium text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.75fr)]">
                <div className="space-y-6">
                    <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                        <div className="flex items-center gap-3 border-b border-alquimia-border px-6 py-5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                                <UserRound size={19} />
                            </div>
                            <div>
                                <h2 className="text-[16px] font-semibold text-alquimia-black">
                                    Información del usuario
                                </h2>
                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    Datos personales y credenciales de acceso.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 p-6 md:grid-cols-2">
                            <label className="block">
                                <FieldLabel>Nombre *</FieldLabel>
                                <input
                                    type="text"
                                    value={values.firstName}
                                    onChange={(event) =>
                                        onChange({
                                            ...values,
                                            firstName: event.target.value,
                                        })
                                    }
                                    placeholder="Ej. Ana"
                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <FieldLabel>Apellido</FieldLabel>
                                <input
                                    type="text"
                                    value={values.lastName}
                                    onChange={(event) =>
                                        onChange({
                                            ...values,
                                            lastName: event.target.value,
                                        })
                                    }
                                    placeholder="Ej. Pérez"
                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <FieldLabel>Correo electrónico *</FieldLabel>
                                <input
                                    type="email"
                                    value={values.email}
                                    onChange={(event) =>
                                        onChange({
                                            ...values,
                                            email: event.target.value,
                                        })
                                    }
                                    placeholder="usuario@alquimia.com"
                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block">
                                <FieldLabel>Teléfono</FieldLabel>
                                <input
                                    type="tel"
                                    value={values.phone}
                                    onChange={(event) =>
                                        onChange({
                                            ...values,
                                            phone: event.target.value,
                                        })
                                    }
                                    placeholder="Ej. +591 70000000"
                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                />
                            </label>

                            <label className="block md:col-span-2">
                                <FieldLabel>Nombre de usuario *</FieldLabel>
                                <input
                                    type="text"
                                    value={values.username}
                                    onChange={(event) =>
                                        onChange({
                                            ...values,
                                            username: event.target.value,
                                        })
                                    }
                                    placeholder="Ej. ana.perez"
                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                />
                            </label>

                            <label className="flex items-center justify-between gap-4 rounded-xl border border-alquimia-border bg-alquimia-soft px-4 py-3 md:col-span-2">
                                <div>
                                    <p className="text-[13px] font-semibold text-alquimia-black">
                                        Usuario activo
                                    </p>
                                    <p className="mt-1 text-[12px] text-alquimia-muted">
                                        Permite que el usuario pueda ingresar al CMS.
                                    </p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={values.isActive}
                                    onChange={(event) =>
                                        onChange({
                                            ...values,
                                            isActive: event.target.checked,
                                        })
                                    }
                                    className="h-5 w-5 accent-alquimia-black"
                                />
                            </label>
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                        <div className="flex items-center gap-3 border-b border-alquimia-border px-6 py-5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                                <KeyRound size={19} />
                            </div>
                            <div>
                                <h2 className="text-[16px] font-semibold text-alquimia-black">
                                    {mode === "create"
                                        ? "Contraseña de acceso"
                                        : "Cambiar contraseña"}
                                </h2>
                                <p className="mt-1 text-[12px] text-alquimia-muted">
                                    {mode === "create"
                                        ? "Define la contraseña inicial del usuario."
                                        : "Déjala vacía para mantener la contraseña actual."}
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 p-6 md:grid-cols-2">
                            {mode === "create" ? (
                                <>
                                    <label className="block">
                                        <FieldLabel>Contraseña *</FieldLabel>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                value={values.password}
                                                onChange={(event) =>
                                                    onChange({
                                                        ...values,
                                                        password: event.target.value,
                                                    })
                                                }
                                                placeholder="Mínimo 8 caracteres"
                                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((current) => !current)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-alquimia-muted transition hover:text-alquimia-black"
                                            >
                                                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                            </button>
                                        </div>
                                    </label>

                                    <label className="block">
                                        <FieldLabel>Confirmar contraseña *</FieldLabel>
                                        <div className="relative">
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={(event) =>
                                                    onConfirmPasswordChange(event.target.value)
                                                }
                                                placeholder="Repite la contraseña"
                                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword((current) => !current)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-alquimia-muted transition hover:text-alquimia-black"
                                            >
                                                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                            </button>
                                        </div>
                                    </label>
                                </>
                            ) : (
                                <>
                                    <label className="block">
                                        <FieldLabel>Nueva contraseña</FieldLabel>
                                        <div className="relative">
                                            <input
                                                type={showNewPassword ? "text" : "password"}
                                                value={newPassword}
                                                onChange={(event) =>
                                                    onNewPasswordChange(event.target.value)
                                                }
                                                placeholder="Mínimo 8 caracteres"
                                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPassword((current) => !current)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-alquimia-muted transition hover:text-alquimia-black"
                                            >
                                                {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                            </button>
                                        </div>
                                    </label>

                                    <label className="block">
                                        <FieldLabel>Confirmar nueva contraseña</FieldLabel>
                                        <div className="relative">
                                            <input
                                                type={showConfirmNewPassword ? "text" : "password"}
                                                value={confirmNewPassword}
                                                onChange={(event) =>
                                                    onConfirmNewPasswordChange(event.target.value)
                                                }
                                                placeholder="Repite la nueva contraseña"
                                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 pr-11 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-black"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmNewPassword((current) => !current)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-alquimia-muted transition hover:text-alquimia-black"
                                            >
                                                {showConfirmNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                            </button>
                                        </div>
                                    </label>
                                </>
                            )}
                        </div>
                    </section>
                </div>

                <section className="h-fit overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm xl:sticky xl:top-6">
                    <div className="flex items-center gap-3 border-b border-alquimia-border px-6 py-5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-alquimia-soft text-alquimia-black">
                            <ShieldCheck size={19} />
                        </div>
                        <div>
                            <h2 className="text-[16px] font-semibold text-alquimia-black">
                                Roles del usuario
                            </h2>
                            <p className="mt-1 text-[12px] text-alquimia-muted">
                                Selecciona al menos un rol.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3 p-5">
                        {roles.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-alquimia-border px-4 py-8 text-center text-[13px] text-alquimia-muted">
                                No hay roles disponibles.
                            </div>
                        ) : (
                            roles.map((role) => {
                                const selected = values.roleIds.includes(role.id)
                                return (
                                    <button
                                        key={role.id}
                                        type="button"
                                        onClick={() => toggleRole(role.id)}
                                        className={`flex w-full items-start gap-3 rounded-xl border px-4 py-4 text-left transition ${
                                            selected
                                                ? "border-alquimia-black bg-alquimia-cream"
                                                : "border-alquimia-border bg-alquimia-white hover:bg-alquimia-soft"
                                        }`}
                                    >
                                        <span
                                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                                selected
                                                    ? "border-alquimia-black bg-alquimia-black text-alquimia-white"
                                                    : "border-alquimia-border bg-alquimia-white"
                                            }`}
                                        >
                                            {selected ? <Check size={13} /> : null}
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-[13px] font-semibold text-alquimia-black">
                                                {role.name || role.code}
                                            </span>
                                            <span className="mt-1 block text-[12px] leading-5 text-alquimia-muted">
                                                {role.description || "Sin descripción"}
                                            </span>
                                        </span>
                                    </button>
                                )
                            })
                        )}
                    </div>
                </section>
            </div>
        </section>
    )
}