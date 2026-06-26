import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowLeft, Camera, Check, Minus, Plus, Square } from "lucide-react"
import { useNavigate } from "react-router"
import { Html5Qrcode } from "html5-qrcode"
import {
    addMockCustomerPoints,
    getMockCustomerByCode,
} from "../services/ordersMockService"
import type { LoyaltyCustomer } from "../types/order.types"

type ScannerViewMode = "scanner" | "success"

interface TransactionResume {
    previousPoints: number
    addedPoints: number
    newPoints: number
}

const qrReaderElementId = "alquimia-order-qr-reader"

function getCleanCode(value: string) {
    const code = value.trim()
    const match = code.match(/ALQ-\d+/i)

    return match ? match[0].toUpperCase() : code.toUpperCase()
}

export function OrderScannerPage() {
    const navigate = useNavigate()
    const scannerRef = useRef<Html5Qrcode | null>(null)
    const isScanningRef = useRef(false)

    const [code, setCode] = useState("ALQ-004829")
    const [points, setPoints] = useState(50)
    const [customer, setCustomer] = useState<LoyaltyCustomer | null>(null)
    const [resume, setResume] = useState<TransactionResume | null>(null)
    const [viewMode, setViewMode] = useState<ScannerViewMode>("scanner")
    const [isCameraActive, setIsCameraActive] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    const stopScanner = useCallback(async () => {
        const scanner = scannerRef.current

        if (!scanner) {
            return
        }

        try {
            if (isCameraActive) {
                await scanner.stop()
            }

            scanner.clear()
        } catch {
        } finally {
            scannerRef.current = null
            isScanningRef.current = false
            setIsCameraActive(false)
        }
    }, [isCameraActive])

    async function findCustomer(value: string) {
        setIsLoading(true)
        setError("")

        try {
            const response = await getMockCustomerByCode(value)

            if (!response) {
                setCustomer(null)
                setError("No se encontró un cliente con ese código.")
                return
            }

            setCustomer(response)
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSearch() {
        const cleanCode = getCleanCode(code)

        setCode(cleanCode)
        await findCustomer(cleanCode)
    }

    async function handleScan(value: string) {
        if (isScanningRef.current) {
            return
        }

        isScanningRef.current = true

        const cleanCode = getCleanCode(value)

        setCode(cleanCode)
        await stopScanner()
        await findCustomer(cleanCode)
    }

    async function startScanner() {
        if (!window.isSecureContext) {
            setError("La cámara funciona en localhost o en producción con HTTPS.")
            return
        }

        setError("")

        try {
            const scanner = new Html5Qrcode(qrReaderElementId)

            scannerRef.current = scanner

            await scanner.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: {
                        width: 220,
                        height: 220,
                    },
                },
                (decodedText) => {
                    void handleScan(decodedText)
                },
                () => undefined,
            )

            setIsCameraActive(true)
        } catch {
            scannerRef.current = null
            setIsCameraActive(false)
            setError("No se pudo activar la cámara. Revisa permisos del navegador.")
        }
    }

    async function handleAddPoints() {
        if (!customer) {
            setError("Primero busca o escanea un cliente.")
            return
        }

        if (points <= 0) {
            setError("Los puntos deben ser mayores a cero.")
            return
        }

        setIsLoading(true)
        setError("")

        try {
            const response = await addMockCustomerPoints(customer.id, points)

            if (!response) {
                setError("No se pudo agregar puntos.")
                return
            }

            setCustomer(response.customer)
            setResume({
                previousPoints: response.previousPoints,
                addedPoints: response.addedPoints,
                newPoints: response.newPoints,
            })
            setViewMode("success")
        } finally {
            setIsLoading(false)
        }
    }

    function handleNewScan() {
        setCode("ALQ-004829")
        setPoints(50)
        setCustomer(null)
        setResume(null)
        setError("")
        setViewMode("scanner")
    }

    useEffect(() => {
        return () => {
            void stopScanner()
        }
    }, [stopScanner])

    if (viewMode === "success" && customer && resume) {
        return (
            <section className="space-y-6">
                <ScannerHeader onBack={() => navigate("/app/orders")} />

                <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                    <div className="border border-alquimia-border bg-white p-5">
                        <div className="flex min-h-60 flex-col items-center justify-center bg-[#E9FBEF] px-5 py-10 text-center text-alquimia-success">
                            <Check size={34} />

                            <h3 className="mt-4 text-xl font-semibold">
                                ¡Puntos agregados!
                            </h3>

                            <p className="mt-2 max-w-72 text-sm">
                                La app del cliente se actualizó automáticamente.
                            </p>
                        </div>

                        <div className="mt-5 flex flex-wrap justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => navigate("/app/orders")}
                                className="inline-flex h-9 items-center justify-center gap-2 bg-alquimia-black px-4 text-xs font-medium text-white transition hover:bg-alquimia-black/90"
                            >
                                <ArrowLeft size={15} />
                                Volver a pedidos
                            </button>

                            <button
                                type="button"
                                onClick={handleNewScan}
                                className="h-9 border border-alquimia-border bg-white px-4 text-xs font-medium text-alquimia-black transition hover:border-alquimia-gold"
                            >
                                Nuevo escaneo
                            </button>
                        </div>
                    </div>

                    <TransactionSummary customer={customer} resume={resume} />
                </div>

                <ScannerFooter />
            </section>
        )
    }

    return (
        <section className="space-y-6">
            <ScannerHeader onBack={() => navigate("/app/orders")} />

            <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                <div className="border border-alquimia-border bg-white p-5">
                    <h3 className="text-xl font-semibold tracking-[-0.04em] text-alquimia-black">
                        Cámara
                    </h3>

                    <div className="mt-2 flex items-center gap-2">
                        <span className="text-sm text-alquimia-black">
                            {isCameraActive ? "Activa" : "Inactiva"}
                        </span>

                        <span
                            className={`h-2.5 w-2.5 rounded-full ${isCameraActive ? "bg-alquimia-success" : "bg-alquimia-muted"
                                }`}
                        />
                    </div>

                    <div className="mt-5 overflow-hidden rounded-md bg-alquimia-black">
                        <div
                            id={qrReaderElementId}
                            className="flex min-h-88 items-center justify-center text-white"
                        >
                            {!isCameraActive && (
                                <div className="flex h-40 w-52 items-center justify-center border-2 border-dashed border-white/45 text-xs text-white/70">
                                    Cámara detenida
                                </div>
                            )}
                        </div>
                    </div>

                    <p className="mt-4 text-center text-xs text-alquimia-black">
                        Apunta al código QR del cliente
                    </p>

                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => void startScanner()}
                            disabled={isCameraActive}
                            className="inline-flex h-9 items-center justify-center gap-2 bg-alquimia-black px-4 text-xs font-medium text-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Camera size={15} />
                            Activar cámara
                        </button>

                        <button
                            type="button"
                            onClick={() => void stopScanner()}
                            disabled={!isCameraActive}
                            className="inline-flex h-9 items-center justify-center gap-2 border border-alquimia-border bg-white px-4 text-xs font-medium text-alquimia-black transition hover:border-alquimia-gold disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Square size={14} />
                            Detener
                        </button>
                    </div>
                </div>

                <div className="border border-alquimia-border bg-white p-5">
                    <h3 className="text-xl font-semibold tracking-[-0.04em] text-alquimia-black">
                        Ingreso manual
                    </h3>

                    <p className="mt-1 text-xs text-alquimia-black">
                        Si el QR no escanea, ingresa el código.
                    </p>

                    <div className="mt-5 flex gap-3">
                        <label className="flex flex-1 items-center gap-2">
                            <span className="text-xs text-alquimia-muted">ALQ -</span>

                            <input
                                value={code}
                                onChange={(event) => setCode(event.target.value)}
                                className="h-9 flex-1 border border-alquimia-border bg-white px-3 text-sm text-alquimia-black outline-none transition focus:border-alquimia-gold"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={() => void handleSearch()}
                            disabled={isLoading}
                            className="h-9 bg-alquimia-black px-4 text-xs font-medium text-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Buscar
                        </button>
                    </div>

                    {error && (
                        <p className="mt-3 text-xs font-medium text-alquimia-danger">
                            {error}
                        </p>
                    )}

                    {customer && <CustomerCard customer={customer} />}

                    <div className="mt-7">
                        <p className="mb-2 text-xs font-semibold text-alquimia-black">
                            Bolivianos
                        </p>

                        <div className="flex h-11 items-center justify-between bg-alquimia-soft px-2">
                            <button
                                type="button"
                                onClick={() => setPoints((currentValue) => Math.max(0, currentValue - 10))}
                                className="flex h-8 w-8 items-center justify-center border border-alquimia-muted/40 bg-white text-alquimia-black transition hover:border-alquimia-gold"
                            >
                                <Minus size={15} />
                            </button>

                            <strong className="text-lg font-semibold text-alquimia-black">
                                {points}
                            </strong>

                            <button
                                type="button"
                                onClick={() => setPoints((currentValue) => currentValue + 10)}
                                className="flex h-8 w-8 items-center justify-center border border-alquimia-muted/40 bg-white text-alquimia-black transition hover:border-alquimia-gold"
                            >
                                <Plus size={15} />
                            </button>
                        </div>

                        <div className="mt-3 flex items-center gap-2">
                            <span className="text-xs text-alquimia-muted">
                                Acceso rápido:
                            </span>

                            {[25, 50, 100].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setPoints(value)}
                                    className="h-6 rounded-full border border-alquimia-muted/60 px-3 text-xs text-alquimia-black transition hover:border-alquimia-gold"
                                >
                                    {value}
                                </button>
                            ))}
                        </div>

                        <label className="mt-3 flex items-center gap-3">
                            <span className="text-xs font-semibold text-alquimia-black">
                                Puntos =
                            </span>

                            <input
                                value={points}
                                onChange={(event) => setPoints(Number(event.target.value))}
                                type="number"
                                className="h-10 flex-1 border border-alquimia-border bg-white px-3 text-center text-sm font-semibold text-alquimia-black outline-none transition focus:border-alquimia-gold"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={() => void handleAddPoints()}
                            disabled={isLoading}
                            className="mt-5 h-9 border border-alquimia-border bg-white px-4 text-xs font-medium text-alquimia-black transition hover:border-alquimia-gold disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Agregar puntos
                        </button>
                    </div>
                </div>
            </div>

            <ScannerFooter />
        </section>
    )
}

