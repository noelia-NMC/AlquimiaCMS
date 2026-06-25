import { Plus } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router"
import { APP_ROUTES } from "../../../app/router/routes"
import { CardsListView } from "../components/CardsListView"
import { CardsPagination } from "../components/CardsPagination"
import { deleteCard, getCards } from "../services/cardsService"
import type { BuilderCard, CardFilter } from "../types/card.types"
import { getErrorMessage } from "../utils/cardApiHelpers"

function getCardSearchableText(card: BuilderCard) {
    const textValues = [
        card.title,
        card.subtitle,
        card.summary,
        card.content,
        card.alignment,
        card.color,
        card.background,
    ]

    Object.values(card.texts ?? {}).forEach((text) => {
        if (!text) {
            return
        }

        textValues.push(
            text.title ?? "",
            text.subtitle ?? "",
            text.summary ?? "",
            text.content ?? "",
        )
    })

    return textValues.join(" ").toLowerCase()
}

export function CardsPage() {
    const [cards, setCards] = useState<BuilderCard[]>([])
    const [filter, setFilter] = useState<CardFilter>("visible")
    const [search, setSearch] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadCards()
    }, [])

    async function loadCards() {
        try {
            setIsLoading(true)
            setErrorMessage("")

            const cardsResponse = await getCards()

            setCards(cardsResponse)
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudieron cargar las cards."))
        } finally {
            setIsLoading(false)
        }
    }

    const filteredCards = useMemo(() => {
        return cards.filter((card) => {
            const matchesFilter =
                filter === "all" ||
                (filter === "visible" && card.isVisible) ||
                (filter === "hidden" && !card.isVisible)

            const searchValue = search.trim().toLowerCase()
            const matchesSearch =
                !searchValue || getCardSearchableText(card).includes(searchValue)

            return matchesFilter && matchesSearch
        })
    }, [cards, filter, search])

    const totalResults = filteredCards.length
    const totalPages = Math.max(1, Math.ceil(totalResults / pageSize))
    const safeCurrentPage = Math.min(currentPage, totalPages)
    const startIndex = (safeCurrentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedCards = filteredCards.slice(startIndex, endIndex)
    const firstResult = totalResults === 0 ? 0 : startIndex + 1
    const lastResult = Math.min(endIndex, totalResults)

    function handleFilterChange(nextFilter: CardFilter) {
        setFilter(nextFilter)
        setCurrentPage(1)
    }

    function handleSearchChange(value: string) {
        setSearch(value)
        setCurrentPage(1)
    }

    function handlePageSizeChange(value: number) {
        setPageSize(value)
        setCurrentPage(1)
    }

    async function handleDeleteCard(cardId: string) {
        try {
            await deleteCard(cardId)

            setCards((currentCards) =>
                currentCards.filter((card) => card.id !== cardId),
            )
            setCurrentPage(1)
        } catch (error) {
            setErrorMessage(getErrorMessage(error, "No se pudo eliminar la card."))
        }
    }

    function goToPreviousPage() {
        setCurrentPage((page) => Math.max(1, page - 1))
    }

    function goToNextPage() {
        setCurrentPage((page) => Math.min(totalPages, page + 1))
    }

    return (
        <div className="space-y-8">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-alquimia-black">
                        <span>Cards</span>
                        <span>/</span>
                        <span>Listado</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-alquimia-black">
                        Cards
                    </h1>

                    <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-alquimia-black">
                        Crea y administra cards globales. Luego podrás asignarlas a
                        una o varias secciones desde el módulo Sections.
                    </p>
                </div>

                <Link
                    to={APP_ROUTES.cardsCreate}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-bold text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Crear card
                </Link>
            </section>

            <section className="flex justify-center">
                <div className="inline-flex rounded-2xl border border-alquimia-border bg-alquimia-white p-1 shadow-sm">
                    <button
                        type="button"
                        onClick={() => handleFilterChange("visible")}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            filter === "visible"
                                ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                : "text-alquimia-black hover:bg-alquimia-cream/25"
                        }`}
                    >
                        Visibles
                    </button>

                    <button
                        type="button"
                        onClick={() => handleFilterChange("hidden")}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            filter === "hidden"
                                ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                : "text-alquimia-black hover:bg-alquimia-cream/25"
                        }`}
                    >
                        Ocultas
                    </button>

                    <button
                        type="button"
                        onClick={() => handleFilterChange("all")}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            filter === "all"
                                ? "bg-alquimia-black text-alquimia-white shadow-sm"
                                : "text-alquimia-black hover:bg-alquimia-cream/25"
                        }`}
                    >
                        Todas
                    </button>
                </div>
            </section>

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm font-bold text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                <CardsListView
                    cards={paginatedCards}
                    search={search}
                    isLoading={isLoading}
                    onSearchChange={handleSearchChange}
                    onDelete={handleDeleteCard}
                />

                <CardsPagination
                    firstResult={firstResult}
                    lastResult={lastResult}
                    totalResults={totalResults}
                    currentPage={safeCurrentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    onPageSizeChange={handlePageSizeChange}
                    onPreviousPage={goToPreviousPage}
                    onNextPage={goToNextPage}
                />
            </section>
        </div>
    )
}