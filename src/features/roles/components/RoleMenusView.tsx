import { ArrowLeft, Check, Save } from "lucide-react"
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

    if (normalized === "general") {
        return "General"
    }

    return section || "Otros"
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

    return (
        <section className="relative space-y-5 font-alquimia-sans">
            <div className="flex flex-col gap-4 border-b border-alquimia-border pb-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-alquimia-black transition hover:bg-alquimia-cream"
                        aria-label="Volver a roles"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0">
                        <h1 className="truncate text-[28px] font-medium leading-tight tracking-[-0.04em] text-alquimia-black">
                            {role.name || "Rol sin nombre"}
                        </h1>
                        <p className="mt-1 text-[12px] text-alquimia-muted">
                            Selecciona los módulos que estarán visibles para este rol.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onSave}
                    disabled={isSaving || isLoading}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Save size={14} />
                    {isSaving ? "Guardando..." : "Guardar accesos"}
                </button>
            </div>

            {errorMessage ? (
                <div className="rounded-md border border-alquimia-danger/20 bg-alquimia-danger/5 px-3 py-2 text-[13px] font-medium text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            {isLoading ? (
                <div className="flex min-h-64 items-center justify-center border border-alquimia-border bg-alquimia-white px-5 py-10 text-[13px] font-medium text-alquimia-muted">
                    Cargando módulos disponibles...
                </div>
            ) : menus.length === 0 ? (
                <div className="flex min-h-64 items-center justify-center border border-alquimia-border bg-alquimia-white px-5 py-10 text-center text-[13px] font-medium text-alquimia-muted">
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

                        return (
                            <section
                                key={section}
                                className="overflow-hidden border border-alquimia-border bg-alquimia-white"
                            >
                                <header className="flex flex-col gap-3 border-b border-alquimia-border bg-alquimia-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h2 className="text-[15px] font-semibold text-alquimia-black">
                                            {getSectionLabel(section)}
                                        </h2>
                                        <p className="mt-1 text-[12px] text-alquimia-muted">
                                            {selectedCount} de {sectionMenus.length} seleccionados
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => onToggleSection(section)}
                                        className="self-start text-[13px] font-medium text-alquimia-black transition hover:text-alquimia-gold sm:self-auto"
                                    >
                                        {allSelected
                                            ? "Quitar todos"
                                            : "Seleccionar todos"}
                                    </button>
                                </header>

                                <div className="grid sm:grid-cols-2 xl:grid-cols-3">
                                    {sectionMenus.map((menu, index) => {
                                        const isSelected =
                                            selectedMenuIds.includes(menu.id)
                                        const hasRightBorder = index % 3 !== 2

                                        return (
                                            <label
                                                key={menu.id}
                                                className={`flex min-h-24 cursor-pointer items-start gap-3 border-b border-alquimia-border px-5 py-4 transition hover:bg-alquimia-cream/40 xl:border-r ${
                                                    hasRightBorder
                                                        ? "xl:border-r-alquimia-border"
                                                        : "xl:border-r-transparent"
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
                                                            ? "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-alquimia-black bg-alquimia-black text-alquimia-white"
                                                            : "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-alquimia-border bg-alquimia-white"
                                                    }
                                                >
                                                    {isSelected ? (
                                                        <Check size={14} />
                                                    ) : null}
                                                </span>

                                                <span className="min-w-0">
                                                    <span className="block text-[13px] font-semibold text-alquimia-black">
                                                        {menu.title ||
                                                            "Módulo sin título"}
                                                    </span>
                                                    <span className="mt-1 block text-[12px] leading-5 text-alquimia-muted">
                                                        {getSectionLabel(section)}
                                                    </span>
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