import { customersMock } from "../data/customersMock"
import type {
    AppCustomer,
    CustomerFormValues,
    CustomerStatus,
} from "../types/customer.types"

export async function getCustomers() {
    return customersMock
}

export async function createCustomer(values: CustomerFormValues) {
    const customer: AppCustomer = {
        id: crypto.randomUUID(),
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        segment: values.segment,
        status: values.status,
        ordersCount: 0,
        totalSpent: 0,
        lastOrder: "Sin pedidos",
        registeredAt: "Hoy",
    }

    return customer
}

export async function updateCustomer(customerId: string, values: CustomerFormValues) {
    const customer: AppCustomer = {
        id: customerId,
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        segment: values.segment,
        status: values.status,
        ordersCount: 0,
        totalSpent: 0,
        lastOrder: "Actualizado hoy",
        registeredAt: "Hoy",
    }

    return customer
}

export async function deleteCustomer(customerId: string) {
    return customerId
}

export async function updateCustomerStatus(
    customer: AppCustomer,
    status: CustomerStatus,
) {
    return {
        ...customer,
        status,
    }
}