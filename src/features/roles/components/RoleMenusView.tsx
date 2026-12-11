import {
    ArrowLeft,
    Check,
    Globe,
    Layers,
    Save,
    Settings2,
    ShieldCheck,
    SlidersHorizontal,
    Smartphone,
} from "lucide-react"
import { CMS_MENU_SECTION_ORDER } from "../../../config/accessMenuVisibility"
import type { CmsMenu, CmsRole } from "../types/role.types"

interface RoleMenusViewProps {
    role: CmsRole
    menus: CmsMenu[]
    selectedMenuIds: string[]
    isLoading: boolean
    isSaving: boolean
    errorMessage: string
    onBack: () => void
    onToggleMenu: (menuId: string) => void
    onToggleSection: (section: string) => void
    onSave: () => void
}

function getSectionLabel(section: string) {
    const normalized = section.trim().toLowerCase()

    if (normalized === "website" || normalized === "página web") {
        return "Página web"
    }

    if (normalized === "app") {
        return "App"
    }

    if (
        normalized === "settings" ||
        normalized === "configuración" ||
        normalized === "configuracion" ||
        normalized === "configuraciones"
    ) {
        return "Settings"
    }

    if (normalized === "general") {
        return "General"
    }

    return section || "Otros"
}

function getSectionIcon(sectionLabel: string) {
    if (sectionLabel === "Página web") {
        return Globe
    }

    if (sectionLabel === "App") {
        return Smartphone
    }

    if (sectionLabel === "Settings") {
        return Settings2
    }

    if (sectionLabel === "General") {
        return SlidersHorizontal
    }

    return Layers
}

