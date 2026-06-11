import { Image, Link2, Pencil, Search, Trash2 } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import type { BuilderCard } from "../types/card.types"
import { CardStatusBadge } from "./CardStatusBadge"
import { DeleteConfirmationModal } from "./DeleteConfirmationModal"

interface CardsListViewProps {
    cards: BuilderCard[]
    search: string
    isLoading?: boolean
    onSearchChange: (value: string) => void
    onDelete: (cardId: string) => void
}

function getEditPath(cardId: string) {
    return APP_ROUTES.cardsEdit.replace(":id", cardId)
}

export function CardsListView({
    cards,
    search,
    isLoading = false,
    onSearchChange,
    onDelete,
}: CardsListViewProps) {
    const navigate = useNavigate()
    const [cardToDelete, setCardToDelete] = useState<BuilderCard | null>(null)

    function handleConfirmDelete() {
        if (!cardToDelete) {
            return
        }

        onDelete(cardToDelete.id)
        setCardToDelete(null)
    }

    return (
        <>
            <div className="flex border-b border-alquimia-border bg-alquimia-white px-5 py-4">
                <label className="relative block w-full sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

                    <input
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Buscar card"
                        className="h-10 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/25 pl-10 pr-4 text-sm font-bold text-alquimia-black outline-none transition placeholder:font-semibold placeholder:text-alquimia-muted focus:border-alquimia-gold focus:bg-alquimia-white"
                    />
                </label>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-245 border-collapse text-left">
                    <thead>
                        <tr className="border-b border-alquimia-border bg-alquimia-cream/25">
                            <th className="px-5 py-4 text-xs font-bold text-alquimia-black">
                                Card
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Estilo
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Contenido
                            </th>

                            <th className="px-4 py-4 text-xs font-bold text-alquimia-black">
                                Estado
                            </th>

                            <th className="px-5 py-4 text-right text-xs font-bold text-alquimia-black">
                                Acciones
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-10 text-center text-sm font-bold text-alquimia-black"
                                >
                                    Cargando cards...
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading && cards.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-10 text-center text-sm font-bold text-alquimia-black"
                                >
                                    No hay cards para mostrar.
                                </td>
                            </tr>
                        ) : null}

                        {!isLoading
                            ? cards.map((card) => (
                                <tr
                                    key={card.id}
                                    className="border-b border-alquimia-border/70 transition hover:bg-alquimia-cream/25"
                                >
                                    <td className="px-5 py-4">
                                        <p className="text-sm font-bold text-alquimia-black">
                                            {card.title || "Card sin título"}
                                        </p>

                                        {card.subtitle ? (
                                            <p className="mt-1 text-xs font-semibold text-alquimia-muted">
                                                {card.subtitle}
                                            </p>
                                        ) : null}

                                        <p className="mt-2 text-xs font-semibold text-alquimia-muted">
                                            Orden {card.displayOrder}
                                        </p>
                                    </td>

                                    <td className="px-4 py-4">
                                        <div className="flex flex-wrap gap-2">
                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                {card.alignment}
                                            </span>

                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                {card.color}
                                            </span>

                                            <span className="rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                {card.background}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4">
                                        <div className="flex flex-wrap gap-2">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                <Image className="h-3 w-3" />
                                                Media {card.images.length}
                                            </span>

                                            <span className="inline-flex items-center gap-1 rounded-full bg-alquimia-cream px-3 py-1 text-xs font-bold text-alquimia-black">
                                                <Link2 className="h-3 w-3" />
                                                Actions {card.actions.length}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4">
                                        <CardStatusBadge
                                            isVisible={card.isVisible}
                                        />
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-4">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigate(getEditPath(card.id))
                                                }
                                                className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-black transition hover:text-alquimia-gold"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setCardToDelete(card)
                                                }
                                                className="inline-flex items-center gap-1 text-xs font-bold text-alquimia-danger transition hover:brightness-90"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                Eliminar
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                            : null}
                    </tbody>
                </table>
            </div>

            <DeleteConfirmationModal
                isOpen={Boolean(cardToDelete)}
                title="Eliminar card"
                description={`Esta acción eliminará la card "${cardToDelete?.title || "sin título"
                    }".`}
                confirmLabel="Eliminar card"
                cancelLabel="Cancelar"
                onConfirm={handleConfirmDelete}
                onCancel={() => setCardToDelete(null)}
            />
        </>
    )
}