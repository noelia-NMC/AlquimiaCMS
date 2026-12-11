import axios from "axios"
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react"

import {
    changeWholesaleCustomerStatus,
    changeWholesaleOrderStatus,
    changeWholesaleProductStatus,
    createWholesaleCustomer,
    createWholesaleProduct,
    deleteWholesaleCustomer,
    deleteWholesaleProduct,
    getWholesaleCustomer,
    getWholesaleOrderBoard,
    getWholesaleOrderDetail,
    getWholesaleOrderHistory,
    getWholesaleOrderStatusHistory,
    getWholesaleProduct,
    listPublishedProductOptions,
    listWholesaleCustomers,
    listWholesaleProducts,
    resetWholesaleCustomerPassword,
    updateWholesaleCustomer,
    updateWholesaleProduct,
} from "../services/wholesalersService"

import type {
    ProductOption,
    WholesaleCustomer,
    WholesaleCustomerForm,
    WholesaleCustomerStatus,
    WholesaleOrderBoard,
    WholesaleOrderDetail,
    WholesaleOrderHistory,
    WholesaleOrderStatus,
    WholesaleOrderSummary,
    WholesaleProduct,
    WholesaleProductForm,
} from "../types/wholesaler.types"

export type MainTab = "customers" | "products" | "orders"

export type OrderView = "board" | "history"

export type CustomerScreen = "list" | "create" | "edit"

export const emptyCustomerForm: WholesaleCustomerForm = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    businessName: "",
    businessNit: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    billingAddress: "",
    shippingAddress: "",
    city: "",
    department: "",
    status: "ACTIVE",
    isActive: true,
    notes: "",
}

export const emptyProductForm: WholesaleProductForm = {
    productId: "",
    minimumQuantity: "2",
    wholesaleUnitPrice: "",
    isActive: true,
    displayOrder: "0",
    notes: "",
}

const orderTransitions: Record<
    WholesaleOrderStatus,
    WholesaleOrderStatus[]
> = {
    RECEIVED: ["ACCEPTED", "CANCELLED"],
    ACCEPTED: ["IN_PREPARATION", "CANCELLED"],
    IN_PREPARATION: ["READY_FOR_PICKUP", "CANCELLED"],
    READY_FOR_PICKUP: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: [],
}

function withOrderTransitions(detail: WholesaleOrderDetail) {
    return {
        ...detail,
        availableTransitions: orderTransitions[detail.status] ?? [],
    }
}

function getErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data as
            | {
                  message?: string
              }
            | undefined

        return data?.message || "No se pudo completar la operación."
    }

    return "No se pudo completar la operación."
}