function ScannerHeader({ onBack }: { onBack: () => void }) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-3xl font-semibold tracking-[-0.05em] text-alquimia-black">
                Escanear QR
            </h2>

            <button
                type="button"
                onClick={onBack}
                className="inline-flex h-9 items-center justify-center gap-2 bg-alquimia-black px-4 text-xs font-medium text-white transition hover:bg-alquimia-black/90"
            >
                <ArrowLeft size={15} />
                Volver a pedidos
            </button>
        </div>
    )
}

function CustomerCard({ customer }: { customer: LoyaltyCustomer }) {
    return (
        <div className="mt-7">
            <p className="mb-2 text-xs font-semibold text-alquimia-black">
                Cliente
            </p>

            <div className="flex items-center justify-between gap-4 bg-alquimia-soft p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#514744] text-sm font-semibold text-white">
                        MR
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-alquimia-black">
                            {customer.name}
                        </p>

                        <p className="text-xs text-alquimia-muted">
                            {customer.code}
                        </p>

                        <span className="mt-1 inline-flex bg-white px-2 py-0.5 text-[11px] text-alquimia-muted">
                            {customer.tier}
                        </span>
                    </div>
                </div>

                <div className="text-right">
                    <strong className="block text-2xl font-semibold text-alquimia-black">
                        {customer.points.toLocaleString("en-US")}
                    </strong>

                    <span className="text-xs text-alquimia-black">
                        puntos
                    </span>
                </div>
            </div>
        </div>
    )
}

