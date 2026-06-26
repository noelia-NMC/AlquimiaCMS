import type { LoyaltyCustomer, OrderRecord, OrderStatus } from "../types/order.types"

let orders: OrderRecord[] = [
    {
        id: "#ALQ-20851",
        status: "new",
        timeAgo: "hace 1 min",
        pickupTime: "Ahora mismo",
        items: [
            { name: "Espresso Geisha", quantity: 1 },
            { name: "Croissant", quantity: 2 },
            { name: "V60 Caranavi", quantity: 1 },
        ],
        note: "Sin azúcar en el espresso y sin café en el V60 además poner extra queso en el Croissant.",
    },
    {
        id: "#ALQ-20852",
        status: "new",
        timeAgo: "hace 2 min",
        pickupTime: "3:00 pm",
        items: [{ name: "Cold Brew Washed", quantity: 2 }],
    },
    {
        id: "#ALQ-20849",
        status: "accepted",
        timeAgo: "hace 4 min",
        pickupTime: "Ahora mismo",
        items: [
            { name: "Americano", quantity: 1 },
            { name: "Tarta de limón", quantity: 2 },
        ],
        note: "Sin azúcar en el espresso y sin café en el V60 además poner extra queso en el Croissant.",
    },
    {
        id: "#ALQ-20847",
        status: "preparing",
        timeAgo: "hace 8 min",
        pickupTime: "Ahora mismo",
        items: [
            { name: "Espresso Geisha", quantity: 1 },
            { name: "V60 Caranavi", quantity: 1 },
            { name: "Croissant", quantity: 2 },
        ],
    },
    {
        id: "#ALQ-20846",
        status: "preparing",
        timeAgo: "hace 12 min",
        pickupTime: "2:30 pm",
        items: [{ name: "Chemex Gesha", quantity: 1 }],
        note: "Sin azúcar en el espresso y sin café en el V60 además poner extra queso en el Croissant por favor.",
    },
    {
        id: "#ALQ-20848",
        status: "ready",
        timeAgo: "hace 8 min",
        pickupTime: "Ahora mismo",
        items: [
            { name: "Americano", quantity: 1 },
            { name: "Croissant", quantity: 2 },
        ],
        note: "Sin azúcar en el espresso y sin café en el V60 además poner extra queso en el Croissant.",
    },
]

const customers: LoyaltyCustomer[] = [
    {
        id: "customer-1",
        name: "María Rodríguez",
        code: "ALQ-004829",
        tier: "Silver",
        points: 1240,
    },
]

function wait() {
    return new Promise((resolve) => {
        window.setTimeout(resolve, 250)
    })
}

export async function getMockOrders() {
    await wait()
    await wait()
    return orders
}

export async function updateMockOrderStatus(orderId: string, status: OrderStatus) {

    orders = orders.map((order) => {
        if (order.id !== orderId) {
            return order
        }

        return {
            ...order,
            status,
        }
    })

    return orders
}

export async function getMockCustomerByCode(code: string) {
    await wait()

    return customers.find((customer) => {
        return customer.code.toLowerCase() === code.trim().toLowerCase()
    }) ?? null
}

export async function addMockCustomerPoints(customerId: string, points: number) {
    await wait()

    const customer = customers.find((currentCustomer) => {
        return currentCustomer.id === customerId
    })

    if (!customer) {
        return null
    }

    customer.points += points

    return {
        customer,
        addedPoints: points,
        previousPoints: customer.points - points,
        newPoints: customer.points,
    }
}