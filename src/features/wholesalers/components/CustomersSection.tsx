import {
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react"

import type {
  WholesalersController,
} from "../hooks/useWholesalersManagement"

import type {
  WholesaleCustomerStatus,
} from "../types/wholesaler.types"

import {
  statusLabels,
} from "../utils/wholesalerFormatters"

import {
  Pagination,
} from "./WholesaleUi"

export function CustomersSection({
  c,
}: {
  c: WholesalersController
}) {
  return (
    <section>
      <div className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-alquimia-border px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="relative w-full sm:max-w-[320px]">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-alquimia-black" />

              <input
                type="search"
                name="wholesale-customer-search"
                autoComplete="off"
                spellCheck={false}
                data-lpignore="true"
                data-1p-ignore="true"
                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-cream/70 pl-11 pr-4 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted focus:border-alquimia-gold"
                value={c.customerSearch}
                onChange={(e) => {
                  c.setCustomerSearch(e.target.value)
                  c.setCustomerPage(0)
                }}
                placeholder="Buscar mayorista"
              />
            </div>

            <select
              className="h-11 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-[13px] font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
              value={c.customerStatus}
              onChange={(e) => {
                c.setCustomerStatus(
                  e.target.value as
                  | WholesaleCustomerStatus
                  | "ALL",
                )
                c.setCustomerPage(0)
              }}
            >
              <option value="ALL">
                Todos los estados
              </option>

              <option value="ACTIVE">
                Activos
              </option>

              <option value="INACTIVE">
                Inactivos
              </option>

              <option value="SUSPENDED">
                Suspendidos
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={c.openCreateCustomer}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90"
          >
            <Plus size={16} />
            Agregar mayorista
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-alquimia-border bg-alquimia-soft">
                <th className="px-5 py-4 text-[12px] font-bold uppercase">
                  Mayorista
                </th>

                <th className="px-5 py-4 text-[12px] font-bold uppercase">
                  Contacto
                </th>

                <th className="px-5 py-4 text-[12px] font-bold uppercase">
                  Ubicación
                </th>

                <th className="px-5 py-4 text-[12px] font-bold uppercase">
                  Estado
                </th>

                <th className="px-5 py-4 text-right text-[12px] font-bold uppercase">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody>
              {c.loadingCustomers && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-alquimia-muted"
                  >
                    Cargando mayoristas...
                  </td>
                </tr>
              )}

              {!c.loadingCustomers &&
                c.customers.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm text-alquimia-muted"
                    >
                      No existen mayoristas.
                    </td>
                  </tr>
                )}

              {!c.loadingCustomers &&
                c.customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-b border-alquimia-border transition last:border-b-0 hover:bg-alquimia-soft/50"
                  >
                    <td className="px-5 py-4">
                      <p className="text-[14px] font-semibold">
                        {customer.businessName}
                      </p>

                      <p className="mt-1 text-[12px] text-alquimia-muted">
                        {customer.customerCode ||
                          "Sin código"}{" "}
                        · {customer.firstName}{" "}
                        {customer.lastName}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-[13px] font-medium">
                        {customer.email}
                      </p>

                      <p className="mt-1 text-[12px] text-alquimia-muted">
                        {customer.phone ||
                          customer.contactPhone ||
                          "Sin teléfono"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[13px] font-medium">
                      {[customer.city, customer.department]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${customer.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : customer.status ===
                              "SUSPENDED"
                              ? "bg-red-50 text-red-700"
                              : "bg-alquimia-cream text-alquimia-muted"
                          }`}
                      >
                        {statusLabels[customer.status]}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          title="Ver"
                          onClick={() =>
                            void c.openCustomer(
                              customer,
                              "detail",
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-alquimia-black"
                        >
                          <Eye size={16} />
                          Ver
                        </button>
                        <button
                          onClick={() =>
                            void c.openCustomer(
                              customer,
                              "edit",
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium"
                        >
                          <Pencil size={16} />
                          Editar
                        </button>
                        <button
                          onClick={() =>
                            void c.openCustomer(
                              customer,
                              "delete",
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-red-500"
                        >
                          <Trash2 size={16} />
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <Pagination
          page={c.customerPage}
          totalPages={c.customerTotalPages}
          totalElements={c.customerTotal}
          pageSize={c.customerPageSize}
          noun="mayoristas"
          onPageChange={c.setCustomerPage}
          onPageSizeChange={(size) => {
            c.setCustomerPageSize(size)
            c.setCustomerPage(0)
          }}
        />
      </div>
    </section>
  )
}
