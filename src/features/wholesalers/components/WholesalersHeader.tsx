import {
    Building2,
    Package,
    ShoppingBag,
} from "lucide-react"

import type {
    MainTab,
    WholesalersController,
} from "../hooks/useWholesalersManagement"

export function WholesalersHeader({
    c,
}: {
    c: WholesalersController
}) {
    const button = (
        value: MainTab,
        label: string,
        icon: React.ReactNode,
    ) => (
        <button
            type="button"
            onClick={() => {
                c.setTab(value)

                if (value !== "customers") {
                    c.setCustomerScreen("list")
                }
            }}
            className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                c.tab === value
                    ? "bg-zinc-950 text-white"
                    : "bg-white text-zinc-600 hover:bg-zinc-100"
            }`}
        >
            {icon}
            {label}
        </button>
    )

    return (
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <div className="mb-2 text-sm font-medium text-alquimia-black">
                    Mayoristas / Listado
                </div>

                <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
                    Mayoristas
                </h1>

                <p className="mt-2 text-sm text-zinc-500">
                    Gestiona clientes, productos habilitados y pedidos
                    mayoristas.
                </p>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-zinc-100 p-1.5">
                {button(
                    "customers",
                    "Clientes",
                    <Building2 className="h-4 w-4" />,
                )}

                {button(
                    "products",
                    "Productos",
                    <Package className="h-4 w-4" />,
                )}

                {button(
                    "orders",
                    "Pedidos",
                    <ShoppingBag className="h-4 w-4" />,
                )}
            </div>
        </header>
    )
}