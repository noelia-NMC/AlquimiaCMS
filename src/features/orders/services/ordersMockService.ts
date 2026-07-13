import type {
    LoyaltyCustomer,
    OrderRecord,
    OrderStatus,
    PointTransaction,
    ScannerStats,
} from "../types/order.types"

const ORDERS_STORAGE_KEY = "alquimia_orders_mock_v2"
const CUSTOMERS_STORAGE_KEY = "alquimia_customers_mock_v2"
const SCANNER_STATS_STORAGE_KEY =
    "alquimia_scanner_stats_mock_v2"

const initialOrders: OrderRecord[] = [
    {
        id: "#ALQ-20851",
        customerName: "María Rodríguez",
        customerCode: "ALQ-004829",
        status: "new",
        timeAgo: "hace 1 min",
        pickupTime: "Ahora mismo",
        createdAt: "10 de julio de 2026, 10:24",
        total: 86,
        paymentMethod: "qr",
        items: [
            {
                id: "item-1",
                name: "Espresso Geisha",
                quantity: 1,
            },
            {
                id: "item-2",
                name: "Croissant",
                quantity: 2,
            },
            {
                id: "item-3",
                name: "V60 Caranavi",
                quantity: 1,
            },
        ],
        note: "Sin azúcar en el espresso y agregar queso extra en los croissants.",
    },
    {
        id: "#ALQ-20852",
        customerName: "Carlos Mendoza",
        customerCode: "ALQ-005143",
        status: "new",
        timeAgo: "hace 2 min",
        pickupTime: "15:00",
        createdAt: "10 de julio de 2026, 10:23",
        total: 48,
        paymentMethod: "stripe",
        items: [
            {
                id: "item-4",
                name: "Cold Brew Washed",
                quantity: 2,
            },
        ],
    },
    {
        id: "#ALQ-20849",
        customerName: "Lucía Vargas",
        customerCode: "ALQ-005221",
        status: "accepted",
        timeAgo: "hace 4 min",
        pickupTime: "Ahora mismo",
        createdAt: "10 de julio de 2026, 10:21",
        total: 58,
        paymentMethod: "stripe",
        items: [
            {
                id: "item-5",
                name: "Americano",
                quantity: 1,
            },
            {
                id: "item-6",
                name: "Tarta de limón",
                quantity: 2,
            },
        ],
        note: "Empacar la tarta por separado.",
    },
    {
        id: "#ALQ-20847",
        customerName: "Andrés Rojas",
        customerCode: "ALQ-005384",
        status: "preparing",
        timeAgo: "hace 8 min",
        pickupTime: "Ahora mismo",
        createdAt: "10 de julio de 2026, 10:17",
        total: 86,
        paymentMethod: "qr",
        items: [
            {
                id: "item-7",
                name: "Espresso Geisha",
                quantity: 1,
            },
            {
                id: "item-8",
                name: "V60 Caranavi",
                quantity: 1,
            },
            {
                id: "item-9",
                name: "Croissant",
                quantity: 2,
            },
        ],
    },
    {
        id: "#ALQ-20846",
        customerName: "Fernanda Salazar",
        customerCode: "ALQ-005416",
        status: "preparing",
        timeAgo: "hace 12 min",
        pickupTime: "14:30",
        createdAt: "10 de julio de 2026, 10:13",
        total: 32,
        paymentMethod: "stripe",
        items: [
            {
                id: "item-10",
                name: "Chemex Gesha",
                quantity: 1,
            },
        ],
        note: "Preparar sin azúcar.",
    },
    {
        id: "#ALQ-20848",
        customerName: "José Arce",
        customerCode: "ALQ-005587",
        status: "ready",
        timeAgo: "hace 8 min",
        pickupTime: "Ahora mismo",
        createdAt: "10 de julio de 2026, 10:17",
        total: 54,
        paymentMethod: "qr",
        items: [
            {
                id: "item-11",
                name: "Americano",
                quantity: 1,
            },
            {
                id: "item-12",
                name: "Croissant",
                quantity: 2,
            },
        ],
        note: "Notificar al cliente cuando esté listo.",
    },
    {
        id: "#ALQ-20840",
        customerName: "Paola Méndez",
        customerCode: "ALQ-005624",
        status: "delivered",
        timeAgo: "hace 45 min",
        pickupTime: "09:55",
        createdAt: "10 de julio de 2026, 09:40",
        total: 44,
        paymentMethod: "qr",
        items: [
            {
                id: "item-13",
                name: "Latte",
                quantity: 2,
            },
        ],
    },
    {
        id: "#ALQ-20838",
        customerName: "Ricardo Molina",
        customerCode: "ALQ-005701",
        status: "denied",
        timeAgo: "hace 55 min",
        pickupTime: "09:45",
        createdAt: "10 de julio de 2026, 09:30",
        total: 25,
        paymentMethod: "stripe",
        items: [
            {
                id: "item-14",
                name: "Café filtrado",
                quantity: 1,
            },
        ],
        denialReason: "Producto agotado temporalmente.",
    },
]

