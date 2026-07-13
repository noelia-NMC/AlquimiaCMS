import {
    ArrowLeft,
    Camera,
    Check,
    Minus,
    Plus,
    Square,
} from "lucide-react"
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react"
import { Html5Qrcode } from "html5-qrcode"
import { useNavigate } from "react-router"
import {
    addMockCustomerPoints,
    getMockCustomerByCode,
    getMockScannerStats,
} from "../services/ordersMockService"
import type {
    LoyaltyCustomer,
    PointTransaction,
    ScannerStats,
} from "../types/order.types"

type ScannerViewMode = "scanner" | "success"

const qrReaderElementId = "alquimia-order-qr-reader"

const initialStats: ScannerStats = {
    scannedToday: 0,
    pointsGivenToday: 0,
    lastScan: "Sin escaneos",
}

function getCleanCode(value: string) {
    const code = value.trim()
    const match = code.match(/ALQ-\d+/i)

    return match
        ? match[0].toUpperCase()
        : code.toUpperCase()
}

function getInitials(name: string) {
    return name
        .split(" ")
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase()
}

export function OrderScannerPage() {
    const navigate = useNavigate()

    const scannerRef = useRef<Html5Qrcode | null>(null)
    const cameraActiveRef = useRef(false)
    const isScanningRef = useRef(false)
    const isMountedRef = useRef(true)

    const [code, setCode] = useState("ALQ-004829")
    const [amount, setAmount] = useState(50)

    const [customer, setCustomer] =
        useState<LoyaltyCustomer | null>(null)

    const [transaction, setTransaction] =
        useState<PointTransaction | null>(null)

    const [stats, setStats] =
        useState<ScannerStats>(initialStats)

    const [viewMode, setViewMode] =
        useState<ScannerViewMode>("scanner")

    const [isCameraActive, setIsCameraActive] =
        useState(false)

    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    const loadStats = useCallback(async () => {
        try {
            const response = await getMockScannerStats()

            if (isMountedRef.current) {
                setStats(response)
            }
        } catch {
            if (isMountedRef.current) {
                setError(
                    "No se pudieron cargar las estadísticas del escáner.",
                )
            }
        }
    }, [])

    const stopScanner = useCallback(async () => {
        const scanner = scannerRef.current

        if (!scanner) {
            return
        }

        scannerRef.current = null
        isScanningRef.current = false

        if (cameraActiveRef.current) {
            await scanner.stop().catch(() => undefined)
        }

        scanner.clear()
        cameraActiveRef.current = false

        if (isMountedRef.current) {
            setIsCameraActive(false)
        }
    }, [])

    async function findCustomer(value: string) {
        const cleanCode = getCleanCode(value)

        if (!cleanCode) {
            setCustomer(null)
            setError("Ingresa el código del cliente.")
            return
        }

        setIsLoading(true)
        setError("")

        try {
            const response =
                await getMockCustomerByCode(cleanCode)

            if (!response) {
                setCustomer(null)
                setError(
                    "No se encontró un cliente con ese código.",
                )
                return
            }

            setCode(cleanCode)
            setCustomer(response)
        } catch {
            setCustomer(null)
            setError(
                "Ocurrió un problema al buscar el cliente.",
            )
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSearch() {
        await findCustomer(code)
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
            setError(
                "La cámara funciona en localhost o en producción con HTTPS.",
            )
            return
        }

        if (scannerRef.current) {
            return
        }

        setError("")

        try {
            const scanner = new Html5Qrcode(
                qrReaderElementId,
            )

            scannerRef.current = scanner

            await scanner.start(
                {
                    facingMode: "environment",
                },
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

            cameraActiveRef.current = true
            setIsCameraActive(true)
        } catch {
            scannerRef.current = null
            cameraActiveRef.current = false
            setIsCameraActive(false)
            setError(
                "No se pudo activar la cámara. Revisa los permisos del navegador.",
            )
        }
    }

    async function handleAddPoints() {
        if (!customer) {
            setError(
                "Primero busca o escanea un cliente.",
            )
            return
        }

        if (!Number.isInteger(amount) || amount <= 0) {
            setError(
                "El monto debe ser un número entero mayor a cero.",
            )
            return
        }

        setIsLoading(true)
        setError("")

        try {
            const response =
                await addMockCustomerPoints(
                    customer.id,
                    amount,
                )

            if (!response) {
                setError(
                    "No se pudieron agregar los puntos.",
                )
                return
            }

            setCustomer(response.customer)
            setTransaction(response)
            setViewMode("success")
            await loadStats()
        } catch {
            setError(
                "Ocurrió un problema al registrar los puntos.",
            )
        } finally {
            setIsLoading(false)
        }
    }

    function handleNewScan() {
        setCode("ALQ-004829")
        setAmount(50)
        setCustomer(null)
        setTransaction(null)
        setError("")
        setViewMode("scanner")
    }

    useEffect(() => {
        isMountedRef.current = true
        void loadStats()

        return () => {
            isMountedRef.current = false
            void stopScanner()
        }
    }, [loadStats, stopScanner])

    if (
        viewMode === "success" &&
        customer &&
        transaction
    ) {
        return (
            <section className="space-y-6">
                <ScannerHeader
                    onBack={() =>
                        navigate("/app/orders")
                    }
                />

                <div className="grid gap-5 xl:grid-cols-2">
                    <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-[#E9FBEF] px-5 py-10 text-center text-alquimia-success">
                            <Check className="h-9 w-9" />

                            <h2 className="mt-4 text-xl font-semibold">
                                ¡Puntos agregados!
                            </h2>

                            <p className="mt-2 max-w-xs text-sm leading-6">
                                La cuenta del cliente se actualizó
                                correctamente.
                            </p>
                        </div>

                        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/app/orders")
                                }
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-4 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Volver a pedidos
                            </button>

                            <button
                                type="button"
                                onClick={handleNewScan}
                                className="h-10 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                            >
                                Nuevo escaneo
                            </button>
                        </div>
                    </section>

                    <TransactionSummary
                        customer={customer}
                        transaction={transaction}
                    />
                </div>

                <ScannerFooter stats={stats} />
            </section>
        )
    }

    return (
        <section className="space-y-6">
            <ScannerHeader
                onBack={() => navigate("/app/orders")}
            />

            <div className="grid gap-5 xl:grid-cols-2">
                <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                    <h2 className="text-xl font-semibold text-alquimia-black">
                        Cámara
                    </h2>

                    <div className="mt-2 flex items-center gap-2">
                        <span className="text-sm text-alquimia-black">
                            {isCameraActive
                                ? "Activa"
                                : "Inactiva"}
                        </span>

                        <span
                            className={`h-2.5 w-2.5 rounded-full ${
                                isCameraActive
                                    ? "bg-alquimia-success"
                                    : "bg-alquimia-muted"
                            }`}
                        />
                    </div>

                    <div className="mt-5 overflow-hidden rounded-xl bg-alquimia-black">
                        <div
                            id={qrReaderElementId}
                            className="flex min-h-[352px] items-center justify-center text-alquimia-white"
                        >
                            {!isCameraActive ? (
                                <div className="flex h-40 w-52 items-center justify-center border-2 border-dashed border-alquimia-white/40 text-xs text-alquimia-white/70">
                                    Cámara detenida
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <p className="mt-4 text-center text-xs text-alquimia-gray">
                        Apunta al código QR del cliente
                    </p>

                    <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                        <button
                            type="button"
                            onClick={() =>
                                void startScanner()
                            }
                            disabled={isCameraActive}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-4 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Camera className="h-4 w-4" />
                            Activar cámara
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                void stopScanner()
                            }
                            disabled={!isCameraActive}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Square className="h-4 w-4" />
                            Detener
                        </button>
                    </div>
                </section>

                <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
                    <h2 className="text-xl font-semibold text-alquimia-black">
                        Ingreso manual
                    </h2>

                    <p className="mt-1 text-sm text-alquimia-gray">
                        Si el QR no escanea, ingresa el código
                        del cliente.
                    </p>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                        <label className="block flex-1">
                            <span className="mb-2 block text-xs font-medium text-alquimia-black">
                                Código del cliente
                            </span>

                            <input
                                value={code}
                                onChange={(event) => {
                                    setCode(event.target.value)
                                    setCustomer(null)
                                    setError("")
                                }}
                                placeholder="ALQ-004829"
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none transition placeholder:text-alquimia-gray focus:border-alquimia-gold"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={() =>
                                void handleSearch()
                            }
                            disabled={isLoading}
                            className="h-11 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60 sm:mt-6"
                        >
                            {isLoading
                                ? "Buscando..."
                                : "Buscar"}
                        </button>
                    </div>

                    {error ? (
                        <p className="mt-3 text-sm text-alquimia-danger">
                            {error}
                        </p>
                    ) : null}

                    {customer ? (
                        <CustomerCard
                            customer={customer}
                        />
                    ) : null}

                    <div className="mt-7">
                        <p className="mb-2 text-sm font-medium text-alquimia-black">
                            Monto de la compra
                        </p>

                        <div className="flex h-12 items-center justify-between rounded-xl bg-alquimia-soft px-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setAmount(
                                        (currentAmount) =>
                                            Math.max(
                                                0,
                                                currentAmount - 10,
                                            ),
                                    )
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-alquimia-border bg-alquimia-white text-alquimia-black transition hover:border-alquimia-gold"
                            >
                                <Minus className="h-4 w-4" />
                            </button>

                            <strong className="text-lg font-semibold text-alquimia-black">
                                Bs.{" "}
                                {amount.toLocaleString(
                                    "es-BO",
                                )}
                            </strong>

                            <button
                                type="button"
                                onClick={() =>
                                    setAmount(
                                        (currentAmount) =>
                                            currentAmount + 10,
                                    )
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-alquimia-border bg-alquimia-white text-alquimia-black transition hover:border-alquimia-gold"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="text-xs text-alquimia-gray">
                                Acceso rápido:
                            </span>

                            {[25, 50, 100].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() =>
                                        setAmount(value)
                                    }
                                    className="h-7 rounded-full border border-alquimia-border px-3 text-xs text-alquimia-black transition hover:border-alquimia-gold"
                                >
                                    Bs. {value}
                                </button>
                            ))}
                        </div>

                        <div className="mt-5 rounded-xl border border-alquimia-border p-4">
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-sm text-alquimia-gray">
                                    Puntos que recibirá
                                </span>

                                <strong className="text-lg font-semibold text-alquimia-black">
                                    {Math.max(
                                        0,
                                        Math.trunc(amount),
                                    ).toLocaleString(
                                        "es-BO",
                                    )}{" "}
                                    pts
                                </strong>
                            </div>

                            <p className="mt-2 text-xs text-alquimia-gray">
                                Conversión utilizada en esta
                                maquetación: Bs. 1 equivale a 1
                                punto.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                void handleAddPoints()
                            }
                            disabled={
                                isLoading || !customer
                            }
                            className="mt-5 h-11 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isLoading
                                ? "Registrando..."
                                : "Agregar puntos"}
                        </button>
                    </div>
                </section>
            </div>

            <ScannerFooter stats={stats} />
        </section>
    )
}

