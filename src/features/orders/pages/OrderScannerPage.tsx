import axios from "axios"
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
    getCustomerByCode,
    getLoyaltySettings,
    getScannerStats,
    registerPurchasePoints,
} from "../services/ordersService"
import type {
    LoyaltyCustomer,
    LoyaltySettings,
    PointTransaction,
    ScannerStats,
} from "../types/order.types"

type ScannerViewMode = "scanner" | "success"

interface ApiErrorResponse {
    message?: string
}

const qrReaderElementId =
    "alquimia-order-qr-reader"

const initialStats: ScannerStats = {
    scansToday: 0,
    pointsGrantedToday: 0,
    lastScanAt: null,
    lastCustomerCode: null,
    lastCustomerName: null,
    lastPointsGranted: null,
    lastDescription: null,
}

function getCleanCode(value: string) {
    const rawValue = value.trim()

    if (!rawValue) return ""

    try {
        const parsed = JSON.parse(rawValue) as Record<string, unknown>
        const jsonCode =
            parsed.customerCode ??
            parsed.code ??
            parsed.loyaltyCode

        if (typeof jsonCode === "string") {
            return jsonCode.trim().toUpperCase()
        }
    } catch {
    }

    try {
        const url = new URL(rawValue)
        const urlCode =
            url.searchParams.get("customerCode") ??
            url.searchParams.get("code") ??
            url.searchParams.get("loyaltyCode")

        if (urlCode) {
            return urlCode.trim().toUpperCase()
        }
    } catch {
    }

    const matchedCode = rawValue.match(/ALQ-[A-Z0-9-]+/i)

    return (matchedCode?.[0] ?? rawValue)
        .trim()
        .toUpperCase()
}

function getInitials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase()
}

function getErrorMessage(
    error: unknown,
    fallback: string,
) {
    if (axios.isAxiosError(error)) {
        const responseData = error.response
            ?.data as ApiErrorResponse | undefined

        if (responseData?.message) {
            return responseData.message
        }
    }

    if (error instanceof Error && error.message) {
        return error.message
    }

    return fallback
}

function parseAmount(value: string) {
    return Number(value.replace(",", "."))
}

function formatAmount(value: number) {
    return value.toLocaleString("es-BO", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })
}

function formatPoints(value: number) {
    return value.toLocaleString("es-BO", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })
}