export function useWholesalersManagement() {
    const [tab, setTab] = useState<MainTab>("customers")
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")

    const [customerSearch, setCustomerSearch] = useState("")
    const [customerStatus, setCustomerStatus] = useState<
        WholesaleCustomerStatus | "ALL"
    >("ALL")
    const [customers, setCustomers] = useState<WholesaleCustomer[]>([])
    const [customerPage, setCustomerPage] = useState(0)
    const [customerPageSize, setCustomerPageSize] = useState(5)
    const [customerTotalPages, setCustomerTotalPages] = useState(1)
    const [customerTotal, setCustomerTotal] = useState(0)
    const [loadingCustomers, setLoadingCustomers] = useState(false)
    const [customerModal, setCustomerModal] = useState<
        "detail" | "delete" | null
    >(null)
    const [customerScreen, setCustomerScreen] =
        useState<CustomerScreen>("list")
    const [selectedCustomer, setSelectedCustomer] =
        useState<WholesaleCustomer | null>(null)
    const [customerForm, setCustomerForm] =
        useState<WholesaleCustomerForm>(emptyCustomerForm)

    const [productSearch, setProductSearch] = useState("")
    const [productActive, setProductActive] = useState<
        "ALL" | "true" | "false"
    >("ALL")
    const [products, setProducts] = useState<WholesaleProduct[]>([])
    const [productOptions, setProductOptions] = useState<ProductOption[]>([])
    const [productPage, setProductPage] = useState(0)
    const [productPageSize, setProductPageSize] = useState(5)
    const [productTotalPages, setProductTotalPages] = useState(1)
    const [productTotal, setProductTotal] = useState(0)
    const [loadingProducts, setLoadingProducts] = useState(false)
    const [productModal, setProductModal] = useState<
        "create" | "edit" | "delete" | null
    >(null)
    const [selectedProduct, setSelectedProduct] =
        useState<WholesaleProduct | null>(null)
    const [productForm, setProductForm] =
        useState<WholesaleProductForm>(emptyProductForm)

    const [orderView, setOrderView] = useState<OrderView>("board")
    const [orderSearch, setOrderSearch] = useState("")
    const [orderBoard, setOrderBoard] =
        useState<WholesaleOrderBoard | null>(null)
    const [orderHistory, setOrderHistory] = useState<
        WholesaleOrderSummary[]
    >([])
    const [historyStatus, setHistoryStatus] = useState<
        "ALL" | "COMPLETED" | "CANCELLED"
    >("ALL")
    const [historyPage, setHistoryPage] = useState(0)
    const [historyTotalPages, setHistoryTotalPages] = useState(1)
    const [historyTotalElements, setHistoryTotalElements] = useState(0)
    const [loadingOrders, setLoadingOrders] = useState(false)
    const [refreshingOrders, setRefreshingOrders] = useState(false)
    const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)
    const [orderDetail, setOrderDetail] =
        useState<WholesaleOrderDetail | null>(null)
    const [orderCustomer, setOrderCustomer] =
        useState<WholesaleCustomer | null>(null)
    const [orderTimeline, setOrderTimeline] = useState<
        WholesaleOrderHistory[]
    >([])
    const [orderModal, setOrderModal] = useState<
        "detail" | "status" | "deny" | null
    >(null)
    const [nextOrderStatus, setNextOrderStatus] = useState<
        WholesaleOrderStatus | ""
    >("")
    const [orderNotes, setOrderNotes] = useState("")
    const [orderInternalNotes, setOrderInternalNotes] = useState("")

    const notify = useCallback((text: string) => {
        setMessage(text)
        setError("")
    }, [])

    const fail = useCallback((value: unknown) => {
        setError(getErrorMessage(value))
        setMessage("")
    }, [])

    const loadCustomers = useCallback(async () => {
        setLoadingCustomers(true)

        try {
            const data = await listWholesaleCustomers({
                search: customerSearch.trim() || undefined,
                status:
                    customerStatus === "ALL"
                        ? undefined
                        : customerStatus,
                page: customerPage,
                size: customerPageSize,
                sortBy: "createdAt",
                sortDir: "desc",
            })

            setCustomers(data.items ?? [])
            setCustomerTotal(data.totalElements ?? 0)
            setCustomerTotalPages(
                Math.max(1, data.totalPages ?? 1),
            )
        } catch (value) {
            fail(value)
        } finally {
            setLoadingCustomers(false)
        }
    }, [
        customerPage,
        customerPageSize,
        customerSearch,
        customerStatus,
        fail,
    ])

    const loadProducts = useCallback(async () => {
        setLoadingProducts(true)

        try {
            const data = await listWholesaleProducts({
                search: productSearch.trim() || undefined,
                isActive:
                    productActive === "ALL"
                        ? undefined
                        : productActive === "true",
                page: productPage,
                size: productPageSize,
                sortBy: "displayOrder",
                sortDir: "asc",
            })

            setProducts(data.items ?? [])
            setProductTotal(data.totalElements ?? 0)
            setProductTotalPages(
                Math.max(1, data.totalPages ?? 1),
            )
        } catch (value) {
            fail(value)
        } finally {
            setLoadingProducts(false)
        }
    }, [
        fail,
        productActive,
        productPage,
        productPageSize,
        productSearch,
    ])

    const loadOrders = useCallback(async (silent = false) => {
        if (silent) {
            setRefreshingOrders(true)
        } else {
            setLoadingOrders(true)
        }

        try {
            const historyParams = {
                search: orderSearch.trim() || undefined,
                status:
                    historyStatus === "ALL"
                        ? undefined
                        : historyStatus,
                page: historyPage,
                size: 10,
                sortBy: "orderedAt",
                sortDir: "desc",
            }

            const [board, history, unfilteredHistory] = await Promise.all([
                getWholesaleOrderBoard({
                    search: orderSearch.trim() || undefined,
                    limitPerColumn: 20,
                }),
                getWholesaleOrderHistory(historyParams),
                historyStatus === "ALL"
                    ? Promise.resolve(null)
                    : getWholesaleOrderHistory({
                          search: orderSearch.trim() || undefined,
                          page: 0,
                          size: 1,
                          sortBy: "orderedAt",
                          sortDir: "desc",
                      }),
            ])

            setOrderBoard(board)
            setOrderHistory(history.items ?? [])
            setHistoryTotalPages(Math.max(1, history.totalPages ?? 1))
            setHistoryTotalElements(
                unfilteredHistory?.totalElements ??
                    history.totalElements ??
                    0,
            )
        } catch (value) {
            fail(value)
        } finally {
            setLoadingOrders(false)
            setRefreshingOrders(false)
        }
    }, [
        fail,
        historyPage,
        historyStatus,
        orderSearch,
        orderView,
    ])

    useEffect(() => {
        if (tab === "customers") {
            void loadCustomers()
        }

        if (tab === "products") {
            void loadProducts()
        }

        if (tab === "orders") {
            void loadOrders()
        }
    }, [
        loadCustomers,
        loadOrders,
        loadProducts,
        tab,
    ])

    useEffect(() => {
        if (tab !== "orders") {
            return
        }

        const intervalId = window.setInterval(() => {
            void loadOrders(true)
        }, 30_000)

        return () => window.clearInterval(intervalId)
    }, [loadOrders, tab])

    useEffect(() => {
        if (
            tab === "products" &&
            productOptions.length === 0
        ) {
            void listPublishedProductOptions()
                .then(setProductOptions)
                .catch(fail)
        }
    }, [
        fail,
        productOptions.length,
        tab,
    ])

    const selectedBaseProduct = useMemo(
        () =>
            productOptions.find(
                (item) => item.id === productForm.productId,
            ),
        [
            productForm.productId,
            productOptions,
        ],
    )

    function openCreateCustomer() {
        setSelectedCustomer(null)
        setCustomerForm(emptyCustomerForm)
        setCustomerModal(null)
        setCustomerScreen("create")
    }

    async function openCustomer(
        customer: WholesaleCustomer,
        mode:
            | "edit"
            | "detail"
            | "delete",
    ) {
        try {
            const detail =
                mode === "delete"
                    ? customer
                    : await getWholesaleCustomer(customer.id)

            setSelectedCustomer(detail)

            setCustomerForm({
                firstName: detail.firstName || "",
                lastName: detail.lastName || "",
                email: detail.email || "",
                phone: detail.phone || "",
                username: detail.username || "",
                password: "",
                businessName: detail.businessName || "",
                businessNit: detail.businessNit || "",
                contactName: detail.contactName || "",
                contactPhone: detail.contactPhone || "",
                contactEmail: detail.contactEmail || "",
                billingAddress: detail.billingAddress || "",
                shippingAddress: detail.shippingAddress || "",
                city: detail.city || "",
                department: detail.department || "",
                status: detail.status,
                isActive: detail.isActive,
                notes: detail.notes || "",
            })

            if (mode === "edit") {
                setCustomerModal(null)
                setCustomerScreen("edit")
            } else {
                setCustomerModal(mode)
            }
        } catch (value) {
            fail(value)
        }
    }

    async function saveCustomer() {
        if (
            !customerForm.firstName.trim() ||
            !customerForm.email.trim() ||
            !customerForm.businessName.trim()
        ) {
            setError("Completa los campos obligatorios.")
            return
        }

        if (
            (customerScreen === "create" ||
                customerForm.password.length > 0) &&
            customerForm.password.length < 8
        ) {
            setError(
                "La contraseña debe tener al menos 8 caracteres.",
            )
            return
        }

        try {
            if (customerScreen === "create") {
                await createWholesaleCustomer(customerForm)
                notify("Mayorista registrado correctamente.")
            } else if (selectedCustomer) {
                await updateWholesaleCustomer(
                    selectedCustomer.id,
                    customerForm,
                )

                if (
                    selectedCustomer.status !== customerForm.status ||
                    selectedCustomer.isActive !== customerForm.isActive
                ) {
                    await changeWholesaleCustomerStatus(
                        selectedCustomer.id,
                        customerForm.status,
                        customerForm.isActive,
                        customerForm.notes,
                    )
                }

                if (customerForm.password) {
                    await resetWholesaleCustomerPassword(
                        selectedCustomer.id,
                        customerForm.password,
                    )
                }

                notify("Mayorista actualizado correctamente.")
            }

            setCustomerModal(null)
            setCustomerScreen("list")
            await loadCustomers()
        } catch (value) {
            fail(value)
        }
    }

    async function removeCustomer() {
        if (!selectedCustomer) {
            return
        }

        try {
            await deleteWholesaleCustomer(selectedCustomer.id)

            setCustomerModal(null)
            notify("Mayorista eliminado correctamente.")
            await loadCustomers()
        } catch (value) {
            fail(value)
        }
    }

    function openCreateProduct() {
        setSelectedProduct(null)
        setProductForm(emptyProductForm)
        setProductModal("create")
    }

    async function openEditProduct(
        product: WholesaleProduct,
    ) {
        try {
            const detail = await getWholesaleProduct(product.id)

            setSelectedProduct(detail)

            setProductOptions((current) =>
                current.some(
                    (item) => item.id === detail.productId,
                )
                    ? current
                    : [
                          ...current,
                          {
                              id: detail.productId,
                              name: detail.productName,
                              sku: detail.productSku || "",
                              status: detail.productStatus,
                              regularPrice: Number(
                                  detail.regularPrice || 0,
                              ),
                          },
                      ],
            )

            setProductForm({
                productId: detail.productId,
                minimumQuantity: String(
                    detail.minimumQuantity,
                ),
                wholesaleUnitPrice: String(
                    detail.wholesaleUnitPrice,
                ),
                isActive: detail.isActive,
                displayOrder: String(detail.displayOrder),
                notes: detail.notes || "",
            })

            setProductModal("edit")
        } catch (value) {
            fail(value)
        }
    }

    async function saveProduct() {
        const minimum = Number(
            productForm.minimumQuantity,
        )
        const price = Number(
            productForm.wholesaleUnitPrice,
        )

        if (
            !productForm.productId ||
            !Number.isInteger(minimum) ||
            minimum < 2 ||
            !Number.isFinite(price) ||
            price <= 0
        ) {
            setError(
                "Completa correctamente el producto, la cantidad mínima y el precio.",
            )
            return
        }

        if (
            productModal === "create" &&
            selectedBaseProduct &&
            price >= selectedBaseProduct.regularPrice
        ) {
            setError(
                "El precio mayorista debe ser menor al precio normal.",
            )
            return
        }

        if (
            productModal === "edit" &&
            selectedProduct &&
            price >= selectedProduct.regularPrice
        ) {
            setError(
                "El precio mayorista debe ser menor al precio normal.",
            )
            return
        }

        try {
            if (productModal === "create") {
                await createWholesaleProduct(productForm)
                notify(
                    "Producto habilitado para mayoristas.",
                )
            } else if (selectedProduct) {
                await updateWholesaleProduct(
                    selectedProduct.id,
                    productForm,
                )
                notify(
                    "Configuración actualizada correctamente.",
                )
            }

            setProductModal(null)
            await loadProducts()
        } catch (value) {
            fail(value)
        }
    }

    async function toggleProduct(
        product: WholesaleProduct,
    ) {
        try {
            await changeWholesaleProductStatus(
                product.id,
                !product.isActive,
            )

            notify(
                product.isActive
                    ? "Producto desactivado."
                    : "Producto activado.",
            )

            await loadProducts()
        } catch (value) {
            fail(value)
        }
    }

    async function removeProduct() {
        if (!selectedProduct) {
            return
        }

        try {
            await deleteWholesaleProduct(
                selectedProduct.id,
            )

            setProductModal(null)
            notify(
                "Producto eliminado del catálogo mayorista.",
            )

            await loadProducts()
        } catch (value) {
            fail(value)
        }
    }

    async function openOrder(id: string) {
        try {
            const [detail, timeline] = await Promise.all([
                getWholesaleOrderDetail(id),
                getWholesaleOrderStatusHistory(id),
            ])

            const customer = detail.wholesaleCustomerId
                ? await getWholesaleCustomer(
                      detail.wholesaleCustomerId,
                  ).catch(() => null)
                : null

            setOrderDetail(withOrderTransitions(detail))
            setOrderCustomer(customer)
            setOrderTimeline(timeline)
            setOrderModal("detail")
        } catch (value) {
            fail(value)
        }
    }

    function openOrderStatus(
        order:
            | WholesaleOrderDetail
            | {
                  id: string
                  availableTransitions: WholesaleOrderStatus[]
              },
    ) {
        if ("items" in order) {
            setOrderDetail(order)
        }

        setNextOrderStatus(
            order.availableTransitions?.find(
                (status) => status !== "CANCELLED",
            ) ?? "",
        )
        setOrderNotes("")
        setOrderInternalNotes(
            "items" in order
                ? order.internalNotes || ""
                : "",
        )
        setOrderModal("status")
    }

    async function saveOrderStatus() {
        if (!orderDetail || !nextOrderStatus || updatingOrderId) {
            return
        }

        try {
            setUpdatingOrderId(orderDetail.id)
            await changeWholesaleOrderStatus(
                orderDetail.id,
                nextOrderStatus,
                "",
                orderNotes,
                orderInternalNotes,
            )

            setOrderModal(null)
            notify("Estado del pedido actualizado.")
            await loadOrders(true)
        } catch (value) {
            fail(value)
        } finally {
            setUpdatingOrderId(null)
        }
    }

    async function updateOrderFromBoard(
        id: string,
        status: WholesaleOrderStatus,
        note: string,
    ) {
        if (updatingOrderId) {
            return
        }

        try {
            setUpdatingOrderId(id)
            await changeWholesaleOrderStatus(
                id,
                status,
                "",
                note,
                "",
            )

            notify("Estado del pedido actualizado.")
            await loadOrders(true)
        } catch (value) {
            fail(value)
        } finally {
            setUpdatingOrderId(null)
        }
    }

    async function openOrderCancellation(id: string) {
        try {
            const detail = await getWholesaleOrderDetail(id)

            setOrderDetail(withOrderTransitions(detail))
            setOrderModal("deny")
        } catch (value) {
            fail(value)
        }
    }

    async function denyOrder(reason: string) {
        if (!orderDetail || updatingOrderId) {
            return
        }

        const cleanReason = reason.trim()

        if (!cleanReason) {
            throw new Error("Indica el motivo del rechazo.")
        }

        try {
            setUpdatingOrderId(orderDetail.id)
            await changeWholesaleOrderStatus(
                orderDetail.id,
                "CANCELLED",
                cleanReason,
                "",
                "",
            )

            setOrderModal(null)
            notify("El pedido fue denegado y trasladado al historial.")
            await loadOrders(true)
        } catch (value) {
            throw value
        } finally {
            setUpdatingOrderId(null)
        }
    }

    async function openCardStatus(id: string) {
        try {
            const detail =
                await getWholesaleOrderDetail(id)
            const enrichedDetail = withOrderTransitions(detail)

            setOrderDetail(enrichedDetail)
            openOrderStatus(enrichedDetail)
        } catch (value) {
            fail(value)
        }
    }

    return {
        tab,
        setTab,
        message,
        setMessage,
        error,
        setError,

        customerSearch,
        setCustomerSearch,
        customerStatus,
        setCustomerStatus,
        customers,
        customerPage,
        setCustomerPage,
        customerPageSize,
        setCustomerPageSize,
        customerTotalPages,
        customerTotal,
        loadingCustomers,
        customerModal,
        setCustomerModal,
        customerScreen,
        setCustomerScreen,
        selectedCustomer,
        setSelectedCustomer,
        customerForm,
        setCustomerForm,
        productSearch,
        setProductSearch,
        productActive,
        setProductActive,
        products,
        productOptions,
        productPage,
        setProductPage,
        productPageSize,
        setProductPageSize,
        productTotalPages,
        productTotal,
        loadingProducts,
        productModal,
        setProductModal,
        selectedProduct,
        setSelectedProduct,
        productForm,
        setProductForm,
        selectedBaseProduct,

        orderView,
        setOrderView,
        orderSearch,
        setOrderSearch,
        orderBoard,
        orderHistory,
        historyStatus,
        setHistoryStatus,
        historyPage,
        setHistoryPage,
        historyTotalPages,
        historyTotalElements,
        loadingOrders,
        refreshingOrders,
        updatingOrderId,
        orderDetail,
        orderCustomer,
        orderTimeline,
        orderModal,
        setOrderModal,
        nextOrderStatus,
        setNextOrderStatus,
        orderNotes,
        setOrderNotes,
        orderInternalNotes,
        setOrderInternalNotes,

        notify,
        fail,
        loadCustomers,
        loadProducts,
        loadOrders,
        openCreateCustomer,
        openCustomer,
        saveCustomer,
        removeCustomer,
        openCreateProduct,
        openEditProduct,
        saveProduct,
        toggleProduct,
        removeProduct,
        openOrder,
        openOrderStatus,
        saveOrderStatus,
        updateOrderFromBoard,
        openOrderCancellation,
        denyOrder,
        openCardStatus,
    }
}

export type WholesalersController = ReturnType<
    typeof useWholesalersManagement
>