function ScannerHeader({
    onBack,
}: {
    onBack: () => void
}) {
    return (
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
                <p className="text-sm text-alquimia-gray">
                    App / Pedidos
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-alquimia-black">
                    Escanear QR
                </h1>

                <p className="mt-2 text-sm text-alquimia-gray">
                    Registra puntos de una compra presencial.
                </p>
            </div>

            <button
                type="button"
                onClick={onBack}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
            >
                <ArrowLeft className="h-4 w-4" />
                Volver a pedidos
            </button>
        </header>
    )
}

function CustomerCard({
    customer,
}: {
    customer: LoyaltyCustomer
}) {
    return (
        <section className="mt-6">
            <p className="mb-2 text-sm font-medium text-alquimia-black">
                Cliente encontrado
            </p>

            <div className="flex flex-col gap-4 rounded-xl bg-alquimia-soft p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#514744] text-sm font-semibold text-alquimia-white">
                        {getInitials(customer.name)}
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-alquimia-black">
                            {customer.name}
                        </p>

                        <p className="mt-1 text-xs text-alquimia-gray">
                            {customer.code}
                        </p>

                        <span className="mt-2 inline-flex rounded-full bg-alquimia-white px-3 py-1 text-xs text-alquimia-gray">
                            {customer.tier}
                        </span>
                    </div>
                </div>

                <div className="text-left sm:text-right">
                    <strong className="block text-2xl font-semibold text-alquimia-black">
                        {customer.points.toLocaleString(
                            "es-BO",
                        )}
                    </strong>

                    <span className="text-xs text-alquimia-gray">
                        puntos disponibles
                    </span>
                </div>
            </div>
        </section>
    )
}