export function RoleMenusView({
    role,
    menus,
    selectedMenuIds,
    isLoading,
    isSaving,
    errorMessage,
    onBack,
    onToggleMenu,
    onToggleSection,
    onSave,
}: RoleMenusViewProps) {
    const groupedMenus = menus.reduce<Record<string, CmsMenu[]>>(
        (groups, menu) => {
            const section = getSectionLabel(menu.section || "Otros")
            groups[section] = [...(groups[section] ?? []), menu]
            return groups
        },
        {},
    )

    const orderedSections = CMS_MENU_SECTION_ORDER.filter(
        (section) => (groupedMenus[section]?.length ?? 0) > 0,
    )

    const extraSections = Object.keys(groupedMenus)
        .filter(
            (section) =>
                !CMS_MENU_SECTION_ORDER.includes(
                    section as (typeof CMS_MENU_SECTION_ORDER)[number],
                ),
        )
        .sort((firstSection, secondSection) =>
            firstSection.localeCompare(secondSection, "es"),
        )

    const sections = [...orderedSections, ...extraSections]

    const totalMenus = menus.length
    const totalSelected = menus.filter((menu) =>
        selectedMenuIds.includes(menu.id),
    ).length
    const progressPercent =
        totalMenus > 0 ? Math.round((totalSelected / totalMenus) * 100) : 0

    return (
        <section className="relative space-y-6 font-alquimia-sans">
            <div className="flex flex-col gap-5 rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-5 shadow-sm md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream"
                        aria-label="Volver a roles"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-alquimia-gold/15 text-alquimia-black">
                        <ShieldCheck size={20} />
                    </div>

                    <div className="min-w-0">
                        <h1 className="truncate text-[22px] font-semibold leading-tight tracking-[-0.03em] text-alquimia-black">
                            {role.name || "Rol sin nombre"}
                        </h1>
                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Selecciona los módulos que estarán visibles para este rol.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4 md:shrink-0">
                    {!isLoading && totalMenus > 0 ? (
                        <div className="hidden min-w-[180px] flex-col gap-1.5 sm:flex">
                            <div className="flex items-center justify-between text-[12px] font-semibold text-alquimia-black">
                                <span>{totalSelected} de {totalMenus} módulos</span>
                                <span className="text-alquimia-muted">{progressPercent}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-alquimia-cream">
                                <div
                                    className="h-full rounded-full bg-alquimia-gold transition-all"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                        </div>
                    ) : null}

                    <button
                        type="button"
                        onClick={onSave}
                        disabled={isSaving || isLoading}
                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white shadow-md transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Save size={15} />
                        {isSaving ? "Guardando..." : "Guardar accesos"}
                    </button>
                </div>
            </div>

            {errorMessage ? (
                <div className="rounded-xl border border-alquimia-danger/20 bg-alquimia-danger/5 px-4 py-3 text-[13px] font-medium text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            {isLoading ? (
                <div className="flex min-h-64 items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-10 text-[13px] font-medium text-alquimia-muted shadow-sm">
                    Cargando módulos disponibles...
                </div>
            ) : menus.length === 0 ? (
                <div className="flex min-h-64 items-center justify-center rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-10 text-center text-[13px] font-medium text-alquimia-muted shadow-sm">
                    No hay menús activos registrados en el backend.
                </div>
            ) : (
                <div className="space-y-5">
                    {sections.map((section) => {
                        const sectionMenus = groupedMenus[section] ?? []
                        const selectedCount = sectionMenus.filter((menu) =>
                            selectedMenuIds.includes(menu.id),
                        ).length
                        const allSelected =
                            sectionMenus.length > 0 &&
                            selectedCount === sectionMenus.length
                        const SectionIcon = getSectionIcon(getSectionLabel(section))

                        return (
                            <section
                                key={section}
                                className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm transition-shadow hover:shadow-md"
                            >
                                <header className="flex flex-col gap-3 border-b border-alquimia-border bg-alquimia-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={
                                                allSelected
                                                    ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-black text-alquimia-white"
                                                    : "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-alquimia-white text-alquimia-black shadow-sm"
                                            }
                                        >
                                            <SectionIcon size={17} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h2 className="text-[15px] font-semibold text-alquimia-black">
                                                    {getSectionLabel(section)}
                                                </h2>
                                                {allSelected ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-alquimia-success/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-alquimia-success">
                                                        <Check size={10} strokeWidth={3} />
                                                        Completo
                                                    </span>
                                                ) : null}
                                            </div>
                                            <p className="mt-0.5 text-[12px] text-alquimia-muted">
                                                {selectedCount} de {sectionMenus.length} seleccionados
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => onToggleSection(section)}
                                        className={
                                            allSelected
                                                ? "self-start rounded-lg border border-alquimia-border bg-alquimia-white px-3 py-1.5 text-[12px] font-semibold text-alquimia-black transition hover:bg-alquimia-cream sm:self-auto"
                                                : "self-start rounded-lg bg-alquimia-black px-3 py-1.5 text-[12px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 sm:self-auto"
                                        }
                                    >
                                        {allSelected
                                            ? "Quitar todos"
                                            : "Seleccionar todos"}
                                    </button>
                                </header>

                                <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {sectionMenus.map((menu) => {
                                        const isSelected =
                                            selectedMenuIds.includes(menu.id)
                                        const menuDescription =
                                            menu.subtitle?.trim() ||
                                            menu.path?.trim() ||
                                            ""

                                        return (
                                            <label
                                                key={menu.id}
                                                className={`relative flex cursor-pointer flex-col gap-1 rounded-xl border px-4 py-3.5 pr-9 transition ${
                                                    isSelected
                                                        ? "border-alquimia-gold/60 bg-alquimia-gold/[0.06] shadow-sm"
                                                        : "border-alquimia-border bg-alquimia-white hover:border-alquimia-black/20 hover:shadow-sm"
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() =>
                                                        onToggleMenu(menu.id)
                                                    }
                                                    className="sr-only"
                                                />

                                                <span
                                                    className={
                                                        isSelected
                                                            ? "text-[13px] font-semibold text-alquimia-black"
                                                            : "text-[13px] font-medium text-alquimia-black/80"
                                                    }
                                                >
                                                    {menu.title ||
                                                        "Módulo sin título"}
                                                </span>

                                                {menuDescription ? (
                                                    <span className="truncate text-[12px] text-alquimia-muted">
                                                        {menuDescription}
                                                    </span>
                                                ) : null}

                                                <span
                                                    className={
                                                        isSelected
                                                            ? "absolute right-3 top-3.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-alquimia-gold text-alquimia-black"
                                                            : "absolute right-3 top-3.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-alquimia-border bg-alquimia-white"
                                                    }
                                                >
                                                    {isSelected ? (
                                                        <Check size={12} strokeWidth={3} />
                                                    ) : null}
                                                </span>
                                            </label>
                                        )
                                    })}
                                </div>
                            </section>
                        )
                    })}
                </div>
            )}
        </section>
    )
}
