import {
    Building2,
    Hash,
    History,
    Mail,
    Phone,
    UserRound,
} from "lucide-react"

import type {
    WholesalersController,
} from "../hooks/useWholesalersManagement"

import type {
    WholesaleOrderStatus,
} from "../types/wholesaler.types"

import {
    formatDate,
    formatMoney,
    orderStatusClass,
    orderStatusLabels,
    statusLabels,
} from "../utils/wholesalerFormatters"

import {
    ConfirmModal,
    Field,
    inputClass,
    Modal,
} from "./WholesaleUi"
import { WholesaleOrderDenyModal } from "./WholesaleOrderDenyModal"

export function WholesaleModals({
    c,
}: {
    c: WholesalersController
}) {
    const orderCustomerName = [
        c.orderCustomer?.firstName,
        c.orderCustomer?.lastName,
    ]
        .filter(Boolean)
        .join(" ")

    return (
        <>
            {c.customerModal === "detail" &&
                c.selectedCustomer && (
                    <Modal
                        onClose={() =>
                            c.setCustomerModal(null)
                        }
                        wide
                    >
                        <div className="px-6 pb-7">
                            <h2 className="text-2xl font-semibold">
                                {
                                    c.selectedCustomer
                                        .businessName
                                }
                            </h2>

                            <p className="mt-1 text-sm text-zinc-500">
                                {
                                    c.selectedCustomer
                                        .customerCode
                                }
                            </p>

                            <div className="mt-6 grid gap-4 md:grid-cols-3">
                                {[
                                    [
                                        "Responsable",
                                        `${c.selectedCustomer.firstName} ${c.selectedCustomer.lastName}`,
                                    ],
                                    [
                                        "Correo",
                                        c.selectedCustomer.email,
                                    ],
                                    [
                                        "Teléfono",
                                        c.selectedCustomer.phone,
                                    ],
                                    [
                                        "NIT",
                                        c.selectedCustomer
                                            .businessNit,
                                    ],
                                    [
                                        "Contacto",
                                        c.selectedCustomer
                                            .contactName,
                                    ],
                                    [
                                        "Correo de contacto",
                                        c.selectedCustomer
                                            .contactEmail,
                                    ],
                                    [
                                        "Ciudad",
                                        c.selectedCustomer.city,
                                    ],
                                    [
                                        "Departamento",
                                        c.selectedCustomer
                                            .department,
                                    ],
                                    [
                                        "Estado",
                                        statusLabels[
                                            c.selectedCustomer
                                                .status
                                        ],
                                    ],
                                    [
                                        "Dirección de facturación",
                                        c.selectedCustomer
                                            .billingAddress,
                                    ],
                                    [
                                        "Dirección de entrega",
                                        c.selectedCustomer
                                            .shippingAddress,
                                    ],
                                    [
                                        "Registrado",
                                        formatDate(
                                            c.selectedCustomer
                                                .createdAt,
                                        ),
                                    ],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="rounded-xl bg-zinc-50 p-4"
                                    >
                                        <p className="text-xs font-semibold uppercase text-zinc-400">
                                            {label}
                                        </p>

                                        <p className="mt-1 text-sm text-zinc-800">
                                            {value || "—"}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Modal>
                )}

            {c.customerModal === "delete" &&
                c.selectedCustomer && (
                    <ConfirmModal
                        title="Eliminar mayorista"
                        text={`Se eliminará ${c.selectedCustomer.businessName}.`}
                        onClose={() =>
                            c.setCustomerModal(null)
                        }
                        onConfirm={() =>
                            void c.removeCustomer()
                        }
                    />
                )}

            {(c.productModal === "create" ||
                c.productModal === "edit") && (
                <Modal
                    onClose={() =>
                        c.setProductModal(null)
                    }
                >
                    <div className="px-6 pb-7">
                        <h2 className="text-xl font-semibold">
                            {c.productModal === "create"
                                ? "Habilitar producto"
                                : "Editar configuración"}
                        </h2>

                        <div className="mt-5 space-y-4">
                            <Field
                                label="Producto"
                                required
                            >
                                <select
                                    disabled={
                                        c.productModal ===
                                        "edit"
                                    }
                                    className={inputClass}
                                    value={
                                        c.productForm
                                            .productId
                                    }
                                    onChange={(e) =>
                                        c.setProductForm({
                                            ...c.productForm,
                                            productId:
                                                e.target
                                                    .value,
                                        })
                                    }
                                >
                                    <option value="">
                                        Selecciona un
                                        producto publicado
                                    </option>

                                    {c.productOptions.map(
                                        (option) => (
                                            <option
                                                key={
                                                    option.id
                                                }
                                                value={
                                                    option.id
                                                }
                                            >
                                                {
                                                    option.name
                                                }{" "}
                                                ·{" "}
                                                {option.sku ||
                                                    "Sin SKU"}{" "}
                                                ·{" "}
                                                {formatMoney(
                                                    option.regularPrice,
                                                )}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </Field>

                            <div className="grid gap-4 md:grid-cols-2">
                                <Field
                                    label="Cantidad mínima"
                                    required
                                >
                                    <input
                                        type="number"
                                        min={2}
                                        className={
                                            inputClass
                                        }
                                        value={
                                            c.productForm
                                                .minimumQuantity
                                        }
                                        onChange={(e) =>
                                            c.setProductForm(
                                                {
                                                    ...c.productForm,
                                                    minimumQuantity:
                                                        e
                                                            .target
                                                            .value,
                                                },
                                            )
                                        }
                                    />
                                </Field>

                                <Field
                                    label="Precio mayorista"
                                    required
                                >
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        className={
                                            inputClass
                                        }
                                        value={
                                            c.productForm
                                                .wholesaleUnitPrice
                                        }
                                        onChange={(e) =>
                                            c.setProductForm(
                                                {
                                                    ...c.productForm,
                                                    wholesaleUnitPrice:
                                                        e
                                                            .target
                                                            .value,
                                                },
                                            )
                                        }
                                    />
                                </Field>

                                <Field label="Orden">
                                    <input
                                        type="number"
                                        min={0}
                                        className={
                                            inputClass
                                        }
                                        value={
                                            c.productForm
                                                .displayOrder
                                        }
                                        onChange={(e) =>
                                            c.setProductForm(
                                                {
                                                    ...c.productForm,
                                                    displayOrder:
                                                        e
                                                            .target
                                                            .value,
                                                },
                                            )
                                        }
                                    />
                                </Field>

                                <Field label="Estado">
                                    <select
                                        className={
                                            inputClass
                                        }
                                        value={String(
                                            c.productForm
                                                .isActive,
                                        )}
                                        onChange={(e) =>
                                            c.setProductForm(
                                                {
                                                    ...c.productForm,
                                                    isActive:
                                                        e
                                                            .target
                                                            .value ===
                                                        "true",
                                                },
                                            )
                                        }
                                    >
                                        <option value="true">
                                            Activo
                                        </option>

                                        <option value="false">
                                            Inactivo
                                        </option>
                                    </select>
                                </Field>
                            </div>

                            <Field label="Notas">
                                <textarea
                                    className={inputClass}
                                    rows={4}
                                    value={
                                        c.productForm.notes
                                    }
                                    onChange={(e) =>
                                        c.setProductForm({
                                            ...c.productForm,
                                            notes:
                                                e.target
                                                    .value,
                                        })
                                    }
                                />
                            </Field>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() =>
                                    c.setProductModal(
                                        null,
                                    )
                                }
                                className="rounded-xl border px-4 py-2.5 text-sm font-semibold"
                            >
                                Cancelar
                            </button>

                            <button
                                onClick={() =>
                                    void c.saveProduct()
                                }
                                className="rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white"
                            >
                                Guardar
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {c.productModal === "delete" &&
                c.selectedProduct && (
                    <ConfirmModal
                        title="Eliminar producto"
                        text={`Se eliminará ${c.selectedProduct.productName} del catálogo mayorista.`}
                        onClose={() =>
                            c.setProductModal(null)
                        }
                        onConfirm={() =>
                            void c.removeProduct()
                        }
                    />
                )}

            {c.orderModal === "detail" &&
                c.orderDetail && (
                    <Modal
                        onClose={() =>
                            c.setOrderModal(null)
                        }
                        wide
                    >
                        <div className="px-6 pb-7">
                            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                <div>
                                    <h2 className="text-2xl font-semibold">
                                        {
                                            c.orderDetail
                                                .orderNumber
                                        }
                                    </h2>

                                    <p className="mt-1 text-sm text-zinc-500">
                                        {
                                            c.orderDetail
                                                .businessName
                                        }{" "}
                                        ·{" "}
                                        {formatDate(
                                            c.orderDetail
                                                .orderedAt,
                                        )}
                                    </p>
                                </div>

                                <span
                                    className={`w-fit rounded-full border px-3 py-1.5 text-sm font-semibold ${
                                        orderStatusClass[
                                            c.orderDetail
                                                .status
                                        ]
                                    }`}
                                >
                                    {c.orderDetail
                                        .statusLabel ||
                                        orderStatusLabels[
                                            c.orderDetail
                                                .status
                                        ]}
                                </span>
                            </div>

                            <section className="mt-6 overflow-hidden rounded-xl border border-zinc-200 bg-white">
                                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white">
                                            <Building2 className="h-5 w-5" />
                                        </span>

                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-zinc-500">
                                                Cliente mayorista
                                            </p>

                                            <h3 className="mt-1 break-words text-lg font-semibold text-zinc-950">
                                                {c.orderDetail.businessName ||
                                                    "Nombre comercial no registrado"}
                                            </h3>

                                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-zinc-600">
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F1] px-2.5 py-1">
                                                    <Hash className="h-3.5 w-3.5" />
                                                    {c.orderDetail.customerCode ||
                                                        "Sin código"}
                                                </span>

                                                {c.orderDetail.businessNit ? (
                                                    <span className="rounded-full bg-zinc-100 px-2.5 py-1">
                                                        NIT {c.orderDetail.businessNit}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="min-w-0 rounded-lg bg-zinc-50 px-3 py-2 sm:max-w-[280px] sm:text-right">
                                        <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                                            Identificador del cliente
                                        </p>
                                        <p
                                            className="mt-1 break-all font-mono text-xs text-zinc-700"
                                            title={
                                                c.orderDetail.wholesaleCustomerId ||
                                                c.orderCustomer?.id ||
                                                ""
                                            }
                                        >
                                            {c.orderDetail.wholesaleCustomerId ||
                                                c.orderCustomer?.id ||
                                                "—"}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid border-t border-zinc-200 sm:grid-cols-3 sm:divide-x sm:divide-zinc-200">
                                    <div className="flex min-w-0 gap-3 border-b border-zinc-200 p-4 sm:border-b-0">
                                        <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-[#9C7B3D]" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-zinc-500">
                                                Nombre y apellido
                                            </p>
                                            <p className="mt-1 break-words text-sm font-medium text-zinc-900">
                                                {orderCustomerName ||
                                                    c.orderDetail.contactName ||
                                                    "—"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex min-w-0 gap-3 border-b border-zinc-200 p-4 sm:border-b-0">
                                        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#9C7B3D]" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-zinc-500">
                                                Teléfono
                                            </p>
                                            <p className="mt-1 break-words text-sm font-medium text-zinc-900">
                                                {c.orderCustomer?.phone ||
                                                    c.orderDetail.contactPhone ||
                                                    "—"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex min-w-0 gap-3 p-4">
                                        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#9C7B3D]" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-zinc-500">
                                                Correo
                                            </p>
                                            <p className="mt-1 break-all text-sm font-medium text-zinc-900">
                                                {c.orderCustomer?.email ||
                                                    c.orderDetail.contactEmail ||
                                                    "—"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <div className="mt-6 grid gap-4 md:grid-cols-4">
                                {[
                                    [
                                        "Unidades",
                                        c.orderDetail
                                            .totalUnits,
                                    ],
                                    [
                                        "Precio regular",
                                        formatMoney(
                                            c.orderDetail
                                                .regularTotal,
                                            c.orderDetail
                                                .currencyCode,
                                        ),
                                    ],
                                    [
                                        "Ahorro",
                                        formatMoney(
                                            c.orderDetail
                                                .totalSavingAmount,
                                            c.orderDetail
                                                .currencyCode,
                                        ),
                                    ],
                                    [
                                        "Total",
                                        formatMoney(
                                            c.orderDetail
                                                .total,
                                            c.orderDetail
                                                .currencyCode,
                                        ),
                                    ],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="rounded-xl bg-zinc-50 p-4"
                                    >
                                        <p className="text-xs font-semibold uppercase text-zinc-400">
                                            {label}
                                        </p>

                                        <p className="mt-1 text-lg font-semibold">
                                            {value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 overflow-hidden rounded-xl border">
                                <div className="grid grid-cols-[1.4fr_.55fr_.7fr_.7fr] bg-[#FAF7F1] px-4 py-3 text-xs font-semibold uppercase text-zinc-500">
                                    <span>
                                        Producto
                                    </span>

                                    <span>
                                        Cantidad
                                    </span>

                                    <span>
                                        Precio
                                    </span>

                                    <span>
                                        Subtotal
                                    </span>
                                </div>

                                {c.orderDetail.items.map(
                                    (item) => (
                                        <div
                                            key={item.id}
                                            className="grid grid-cols-[1.4fr_.55fr_.7fr_.7fr] items-center border-t px-4 py-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {
                                                        item.productName
                                                    }
                                                </p>

                                                <p className="text-xs text-zinc-500">
                                                    {
                                                        item.productSku
                                                    }
                                                </p>
                                            </div>

                                            <span>
                                                {
                                                    item.quantity
                                                }
                                            </span>

                                            <span>
                                                {formatMoney(
                                                    item.wholesaleUnitPrice,
                                                    item.currencyCode,
                                                )}
                                            </span>

                                            <span className="font-semibold">
                                                {formatMoney(
                                                    item.lineSubtotal,
                                                    item.currencyCode,
                                                )}
                                            </span>
                                        </div>
                                    ),
                                )}
                            </div>

                            {c.orderDetail
                                .internalNotes && (
                                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                    <p className="text-xs font-semibold uppercase text-amber-700">
                                        Nota interna
                                    </p>

                                    <p className="mt-1 text-sm">
                                        {
                                            c.orderDetail
                                                .internalNotes
                                        }
                                    </p>
                                </div>
                            )}

                            <div className="mt-6">
                                <h3 className="font-semibold">
                                    Historial de estados
                                </h3>

                                <div className="mt-3 space-y-3">
                                    {c.orderTimeline
                                        .length === 0 ? (
                                        <p className="text-sm text-zinc-500">
                                            Sin movimientos
                                            registrados.
                                        </p>
                                    ) : (
                                        c.orderTimeline.map(
                                            (entry) => (
                                                <div
                                                    key={
                                                        entry.id
                                                    }
                                                    className="flex gap-3 rounded-xl bg-zinc-50 p-3"
                                                >
                                                    <History className="mt-0.5 h-4 w-4 text-[#9C7B3D]" />

                                                    <div>
                                                        <p className="text-sm font-medium">
                                                            {entry.newStatusLabel ||
                                                                entry.newStatus}
                                                        </p>

                                                        <p className="text-xs text-zinc-500">
                                                            {formatDate(
                                                                entry.changedAt,
                                                            )}
                                                            {entry.notes
                                                                ? ` · ${entry.notes}`
                                                                : ""}
                                                        </p>
                                                    </div>
                                                </div>
                                            ),
                                        )
                                    )}
                                </div>
                            </div>

                            {c.orderDetail
                                .availableTransitions
                                ?.some(
                                    (status) =>
                                        status !==
                                        "CANCELLED",
                                ) && (
                                <div className="mt-6 flex justify-end">
                                    <button
                                        onClick={() =>
                                            c.openOrderStatus(
                                                c.orderDetail!,
                                            )
                                        }
                                        className="rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white"
                                    >
                                        Cambiar estado
                                    </button>
                                </div>
                            )}
                        </div>
                    </Modal>
                )}

            {c.orderModal === "status" &&
                c.orderDetail && (
                    <Modal
                        onClose={() =>
                            c.setOrderModal(null)
                        }
                    >
                        <div className="px-6 pb-7">
                            <h2 className="text-xl font-semibold">
                                Cambiar estado
                            </h2>

                            <p className="mt-1 text-sm text-zinc-500">
                                {
                                    c.orderDetail
                                        .orderNumber
                                }
                            </p>

                            <div className="mt-5 space-y-4">
                                <Field label="Nuevo estado">
                                    <select
                                        className={inputClass}
                                        value={
                                            c.nextOrderStatus
                                        }
                                        onChange={(e) =>
                                            c.setNextOrderStatus(
                                                e.target
                                                    .value as WholesaleOrderStatus,
                                            )
                                        }
                                    >
                                        <option value="">
                                            Selecciona una
                                            opción
                                        </option>

                                        {c.orderDetail.availableTransitions
                                            ?.filter(
                                                (status) =>
                                                    status !==
                                                    "CANCELLED",
                                            )
                                            .map((status) => (
                                                <option
                                                    key={
                                                        status
                                                    }
                                                    value={
                                                        status
                                                    }
                                                >
                                                    {
                                                        orderStatusLabels[
                                                            status
                                                        ]
                                                    }
                                                </option>
                                            ))}
                                    </select>
                                </Field>

                                <Field label="Nota visible en la gestión">
                                    <textarea
                                        className={
                                            inputClass
                                        }
                                        rows={3}
                                        value={
                                            c.orderNotes
                                        }
                                        onChange={(e) =>
                                            c.setOrderNotes(
                                                e.target
                                                    .value,
                                            )
                                        }
                                    />
                                </Field>

                                <Field label="Nota interna">
                                    <textarea
                                        className={
                                            inputClass
                                        }
                                        rows={3}
                                        value={
                                            c.orderInternalNotes
                                        }
                                        onChange={(e) =>
                                            c.setOrderInternalNotes(
                                                e.target
                                                    .value,
                                            )
                                        }
                                    />
                                </Field>
                            </div>

                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    onClick={() =>
                                        c.setOrderModal(
                                            null,
                                        )
                                    }
                                    className="rounded-xl border px-4 py-2.5 text-sm font-semibold"
                                >
                                    Cancelar
                                </button>

                                <button
                                    onClick={() =>
                                        void c.saveOrderStatus()
                                    }
                                    disabled={Boolean(c.updatingOrderId)}
                                    className="rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {c.updatingOrderId
                                        ? "Guardando..."
                                        : "Guardar"}
                                </button>
                            </div>
                        </div>
                    </Modal>
                )}

            <WholesaleOrderDenyModal
                isOpen={
                    c.orderModal === "deny" &&
                    Boolean(c.orderDetail)
                }
                order={c.orderDetail}
                isSubmitting={Boolean(c.updatingOrderId)}
                onClose={() => c.setOrderModal(null)}
                onConfirm={c.denyOrder}
            />
        </>
    )
}