function formatDateTime(value?: string | null) {
    if (!value) {
        return "Sin registros"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return new Intl.DateTimeFormat("es-BO", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date)
}

export function OrderScannerPage() {
    const navigate = useNavigate()

    const scannerRef = useRef<Html5Qrcode | null>(
        null,
    )

    const cameraActiveRef = useRef(false)
    const cameraStartingRef = useRef(false)
    const scanProcessingRef = useRef(false)
    const isMountedRef = useRef(true)

    const [code, setCode] = useState("")
    const [amount, setAmount] = useState("50")
    const [sourceReference, setSourceReference] = useState("")
    const [reason, setReason] = useState("")

    const [customer, setCustomer] =
        useState<LoyaltyCustomer | null>(null)

    const [transaction, setTransaction] =
        useState<PointTransaction | null>(null)

    const [settings, setSettings] =
        useState<LoyaltySettings | null>(null)

    const [stats, setStats] =
        useState<ScannerStats>(initialStats)

    const [viewMode, setViewMode] =
        useState<ScannerViewMode>("scanner")

    const [isCameraActive, setIsCameraActive] =
        useState(false)

    const [isCameraStarting, setIsCameraStarting] =
        useState(false)

    const [isSearching, setIsSearching] =
        useState(false)

    const [isSubmitting, setIsSubmitting] =
        useState(false)

    const [cameraError, setCameraError] =
        useState("")

    const [formError, setFormError] = useState("")
    const [statsError, setStatsError] =
        useState("")

    const amountValue = parseAmount(amount)

    const estimatedPoints =
        settings &&
        Number.isFinite(amountValue) &&
        amountValue > 0
            ? amountValue *
              settings.purchasePointsPerCurrencyUnit
            : null

    const loadStats = useCallback(async () => {
        try {
            setStatsError("")

            const response = await getScannerStats()

            if (isMountedRef.current) {
                setStats(response)
            }
        } catch {
            if (isMountedRef.current) {
                setStatsError(
                    "No se pudo cargar el resumen diario.",
                )
            }
        }
    }, [])

    const loadSettings = useCallback(async () => {
        try {
            const response =
                await getLoyaltySettings()

            if (isMountedRef.current) {
                setSettings(response)
            }
        } catch {
            if (isMountedRef.current) {
                setSettings(null)
            }
        }
    }, [])

    const stopScanner = useCallback(async () => {
        const scanner = scannerRef.current

        scannerRef.current = null
        cameraActiveRef.current = false

        if (!scanner) {
            if (isMountedRef.current) {
                setIsCameraActive(false)
            }

            return
        }

        try {
            await scanner.stop()
        } catch {
        }

        try {
            scanner.clear()
        } catch {
        }

        if (isMountedRef.current) {
            setIsCameraActive(false)
        }
    }, [])

    async function findCustomer(value: string) {
        const cleanCode = getCleanCode(value)

        if (!cleanCode) {
            setCustomer(null)
            setFormError(
                "Ingresa el código del cliente.",
            )
            return
        }

        setIsSearching(true)
        setFormError("")

        try {
            const response =
                await getCustomerByCode(cleanCode)

            setCode(response.customerCode)
            setCustomer(response)

            if (!response.isActive) {
                setFormError(
                    "La cuenta del cliente está inactiva y no puede recibir puntos.",
                )
            }
        } catch (error) {
            setCustomer(null)
            setFormError(
                getErrorMessage(
                    error,
                    "No se encontró un cliente con ese código.",
                ),
            )
        } finally {
            setIsSearching(false)
        }
    }

    async function handleSearch() {
        await findCustomer(code)
    }

    async function handleScan(value: string) {
        if (scanProcessingRef.current) {
            return
        }

        scanProcessingRef.current = true

        try {
            const cleanCode = getCleanCode(value)

            setCode(cleanCode)
            await stopScanner()
            await findCustomer(cleanCode)
        } finally {
            scanProcessingRef.current = false
        }
    }

    async function startScanner() {
        if (!window.isSecureContext) {
            setCameraError(
                "La cámara funciona en localhost o en producción con HTTPS.",
            )
            return
        }

        if (
            scannerRef.current ||
            cameraStartingRef.current
        ) {
            return
        }

        setCameraError("")
        cameraStartingRef.current = true
        setIsCameraStarting(true)

        try {
            const cameras =
                await Html5Qrcode.getCameras()

            if (!cameras.length) {
                throw new Error(
                    "No se encontró una cámara disponible.",
                )
            }

            if (!isMountedRef.current) {
                return
            }

            const preferredCamera =
                cameras.find((camera) =>
                    /back|rear|environment|trasera/i.test(
                        camera.label,
                    ),
                ) ?? cameras[0]

            const scanner = new Html5Qrcode(
                qrReaderElementId,
            )

            scannerRef.current = scanner

            await scanner.start(
                preferredCamera.id,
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

            if (isMountedRef.current) {
                setIsCameraActive(true)
            }
        } catch (error) {
            const scanner = scannerRef.current

            scannerRef.current = null
            cameraActiveRef.current = false

            if (scanner) {
                try {
                    scanner.clear()
                } catch {
                }
            }

            if (isMountedRef.current) {
                setIsCameraActive(false)
                setCameraError(
                    getErrorMessage(
                        error,
                        "No se pudo activar la cámara. Revisa los permisos del navegador.",
                    ),
                )
            }
        } finally {
            cameraStartingRef.current = false

            if (isMountedRef.current) {
                setIsCameraStarting(false)
            }
        }
    }

    function changeAmount(difference: number) {
        const currentAmount = Number.isFinite(
            amountValue,
        )
            ? amountValue
            : 0

        const nextAmount = Math.max(
            0,
            Math.round(
                (currentAmount + difference) * 100,
            ) / 100,
        )

        setAmount(String(nextAmount))
        setFormError("")
    }

    async function handleAddPoints() {
        if (!customer) {
            setFormError(
                "Primero busca o escanea un cliente.",
            )
            return
        }

        if (!customer.isActive) {
            setFormError(
                "La cuenta del cliente está inactiva y no puede recibir puntos.",
            )
            return
        }

        if (
            !Number.isFinite(amountValue) ||
            amountValue <= 0
        ) {
            setFormError(
                "Ingresa un monto mayor a cero.",
            )
            return
        }

        if (sourceReference.trim().length > 120) {
            setFormError(
                "La referencia no puede superar los 120 caracteres.",
            )
            return
        }

        if (reason.trim().length > 250) {
            setFormError(
                "El motivo no puede superar los 250 caracteres.",
            )
            return
        }

        setIsSubmitting(true)
        setFormError("")

        try {
            const response =
                await registerPurchasePoints({
                    customerCode:
                        customer.customerCode,
                    purchaseAmount: amountValue,
                    sourceReference:
                        sourceReference.trim() || undefined,
                    reason: reason.trim() || undefined,
                })

            let updatedCustomer: LoyaltyCustomer = {
                ...customer,
                availablePoints:
                    response.availablePointsAfter,
                lifetimePoints:
                    response.lifetimePointsAfter,
                tierCode: response.tierCodeAfter,
                tierName:
                    response.tierCodeAfter ||
                    customer.tierName,
            }

            try {
                updatedCustomer =
                    await getCustomerByCode(
                        response.customerCode,
                    )
            } catch {
            }

            setCustomer(updatedCustomer)
            setTransaction(response)
            setViewMode("success")

            await loadStats()
        } catch (error) {
            setFormError(
                getErrorMessage(
                    error,
                    "Ocurrió un problema al registrar los puntos.",
                ),
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    function handleNewScan() {
        setCode("")
        setAmount("50")
        setSourceReference("")
        setReason("")
        setCustomer(null)
        setTransaction(null)
        setFormError("")
        setCameraError("")
        setViewMode("scanner")
    }

    useEffect(() => {
        isMountedRef.current = true

        void loadStats()
        void loadSettings()

        return () => {
            isMountedRef.current = false
            void stopScanner()
        }
    }, [loadSettings, loadStats, stopScanner])

    if (
        viewMode === "success" &&
        customer &&
        transaction
    ) {
        return (
            <section className="flex min-h-[calc(100vh-2rem)] flex-col gap-6">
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
                                La cuenta del cliente se
                                actualizó correctamente.
                            </p>
                        </div>

                        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        "/app/orders",
                                    )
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

                <ScannerFooter
                    stats={stats}
                    error={statsError}
                />
            </section>
        )
    }

    return (
        <section className="flex min-h-[calc(100vh-2rem)] flex-col gap-6">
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
                            {isCameraStarting
                                ? "Iniciando"
                                : isCameraActive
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

                    <div className="relative mt-5 min-h-[352px] overflow-hidden rounded-xl bg-alquimia-black">
                        <div
                            id={qrReaderElementId}
                            className="min-h-[352px] w-full"
                        />

                        {!isCameraActive ? (
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <div className="flex h-40 w-52 items-center justify-center border-2 border-dashed border-alquimia-white/40 text-xs text-alquimia-white/70">
                                    {isCameraStarting
                                        ? "Iniciando cámara..."
                                        : "Cámara detenida"}
                                </div>
                            </div>
                        ) : null}
                    </div>

                    <p className="mt-4 text-center text-xs text-alquimia-gray">
                        Apunta al código QR del cliente
                    </p>

                    {cameraError ? (
                        <p className="mt-3 text-center text-sm text-alquimia-danger">
                            {cameraError}
                        </p>
                    ) : null}

                    <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                        <button
                            type="button"
                            onClick={() =>
                                void startScanner()
                            }
                            disabled={
                                isCameraActive ||
                                isCameraStarting
                            }
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-4 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Camera className="h-4 w-4" />

                            {isCameraStarting
                                ? "Iniciando..."
                                : "Activar cámara"}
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
                        Si el QR no escanea, ingresa el
                        código del cliente.
                    </p>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                        <label className="block flex-1">
                            <span className="mb-2 block text-xs font-medium text-alquimia-black">
                                Código del cliente
                            </span>

                            <input
                                value={code}
                                onChange={(event) => {
                                    setCode(
                                        event.target.value,
                                    )
                                    setCustomer(null)
                                    setFormError("")
                                }}
                                onKeyDown={(event) => {
                                    if (
                                        event.key === "Enter"
                                    ) {
                                        event.preventDefault()
                                        void handleSearch()
                                    }
                                }}
                                placeholder="ALQ-000001"
                                className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none transition placeholder:text-alquimia-gray focus:border-alquimia-gold"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={() =>
                                void handleSearch()
                            }
                            disabled={isSearching}
                            className="h-11 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60 sm:mt-6"
                        >
                            {isSearching
                                ? "Buscando..."
                                : "Buscar"}
                        </button>
                    </div>

                    {formError ? (
                        <p className="mt-3 text-sm text-alquimia-danger">
                            {formError}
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

                        <div className="flex min-h-12 items-center justify-between rounded-xl bg-alquimia-soft px-2">
                            <button
                                type="button"
                                onClick={() =>
                                    changeAmount(-10)
                                }
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-alquimia-border bg-alquimia-white text-alquimia-black transition hover:border-alquimia-gold"
                            >
                                <Minus className="h-4 w-4" />
                            </button>

                            <label className="flex min-w-0 flex-1 items-center justify-center gap-2 px-3">
                                <span className="text-lg font-semibold text-alquimia-black">
                                    Bs.
                                </span>

                                <input
                                    value={amount}
                                    onChange={(event) => {
                                        setAmount(
                                            event.target
                                                .value,
                                        )
                                        setFormError("")
                                    }}
                                    inputMode="decimal"
                                    aria-label="Monto de la compra"
                                    className="h-10 w-28 bg-transparent text-center text-lg font-semibold text-alquimia-black outline-none"
                                />
                            </label>

                            <button
                                type="button"
                                onClick={() =>
                                    changeAmount(10)
                                }
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-alquimia-border bg-alquimia-white text-alquimia-black transition hover:border-alquimia-gold"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="text-xs text-alquimia-gray">
                                Acceso rápido:
                            </span>

                            {[25, 50, 100].map(
                                (value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => {
                                            setAmount(
                                                String(
                                                    value,
                                                ),
                                            )
                                            setFormError(
                                                "",
                                            )
                                        }}
                                        className="h-7 rounded-full border border-alquimia-border px-3 text-xs text-alquimia-black transition hover:border-alquimia-gold"
                                    >
                                        Bs. {value}
                                    </button>
                                ),
                            )}
                        </div>

                        <div className="mt-5 rounded-xl border border-alquimia-border p-4">
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-sm text-alquimia-gray">
                                    Puntos estimados
                                </span>

                                <strong className="text-lg font-semibold text-alquimia-black">
                                    {estimatedPoints !== null
                                        ? `${formatPoints(
                                              estimatedPoints,
                                          )} pts`
                                        : "Por calcular"}
                                </strong>
                            </div>

                            <p className="mt-2 text-xs text-alquimia-gray">
                                {settings
                                    ? settings.purchasePointsDescription
                                    : "La cantidad final será calculada por el servidor."}
                            </p>
                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-2 block text-xs font-medium text-alquimia-black">
                                    Referencia
                                </span>
                                <input
                                    value={sourceReference}
                                    onChange={(event) => {
                                        setSourceReference(event.target.value)
                                        setFormError("")
                                    }}
                                    maxLength={120}
                                    placeholder="Caja, recibo o sucursal"
                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none transition placeholder:text-alquimia-gray focus:border-alquimia-gold"
                                />
                            </label>

                            <label className="block">
                                <span className="mb-2 block text-xs font-medium text-alquimia-black">
                                    Motivo
                                </span>
                                <input
                                    value={reason}
                                    onChange={(event) => {
                                        setReason(event.target.value)
                                        setFormError("")
                                    }}
                                    maxLength={250}
                                    placeholder="Compra presencial"
                                    className="h-11 w-full rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm text-alquimia-black outline-none transition placeholder:text-alquimia-gray focus:border-alquimia-gold"
                                />
                            </label>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                void handleAddPoints()
                            }
                            disabled={
                                isSubmitting ||
                                !customer ||
                                !customer.isActive ||
                                !Number.isFinite(
                                    amountValue,
                                ) ||
                                amountValue <= 0
                            }
                            className="mt-5 h-11 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting
                                ? "Registrando..."
                                : "Agregar puntos"}
                        </button>
                    </div>
                </section>
            </div>

            <ScannerFooter
                stats={stats}
                error={statsError}
            />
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
                        {getInitials(customer.fullName)}
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-alquimia-black">
                            {customer.fullName}
                        </p>

                        <p className="mt-1 text-xs text-alquimia-gray">
                            {customer.customerCode}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                            <span className="inline-flex rounded-full bg-alquimia-white px-3 py-1 text-xs text-alquimia-gray">
                                {customer.tierName ||
                                    customer.tierCode}
                            </span>

                            {!customer.isActive ? (
                                <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs text-red-700">
                                    Inactivo
                                </span>
                            ) : null}
                        </div>
                    </div>
                </div>

                <div className="text-left sm:text-right">
                    <strong className="block text-2xl font-semibold text-alquimia-black">
                        {customer.availablePoints.toLocaleString(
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

            <div className="mt-6 overflow-hidden rounded-xl border border-alquimia-border">
                <div className="flex justify-between border-b border-alquimia-border px-4 py-3 text-sm">
                    <span className="text-alquimia-gray">
                        Monto de compra
                    </span>

                    <span className="text-alquimia-black">
                        Bs.{" "}
                        {formatAmount(
                            transaction.purchaseAmount,
                        )}
                    </span>
                </div>

                <div className="flex justify-between border-b border-alquimia-border px-4 py-3 text-sm">
                    <span className="text-alquimia-gray">
                        Puntos anteriores
                    </span>

                    <span className="text-alquimia-black">
                        {transaction.availablePointsBefore.toLocaleString(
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
                        {transaction.pointsGranted.toLocaleString(
                            "es-BO",
                        )}{" "}
                        pts
                    </span>
                </div>

                <div className="flex justify-between border-b border-alquimia-border px-4 py-3 text-sm">
                    <span className="text-alquimia-gray">
                        Nivel después de la compra
                    </span>

                    <span className="font-medium text-alquimia-black">
                        {transaction.tierCodeAfter}
                    </span>
                </div>

                <div className="flex justify-between bg-alquimia-soft px-4 py-3 text-sm">
                    <span className="font-medium text-alquimia-black">
                        Nuevo saldo
                    </span>

                    <span className="font-semibold text-alquimia-success">
                        {transaction.availablePointsAfter.toLocaleString(
                            "es-BO",
                        )}{" "}
                        pts
                    </span>
                </div>
            </div>

            <p className="mt-3 text-xs text-alquimia-gray">
                Registrado el{" "}
                {formatDateTime(transaction.occurredAt)}
            </p>
        </section>
    )
}

function ScannerFooter({
    stats,
    error,
}: {
    stats: ScannerStats
    error: string
}) {
    const lastCustomer =
        stats.lastCustomerName ||
        stats.lastCustomerCode ||
        "Sin registros"

    return (
        <footer className="mt-auto grid overflow-hidden border border-alquimia-border bg-alquimia-white sm:grid-cols-3">
            <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-b-0 sm:border-r">
                <p className="text-[11px] text-alquimia-gray">
                    Registros de hoy
                </p>

                <strong className="text-sm font-semibold text-alquimia-black">
                    {error
                        ? "No disponible"
                        : `${stats.scansToday} clientes`}
                </strong>
            </div>

            <div className="border-b border-alquimia-border px-4 py-3 text-center sm:border-b-0 sm:border-r">
                <p className="text-[11px] text-alquimia-gray">
                    Puntos otorgados hoy
                </p>

                <strong className="text-sm font-semibold text-alquimia-black">
                    {error
                        ? "No disponible"
                        : `${stats.pointsGrantedToday.toLocaleString(
                              "es-BO",
                          )} pts`}
                </strong>
            </div>

            <div className="px-4 py-3 text-center">
                <p className="text-[11px] text-alquimia-gray">
                    Último registro
                </p>

                <strong className="block text-sm font-semibold text-alquimia-black">
                    {error ? "No disponible" : lastCustomer}
                </strong>

                {!error && stats.lastScanAt ? (
                    <span className="mt-1 block text-[11px] text-alquimia-gray">
                        {formatDateTime(
                            stats.lastScanAt,
                        )}

                        {stats.lastPointsGranted != null
                            ? ` · +${stats.lastPointsGranted} pts`
                            : ""}
                    </span>
                ) : null}
            </div>
        </footer>
    )
}