function TransactionSummary({
    customer,
    transaction,
}: {
    customer: LoyaltyCustomer
    transaction: PointTransaction
}) {
    return (
        <section className="rounded-2xl border border-alquimia-border bg-alquimia-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold text-alquimia-black">
                Resumen de la transacción
            </h2>

            <CustomerCard customer={customer} />

            <div className="mt-6">
                <p className="mb-2 text-sm font-medium text-alquimia-black">
                    Puntos
                </p>

                <div className="overflow-hidden rounded-xl border border-alquimia-border">
                    <div className="flex justify-between border-b border-alquimia-border px-4 py-3 text-sm">
                        <span className="text-alquimia-gray">
                            Puntos anteriores
                        </span>

                        <span className="text-alquimia-black">
                            {transaction.previousPoints.toLocaleString(
                                "es-BO",
                            )}{" "}
                            pts
                        </span>
                    </div>

                    <div className="flex justify-between border-b border-alquimia-border px-4 py-3 text-sm">
                        <span className="text-alquimia-gray">
                            Puntos agregados
                        </span>

                        <span className="font-medium text-alquimia-success">
                            +{" "}
                            {transaction.addedPoints.toLocaleString(
                                "es-BO",
                            )}{" "}
                            pts
                        </span>
                    </div>

                    <div className="flex justify-between bg-alquimia-soft px-4 py-3 text-sm">
                        <span className="font-medium text-alquimia-black">
                            Nuevo saldo
                        </span>

                        <span className="font-semibold text-alquimia-success">
                            {transaction.newPoints.toLocaleString(
                                "es-BO",
                            )}{" "}
                            pts
                        </span>
                    </div>
                </div>
            </div>
        </section>
    )
}

function ScannerFooter({
    stats,
}: {
    stats: ScannerStats
}) {
    return (
        <footer className="grid overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white sm:grid-cols-3">
            <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-b-0 sm:border-r">
                <p className="text-[11px] text-alquimia-gray">
                    Escaneados hoy
                </p>

                <strong className="text-sm font-semibold text-alquimia-black">
                    {stats.scannedToday} clientes
                </strong>
            </div>

            <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-b-0 sm:border-r">
                <p className="text-[11px] text-alquimia-gray">
                    Puntos otorgados hoy
                </p>

                <strong className="text-sm font-semibold text-alquimia-black">
                    {stats.pointsGivenToday.toLocaleString(
                        "es-BO",
                    )}{" "}
                    pts
                </strong>
            </div>

            <div className="px-4 py-3 text-center">
                <p className="text-[11px] text-alquimia-gray">
                    Último escaneo
                </p>

                <strong className="text-sm font-semibold text-alquimia-black">
                    {stats.lastScan}
                </strong>
            </div>
        </footer>
    )
}