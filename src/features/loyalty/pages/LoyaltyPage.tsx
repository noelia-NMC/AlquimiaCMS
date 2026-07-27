import { QrCode, RefreshCw, Users } from "lucide-react"
import { useNavigate } from "react-router"
import { LoyaltyMessageModal } from "../components/LoyaltyMessageModal"
import { LoyaltyNavigation } from "../components/LoyaltyNavigation"
import { LoyaltySettingsPanel } from "../components/LoyaltySettingsPanel"
import { LoyaltySummary } from "../components/LoyaltySummary"
import { LoyaltyTiersPanel } from "../components/LoyaltyTiersPanel"
import { useLoyaltyManagement } from "../hooks/useLoyaltyManagement"

export function LoyaltyPage() {
    const navigate = useNavigate()
    const loyalty = useLoyaltyManagement()

    return (
        <div className="space-y-7 overflow-hidden">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="mb-3 text-sm text-alquimia-gray">
                        Alquimia CMS / App
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight text-alquimia-black">
                        Loyalty
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-alquimia-gray">
                        Administra la ganancia de puntos, el canje y los cuatro niveles del programa de fidelidad.
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => navigate("/app/customers")}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-alquimia-border bg-alquimia-white px-4 text-sm font-medium text-alquimia-black transition hover:bg-alquimia-soft"
                    >
                        <Users className="h-4 w-4" />
                        Ver clientes
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/app/orders/scanner")}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white transition hover:bg-alquimia-black/90"
                    >
                        <QrCode className="h-4 w-4" />
                        Registrar compra
                    </button>
                </div>
            </section>

            <div className="flex items-end justify-between gap-4">
                <LoyaltyNavigation
                    activeSection={loyalty.activeSection}
                    onSectionChange={loyalty.setActiveSection}
                />
                <button
                    type="button"
                    onClick={() => void loyalty.loadLoyalty()}
                    disabled={loyalty.isBusy}
                    aria-label="Actualizar Loyalty"
                    title="Actualizar toda la información"
                    className="mb-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-alquimia-border bg-alquimia-white text-alquimia-black transition hover:bg-alquimia-soft disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${
                            loyalty.isRefreshing ? "animate-spin" : ""
                        }`}
                    />
                </button>
            </div>

            {loyalty.activeSection === "summary" ? (
                <LoyaltySummary
                    totalCustomers={loyalty.totalCustomers}
                    tierCounts={loyalty.tierCounts}
                    tiers={loyalty.tiers}
                    settings={loyalty.settings}
                    todaySummary={loyalty.todaySummary}
                    isLoading={loyalty.loading.summary}
                    error={loyalty.errors.summary}
                    onRetry={() => void loyalty.loadSummary()}
                    onOpenCustomers={() => navigate("/app/customers")}
                    onOpenScanner={() =>
                        navigate("/app/orders/scanner")
                    }
                    onOpenTiers={() =>
                        loyalty.setActiveSection("tiers")
                    }
                    onOpenSettings={() =>
                        loyalty.setActiveSection("settings")
                    }
                />
            ) : null}

            {loyalty.activeSection === "tiers" ? (
                <LoyaltyTiersPanel
                    tiers={loyalty.tiers}
                    isLoading={loyalty.loading.tiers}
                    savingTierId={loyalty.savingTierId}
                    isRecalculating={loyalty.isRecalculating}
                    error={loyalty.errors.tiers}
                    onRetry={() => void loyalty.loadTiers()}
                    onSave={(tier, payload) =>
                        void loyalty.saveTier(tier, payload)
                    }
                    onRecalculate={loyalty.requestRecalculation}
                />
            ) : null}

            {loyalty.activeSection === "settings" ? (
                <LoyaltySettingsPanel
                    settings={loyalty.settings}
                    isLoading={loyalty.loading.settings}
                    isSaving={loyalty.isSavingSettings}
                    error={loyalty.errors.settings}
                    onRetry={() => void loyalty.loadSettings()}
                    onSave={(payload) =>
                        void loyalty.saveSettings(payload)
                    }
                />
            ) : null}

            <LoyaltyMessageModal
                isOpen={loyalty.messageState.isOpen}
                type={loyalty.messageState.type}
                title={loyalty.messageState.title}
                message={loyalty.messageState.message}
                confirmLabel="Recalcular"
                onClose={loyalty.closeMessage}
                onConfirm={loyalty.confirmMessage}
            />
        </div>
    )
}