function TransactionSummary({
    customer,
    resume,
}: {
    customer: LoyaltyCustomer
    resume: TransactionResume
}) {
    return (
        <div className="border border-alquimia-border bg-white p-5">
            <h3 className="text-xl font-semibold tracking-[-0.04em] text-alquimia-black">
                Resumen de transacción
            </h3>

            <CustomerCard customer={customer} />

            <div className="mt-6">
                <p className="mb-2 text-xs font-semibold text-alquimia-black">
                    Puntos
                </p>

                <div className="border border-alquimia-border">
                    <div className="flex justify-between border-b border-alquimia-border px-3 py-2 text-xs">
                        <span>Puntos anteriores</span>
                        <span>{resume.previousPoints.toLocaleString("en-US")} pts</span>
                    </div>

                    <div className="flex justify-between border-b border-alquimia-border px-3 py-2 text-xs">
                        <span>Puntos agregados</span>
                        <span className="text-alquimia-success">
                            + {resume.addedPoints} pts
                        </span>
                    </div>

                    <div className="flex justify-between px-3 py-2 text-xs">
                        <span>Nuevo saldo</span>
                        <span className="text-alquimia-success">
                            {resume.newPoints.toLocaleString("en-US")} pts
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

function ScannerFooter() {
    return (
        <div className="grid border border-alquimia-border bg-white sm:grid-cols-3">
            <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-b-0 sm:border-r">
                <p className="text-[11px] text-alquimia-muted">Escaneados hoy</p>
                <strong className="text-sm font-semibold text-alquimia-black">
                    8 clientes
                </strong>
            </div>

            <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-b-0 sm:border-r">
                <p className="text-[11px] text-alquimia-muted">
                    Puntos otorgados hoy
                </p>
                <strong className="text-sm font-semibold text-alquimia-black">
                    690 pts
                </strong>
            </div>

            <div className="px-4 py-3 text-center">
                <p className="text-[11px] text-alquimia-muted">Último escaneo</p>
                <strong className="text-sm font-semibold text-alquimia-black">
                    hace 1 min · +50 pts
                </strong>
            </div>
        </div>
    )
}