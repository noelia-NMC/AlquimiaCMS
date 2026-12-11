import { ActionNoticeModal } from "../components/WholesaleUi"
import { CustomerFormScreen } from "../components/CustomerFormScreen"
import { CustomersSection } from "../components/CustomersSection"
import { OrdersSection } from "../components/OrdersSection"
import { ProductsSection } from "../components/ProductsSection"
import { WholesaleModals } from "../components/WholesaleModals"
import { WholesalersHeader } from "../components/WholesalersHeader"
import { emptyCustomerForm, useWholesalersManagement } from "../hooks/useWholesalersManagement"

export function WholesalersPage() {
    const c = useWholesalersManagement()

    return (
        <div className="space-y-6 overflow-hidden">
            {!(c.tab === "customers" && c.customerScreen !== "list") && <WholesalersHeader c={c} />}

            <ActionNoticeModal
                message={c.message}
                error={c.error}
                onClose={() => {
                    c.setMessage("")
                    c.setError("")
                }}
            />

            {c.tab === "customers" && c.customerScreen !== "list" && (
                <CustomerFormScreen
                    mode={c.customerScreen}
                    form={c.customerForm}
                    onChange={c.setCustomerForm}
                    onBack={() => {
                        c.setCustomerScreen("list")
                        c.setSelectedCustomer(null)
                        c.setCustomerForm(emptyCustomerForm)
                        c.setError("")
                    }}
                    onSave={() => void c.saveCustomer()}
                />
            )}

            {c.tab === "customers" && c.customerScreen === "list" && <CustomersSection c={c} />}
            {c.tab === "products" && <ProductsSection c={c} />}
            {c.tab === "orders" && <OrdersSection c={c} />}
            <WholesaleModals c={c} />
        </div>
    )
}
