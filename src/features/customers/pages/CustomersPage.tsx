import { Plus } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { CustomerActivityPanel } from "../components/CustomerActivityPanel"
import { CustomerFilters } from "../components/CustomerFilters"
import { CustomerModal } from "../components/CustomerModal"
import { CustomerProfilePanel } from "../components/CustomerProfilePanel"
import { CustomerStats } from "../components/CustomerStats"
import { CustomersTableView } from "../components/CustomersTableView"
import {
    createCustomer,
    deleteCustomer,
    getCustomers,
    updateCustomer,
    updateCustomerStatus,
} from "../services/customersMockService"
import type {
    AppCustomer,
    CustomerFormValues,
    CustomerSegment,
    CustomerStatus,
} from "../types/customer.types"

export function CustomersPage() {
    const [customers, setCustomers] = useState<AppCustomer[]>([])
    const [search, setSearch] = useState("")
    const [segment, setSegment] = useState<CustomerSegment | "all">("all")
    const [status, setStatus] = useState<CustomerStatus | "all">("all")
    const [selectedCustomer, setSelectedCustomer] = useState<AppCustomer | null>(null)
    const [editingCustomer, setEditingCustomer] = useState<AppCustomer | null>(null)
    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        loadCustomers()
    }, [])

    async function loadCustomers() {
        try {
            setIsLoading(true)
            setErrorMessage("")

            const customersResponse = await getCustomers()

            setCustomers(customersResponse)
            setSelectedCustomer(customersResponse[0] ?? null)
        } catch {
            setErrorMessage("No se pudieron cargar los clientes.")
        } finally {
            setIsLoading(false)
        }
    }

    const filteredCustomers = useMemo(() => {
        return customers.filter((customer) => {
            const searchValue = search.trim().toLowerCase()

            const matchesSearch =
                !searchValue ||
                customer.fullName.toLowerCase().includes(searchValue) ||
                customer.email.toLowerCase().includes(searchValue) ||
                customer.phone.toLowerCase().includes(searchValue)

            const matchesSegment =
                segment === "all" || customer.segment === segment

            const matchesStatus = status === "all" || customer.status === status

            return matchesSearch && matchesSegment && matchesStatus
        })
    }, [customers, search, segment, status])

    function openCreateCustomerModal() {
        setEditingCustomer(null)
        setIsCustomerModalOpen(true)
    }

    function openEditCustomerModal(customer: AppCustomer) {
        setEditingCustomer(customer)
        setIsCustomerModalOpen(true)
    }

    function closeCustomerModal() {
        setEditingCustomer(null)
        setIsCustomerModalOpen(false)
    }

    async function handleSubmitCustomer(values: CustomerFormValues) {
        try {
            if (editingCustomer) {
                const updatedCustomer = await updateCustomer(editingCustomer.id, values)

                setCustomers((currentCustomers) =>
                    currentCustomers.map((customer) =>
                        customer.id === updatedCustomer.id
                            ? {
                                  ...customer,
                                  ...updatedCustomer,
                                  ordersCount: customer.ordersCount,
                                  totalSpent: customer.totalSpent,
                                  lastOrder: customer.lastOrder,
                                  registeredAt: customer.registeredAt,
                              }
                            : customer,
                    ),
                )

                setSelectedCustomer((currentCustomer) =>
                    currentCustomer?.id === updatedCustomer.id
                        ? {
                              ...currentCustomer,
                              ...updatedCustomer,
                              ordersCount: currentCustomer.ordersCount,
                              totalSpent: currentCustomer.totalSpent,
                              lastOrder: currentCustomer.lastOrder,
                              registeredAt: currentCustomer.registeredAt,
                          }
                        : currentCustomer,
                )
            } else {
                const createdCustomer = await createCustomer(values)

                setCustomers((currentCustomers) => [createdCustomer, ...currentCustomers])
                setSelectedCustomer(createdCustomer)
            }

            closeCustomerModal()
        } catch {
            setErrorMessage("No se pudo guardar el cliente.")
        }
    }

    async function handleDeleteCustomer(customerId: string) {
        try {
            await deleteCustomer(customerId)

            setCustomers((currentCustomers) =>
                currentCustomers.filter((customer) => customer.id !== customerId),
            )

            if (selectedCustomer?.id === customerId) {
                setSelectedCustomer(null)
            }
        } catch {
            setErrorMessage("No se pudo eliminar el cliente.")
        }
    }

    async function handleCustomerStatusChange(
        customer: AppCustomer,
        nextStatus: CustomerStatus,
    ) {
        try {
            const updatedCustomer = await updateCustomerStatus(customer, nextStatus)

            setCustomers((currentCustomers) =>
                currentCustomers.map((currentCustomer) =>
                    currentCustomer.id === updatedCustomer.id
                        ? updatedCustomer
                        : currentCustomer,
                ),
            )

            setSelectedCustomer((currentCustomer) =>
                currentCustomer?.id === updatedCustomer.id
                    ? updatedCustomer
                    : currentCustomer,
            )
        } catch {
            setErrorMessage("No se pudo actualizar el estado del cliente.")
        }
    }

    return (
        <div className="space-y-8 overflow-hidden">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="mb-3 text-sm text-alquimia-gray">Alquimia CMS</p>

                    <h1 className="text-3xl font-semibold tracking-tight text-alquimia-black">
                        Clientes{" "}
                        <span className="text-xl text-alquimia-gray">
                            {customers.length} Clientes
                        </span>
                    </h1>

                    <p className="mt-3 max-w-2xl text-sm leading-6 text-alquimia-gray">
                        Gestiona clientes registrados en la aplicación.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateCustomerModal}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo cliente
                </button>
            </section>

            <CustomerStats customers={customers} />

            <CustomerFilters
                search={search}
                segment={segment}
                status={status}
                onSearchChange={setSearch}
                onSegmentChange={setSegment}
                onStatusChange={setStatus}
            />

            {errorMessage ? (
                <div className="rounded-2xl border border-alquimia-danger/30 bg-alquimia-danger/10 px-5 py-4 text-sm text-alquimia-danger">
                    {errorMessage}
                </div>
            ) : null}

            <section className="grid min-w-0 gap-6 2xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="min-w-0 space-y-6">
                    <CustomersTableView
                        customers={filteredCustomers}
                        selectedCustomer={selectedCustomer}
                        isLoading={isLoading}
                        onSelect={setSelectedCustomer}
                        onEdit={openEditCustomerModal}
                        onDelete={handleDeleteCustomer}
                    />

                    <CustomerActivityPanel customer={selectedCustomer} />
                </div>

                <CustomerProfilePanel
                    customer={selectedCustomer}
                    onStatusChange={handleCustomerStatusChange}
                />
            </section>

            <CustomerModal
                isOpen={isCustomerModalOpen}
                customer={editingCustomer}
                onClose={closeCustomerModal}
                onSubmit={handleSubmitCustomer}
            />
        </div>
    )
}