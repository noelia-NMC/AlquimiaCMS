import axios from "axios"
import {
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Users,
} from "lucide-react"
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react"
import { CustomerDetailModal } from "../components/CustomerDetailModal"
import { CustomerFilters } from "../components/CustomerFilters"
import { CustomerStats } from "../components/CustomerStats"
import { CustomersTableView } from "../components/CustomersTableView"
import {
    getCustomerById,
    getCustomerLoyaltyTransactions,
    getCustomers,
} from "../services/customersService"
import type {
    CustomerDetail,
    CustomerLoyaltyTransaction,
    CustomerOnboardingStatus,
    CustomerSummary,
    PageResponse,
} from "../types/customer.types"

const PAGE_SIZE = 20

const emptyPage: PageResponse<CustomerSummary> = {
    items: [],
    page: 0,
    size: PAGE_SIZE,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
}

function getErrorMessage(
    error: unknown,
    fallbackMessage: string,
) {
    if (axios.isAxiosError(error)) {
        const apiMessage = (
            error.response?.data as { message?: string } | undefined
        )?.message

        if (apiMessage) {
            return apiMessage
        }

        if (!error.response) {
            return "No se pudo conectar con el servidor. Revisa tu conexión."
        }
    }

    return fallbackMessage
}

export function CustomersPage() {
    const [customersPage, setCustomersPage] =
        useState<PageResponse<CustomerSummary>>(emptyPage)
    const [search, setSearch] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")
    const [onboardingStatus, setOnboardingStatus] = useState<
        CustomerOnboardingStatus | "all"
    >("all")
    const [tierCode, setTierCode] = useState("all")
    const [page, setPage] = useState(0)
    const [refreshKey, setRefreshKey] = useState(0)
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState("")

    const [selectedCustomer, setSelectedCustomer] =
        useState<CustomerSummary | null>(null)
    const [customerDetail, setCustomerDetail] =
        useState<CustomerDetail | null>(null)
    const [transactions, setTransactions] = useState<
        CustomerLoyaltyTransaction[]
    >([])
    const [isDetailOpen, setIsDetailOpen] = useState(false)
    const [isDetailLoading, setIsDetailLoading] = useState(false)
    const [detailErrorMessage, setDetailErrorMessage] = useState("")

    const listRequestId = useRef(0)
    const detailRequestId = useRef(0)

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            setDebouncedSearch(search.trim())
        }, 350)

        return () => window.clearTimeout(timeoutId)
    }, [search])

    useEffect(() => {
        const requestId = listRequestId.current + 1
        listRequestId.current = requestId

        async function loadCustomers() {
            try {
                setIsLoading(true)
                setErrorMessage("")

                const response = await getCustomers({
                    search: debouncedSearch || undefined,
                    onboardingStatus:
                        onboardingStatus === "all"
                            ? undefined
                            : onboardingStatus,
                    tierCode:
                        tierCode === "all" ? undefined : tierCode,
                    page,
                    size: PAGE_SIZE,
                })

                if (requestId === listRequestId.current) {
                    setCustomersPage(response)
                }
            } catch (error) {
                if (requestId === listRequestId.current) {
                    setCustomersPage(emptyPage)
                    setErrorMessage(
                        getErrorMessage(
                            error,
                            "No se pudieron cargar los clientes.",
                        ),
                    )
                }
            } finally {
                if (requestId === listRequestId.current) {
                    setIsLoading(false)
                }
            }
        }

        void loadCustomers()
    }, [
        debouncedSearch,
        onboardingStatus,
        page,
        refreshKey,
        tierCode,
    ])

    const loadCustomerDetails = useCallback(
        async (customer: CustomerSummary) => {
            const requestId = detailRequestId.current + 1
            detailRequestId.current = requestId

            setSelectedCustomer(customer)
            setCustomerDetail(null)
            setTransactions([])
            setDetailErrorMessage("")
            setIsDetailLoading(true)
            setIsDetailOpen(true)

            try {
                const [detailResponse, transactionsResponse] =
                    await Promise.all([
                        getCustomerById(
                            customer.customerProfileId,
                        ),
                        getCustomerLoyaltyTransactions(
                            customer.customerProfileId,
                            0,
                            20,
                        ),
                    ])

                if (requestId !== detailRequestId.current) {
                    return
                }

                setCustomerDetail(detailResponse)
                setTransactions(transactionsResponse.items)
            } catch (error) {
                if (requestId === detailRequestId.current) {
                    setDetailErrorMessage(
                        getErrorMessage(
                            error,
                            "No se pudo cargar el detalle del cliente.",
                        ),
                    )
                }
            } finally {
                if (requestId === detailRequestId.current) {
                    setIsDetailLoading(false)
                }
            }
        },
        [],
    )

    const closeCustomerDetail = useCallback(() => {
        detailRequestId.current += 1
        setIsDetailOpen(false)
        setSelectedCustomer(null)
        setCustomerDetail(null)
        setTransactions([])
        setDetailErrorMessage("")
        setIsDetailLoading(false)
    }, [])

    function handleSearchChange(value: string) {
        setSearch(value)
        setPage(0)
    }

    function handleOnboardingStatusChange(
        value: CustomerOnboardingStatus | "all",
    ) {
        setOnboardingStatus(value)
        setPage(0)
    }

    function handleTierCodeChange(value: string) {
        setTierCode(value)
        setPage(0)
    }

    function clearFilters() {
        setSearch("")
        setDebouncedSearch("")
        setOnboardingStatus("all")
        setTierCode("all")
        setPage(0)
    }

    function refreshCustomers() {
        setRefreshKey((currentKey) => currentKey + 1)
    }

    return (
        <div className="space-y-7 overflow-hidden">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="mb-3 text-sm text-alquimia-gray">
                        App / Clientes
                    </p>

                    <h1 className="text-3xl font-semibold tracking-tight text-alquimia-black">
                        Clientes
                    </h1>

                    <p className="mt-3 max-w-2xl text-sm leading-6 text-alquimia-gray">
                        Consulta las personas registradas, sus pedidos y sus puntos.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={refreshCustomers}
                    disabled={isLoading}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw
                        className={`mr-2 h-4 w-4 ${
                            isLoading ? "animate-spin" : ""
                        }`}
                    />
                    Actualizar lista
                </button>
            </section>

            <CustomerStats
                customers={customersPage.items}
                totalCustomers={customersPage.totalElements}
            />

            <CustomerFilters
                search={search}
                onboardingStatus={onboardingStatus}
                tierCode={tierCode}
                onSearchChange={handleSearchChange}
                onOnboardingStatusChange={
                    handleOnboardingStatusChange
                }
                onTierCodeChange={handleTierCodeChange}
                onClear={clearFilters}
            />

            {errorMessage ? (
                <div className="flex flex-col gap-4 rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm text-alquimia-danger sm:flex-row sm:items-center sm:justify-between">
                    <span>{errorMessage}</span>
                    <button
                        type="button"
                        onClick={refreshCustomers}
                        className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-alquimia-black px-4 font-medium text-alquimia-white"
                    >
                        Intentar otra vez
                    </button>
                </div>
            ) : null}

            <CustomersTableView
                customers={customersPage.items}
                isLoading={isLoading}
                onView={(customer) =>
                    void loadCustomerDetails(customer)
                }
            />

            {!isLoading && !errorMessage && customersPage.totalPages > 1 ? (
                <div className="flex flex-col gap-3 rounded-2xl border border-alquimia-border bg-alquimia-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-alquimia-gray">
                        Página {customersPage.page + 1} de{" "}
                        {customersPage.totalPages} ·{" "}
                        {customersPage.totalElements.toLocaleString(
                            "es-BO",
                        )}{" "}
                        clientes
                    </p>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                setPage((currentPage) =>
                                    Math.max(0, currentPage - 1),
                                )
                            }
                            disabled={customersPage.first}
                            className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="mr-1 h-4 w-4" />
                            Anterior
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                setPage((currentPage) => currentPage + 1)
                            }
                            disabled={customersPage.last}
                            className="inline-flex h-10 items-center justify-center rounded-xl border border-alquimia-border px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Siguiente
                            <ChevronRight className="ml-1 h-4 w-4" />
                        </button>
                    </div>
                </div>
            ) : null}

            {!isLoading && !errorMessage && customersPage.totalElements === 0 ? (
                <div className="flex items-start gap-3 rounded-2xl bg-alquimia-soft px-5 py-4 text-sm text-alquimia-gray">
                    <Users className="mt-0.5 h-5 w-5 shrink-0" />
                    <p>
                        Los clientes se registran desde la aplicación o la web. Al completar su registro aparecerán aquí automáticamente.
                    </p>
                </div>
            ) : null}

            <CustomerDetailModal
                isOpen={isDetailOpen}
                customer={selectedCustomer}
                detail={customerDetail}
                transactions={transactions}
                isLoading={isDetailLoading}
                errorMessage={detailErrorMessage}
                onClose={closeCustomerDetail}
                onRetry={() => {
                    if (selectedCustomer) {
                        void loadCustomerDetails(selectedCustomer)
                    }
                }}
            />
        </div>
    )
}