const initialCustomers: LoyaltyCustomer[] = [
    {
        id: "customer-1",
        name: "María Rodríguez",
        code: "ALQ-004829",
        tier: "Silver",
        points: 1240,
    },
    {
        id: "customer-2",
        name: "Carlos Mendoza",
        code: "ALQ-005143",
        tier: "Bronze",
        points: 460,
    },
    {
        id: "customer-3",
        name: "Lucía Vargas",
        code: "ALQ-005221",
        tier: "Gold",
        points: 2780,
    },
]

const initialScannerStats: ScannerStats = {
    scannedToday: 8,
    pointsGivenToday: 690,
    lastScan: "hace 1 min · +50 pts",
}

function wait() {
    return new Promise<void>((resolve) => {
        window.setTimeout(resolve, 250)
    })
}

function readStorage<T>(key: string, initialValue: T): T {
    const storedValue = window.localStorage.getItem(key)

    if (!storedValue) {
        return structuredClone(initialValue)
    }

    try {
        return JSON.parse(storedValue) as T
    } catch {
        window.localStorage.removeItem(key)
        return structuredClone(initialValue)
    }
}

function saveStorage<T>(key: string, value: T) {
    window.localStorage.setItem(key, JSON.stringify(value))
}

export async function getMockOrders() {
    await wait()

    return readStorage<OrderRecord[]>(
        ORDERS_STORAGE_KEY,
        initialOrders,
    )
}

export async function updateMockOrderStatus(
    orderId: string,
    status: OrderStatus,
) {
    await wait()

    const orders = readStorage<OrderRecord[]>(
        ORDERS_STORAGE_KEY,
        initialOrders,
    )

    const updatedOrders = orders.map((order) => {
        if (order.id !== orderId) {
            return order
        }

        return {
            ...order,
            status,
        }
    })

    saveStorage(ORDERS_STORAGE_KEY, updatedOrders)

    return updatedOrders
}

export async function denyMockOrder(
    orderId: string,
    reason: string,
) {
    await wait()

    const orders = readStorage<OrderRecord[]>(
        ORDERS_STORAGE_KEY,
        initialOrders,
    )

    const updatedOrders = orders.map((order) => {
        if (order.id !== orderId) {
            return order
        }

        return {
            ...order,
            status: "denied" as const,
            denialReason: reason.trim(),
        }
    })

    saveStorage(ORDERS_STORAGE_KEY, updatedOrders)

    return updatedOrders
}

export async function getMockCustomerByCode(code: string) {
    await wait()

    const customers = readStorage<LoyaltyCustomer[]>(
        CUSTOMERS_STORAGE_KEY,
        initialCustomers,
    )

    const cleanCode = code.trim().toUpperCase()

    return (
        customers.find(
            (customer) =>
                customer.code.toUpperCase() === cleanCode,
        ) ?? null
    )
}

export async function addMockCustomerPoints(
    customerId: string,
    points: number,
): Promise<PointTransaction | null> {
    await wait()

    const customers = readStorage<LoyaltyCustomer[]>(
        CUSTOMERS_STORAGE_KEY,
        initialCustomers,
    )

    const customer = customers.find(
        (currentCustomer) =>
            currentCustomer.id === customerId,
    )

    if (!customer) {
        return null
    }

    const previousPoints = customer.points
    const addedPoints = Math.trunc(points)

    customer.points += addedPoints

    saveStorage(CUSTOMERS_STORAGE_KEY, customers)

    const stats = readStorage<ScannerStats>(
        SCANNER_STATS_STORAGE_KEY,
        initialScannerStats,
    )

    const updatedStats: ScannerStats = {
        scannedToday: stats.scannedToday + 1,
        pointsGivenToday:
            stats.pointsGivenToday + addedPoints,
        lastScan: `ahora · +${addedPoints} pts`,
    }

    saveStorage(
        SCANNER_STATS_STORAGE_KEY,
        updatedStats,
    )

    return {
        customer: structuredClone(customer),
        previousPoints,
        addedPoints,
        newPoints: customer.points,
    }
}

export async function getMockScannerStats() {
    await wait()

    return readStorage<ScannerStats>(
        SCANNER_STATS_STORAGE_KEY,
        initialScannerStats,
    )
}

export async function resetMockOrders() {
    window.localStorage.removeItem(ORDERS_STORAGE_KEY)
    window.localStorage.removeItem(CUSTOMERS_STORAGE_KEY)
    window.localStorage.removeItem(
        SCANNER_STATS_STORAGE_KEY,
    )

    return {
        orders: structuredClone(initialOrders),
        customers: structuredClone(initialCustomers),
        scannerStats: structuredClone(initialScannerStats),
    }
}