import { Plus } from "lucide-react"
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react"
import { LoyaltyActivityPanel } from "../components/LoyaltyActivityPanel"
import { LoyaltyFilters } from "../components/LoyaltyFilters"
import { LoyaltyLevelPanel } from "../components/LoyaltyLevelPanel"
import { LoyaltyMemberModal } from "../components/LoyaltyMemberModal"
import { LoyaltyMembersTable } from "../components/LoyaltyMembersTable"
import { LoyaltyMessageModal } from "../components/LoyaltyMessageModal"
import { LoyaltyNavigation } from "../components/LoyaltyNavigation"
import { LoyaltyRewardModal } from "../components/LoyaltyRewardModal"
import { LoyaltyRewardsPanel } from "../components/LoyaltyRewardsPanel"
import { LoyaltyStats } from "../components/LoyaltyStats"
import {
    createLoyaltyReward,
    deleteLoyaltyReward,
    getLoyaltyMemberMovements,
    getLoyaltyMembers,
    getLoyaltyRewards,
    getRecentLoyaltyMovements,
    updateLoyaltyMemberStatus,
    updateLoyaltyReward,
} from "../services/loyaltyMockService"
import type {
    LoyaltyLevel,
    LoyaltyMember,
    LoyaltyMessageType,
    LoyaltyMovement,
    LoyaltyReward,
    LoyaltyRewardFormValues,
    LoyaltySection,
    LoyaltyStatus,
} from "../types/loyalty.types"

interface PendingStatusChange {
    member: LoyaltyMember
    status: LoyaltyStatus
}

interface MessageState {
    isOpen: boolean
    type: LoyaltyMessageType
    title: string
    message: string
}

const initialMessageState: MessageState = {
    isOpen: false,
    type: "success",
    title: "",
    message: "",
}

export function LoyaltyPage() {
    const [members, setMembers] = useState<LoyaltyMember[]>(
        [],
    )

    const [rewards, setRewards] = useState<LoyaltyReward[]>(
        [],
    )

    const [recentMovements, setRecentMovements] = useState<
        LoyaltyMovement[]
    >([])

    const [memberMovements, setMemberMovements] = useState<
        LoyaltyMovement[]
    >([])

    const [activeSection, setActiveSection] =
        useState<LoyaltySection>("summary")

    const [search, setSearch] = useState("")
    const [level, setLevel] =
        useState<LoyaltyLevel | "all">("all")

    const [status, setStatus] =
        useState<LoyaltyStatus | "all">("all")

    const [selectedMember, setSelectedMember] =
        useState<LoyaltyMember | null>(null)

    const [selectedReward, setSelectedReward] =
        useState<LoyaltyReward | null>(null)

    const [pendingRewardDelete, setPendingRewardDelete] =
        useState<LoyaltyReward | null>(null)

    const [pendingStatusChange, setPendingStatusChange] =
        useState<PendingStatusChange | null>(null)

    const [isLoading, setIsLoading] = useState(true)

    const [
        isMemberModalOpen,
        setIsMemberModalOpen,
    ] = useState(false)

    const [
        isRewardModalOpen,
        setIsRewardModalOpen,
    ] = useState(false)

    const [messageState, setMessageState] =
        useState<MessageState>(initialMessageState)

    const loadLoyalty = useCallback(async () => {
        try {
            setIsLoading(true)

            const [
                membersResponse,
                rewardsResponse,
                movementsResponse,
            ] = await Promise.all([
                getLoyaltyMembers(),
                getLoyaltyRewards(),
                getRecentLoyaltyMovements(),
            ])

            setMembers(membersResponse)
            setRewards(rewardsResponse)
            setRecentMovements(movementsResponse)
        } catch {
            setMessageState({
                isOpen: true,
                type: "error",
                title: "No se pudo cargar Loyalty",
                message:
                    "Ocurrió un problema al cargar la información. Inténtalo nuevamente.",
            })
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        loadLoyalty()
    }, [loadLoyalty])

    const filteredMembers = useMemo(() => {
        return members.filter((member) => {
            const searchValue = search
                .trim()
                .toLowerCase()

            const matchesSearch =
                !searchValue ||
                member.customerName
                    .toLowerCase()
                    .includes(searchValue) ||
                member.email
                    .toLowerCase()
                    .includes(searchValue) ||
                member.phone.includes(searchValue)

            const matchesLevel =
                level === "all" || member.level === level

            const matchesStatus =
                status === "all" ||
                member.status === status

            return (
                matchesSearch &&
                matchesLevel &&
                matchesStatus
            )
        })
    }, [level, members, search, status])

    const showMessage = useCallback(
        (
            type: Exclude<LoyaltyMessageType, "confirm">,
            title: string,
            message: string,
        ) => {
            setMessageState({
                isOpen: true,
                type,
                title,
                message,
            })
        },
        [],
    )

    const closeMessage = useCallback(() => {
        setMessageState(initialMessageState)
    }, [])

    function handleSectionChange(section: LoyaltySection) {
        setActiveSection(section)
    }

    function openCreateRewardModal() {
        setSelectedReward(null)
        setIsRewardModalOpen(true)
    }

    function openEditRewardModal(reward: LoyaltyReward) {
        setSelectedReward(reward)
        setIsRewardModalOpen(true)
    }

    const closeRewardModal = useCallback(() => {
        setSelectedReward(null)
        setIsRewardModalOpen(false)
    }, [])

    async function openMemberModal(member: LoyaltyMember) {
        try {
            setSelectedMember(member)
            setIsMemberModalOpen(true)

            const movements =
                await getLoyaltyMemberMovements(member.id)

            setMemberMovements(movements)
        } catch {
            setIsMemberModalOpen(false)
            setSelectedMember(null)

            showMessage(
                "error",
                "No se pudo abrir el cliente",
                "Ocurrió un problema al cargar su historial de puntos.",
            )
        }
    }

    const closeMemberModal = useCallback(() => {
        setSelectedMember(null)
        setMemberMovements([])
        setIsMemberModalOpen(false)
    }, [])

    async function handleSubmitReward(
        values: LoyaltyRewardFormValues,
    ) {
        try {
            if (selectedReward) {
                const updatedReward =
                    await updateLoyaltyReward(
                        selectedReward.id,
                        values,
                    )

                setRewards((currentRewards) =>
                    currentRewards.map((reward) =>
                        reward.id === updatedReward.id
                            ? updatedReward
                            : reward,
                    ),
                )

                closeRewardModal()

                showMessage(
                    "success",
                    "Recompensa actualizada",
                    "Los cambios se guardaron correctamente.",
                )

                return
            }

            const createdReward =
                await createLoyaltyReward(values)

            setRewards((currentRewards) => [
                createdReward,
                ...currentRewards,
            ])

            closeRewardModal()

            showMessage(
                "success",
                "Recompensa creada",
                "La nueva recompensa se agregó correctamente.",
            )
        } catch {
            showMessage(
                "error",
                "No se pudo guardar",
                "Ocurrió un problema al guardar la recompensa.",
            )
        }
    }

    function requestDeleteReward(reward: LoyaltyReward) {
        setPendingRewardDelete(reward)

        setMessageState({
            isOpen: true,
            type: "confirm",
            title: "Eliminar recompensa",
            message: `¿Deseas eliminar la recompensa “${reward.name}”? Esta acción no se puede deshacer.`,
        })
    }

    async function confirmDeleteReward() {
        if (!pendingRewardDelete) return

        try {
            await deleteLoyaltyReward(
                pendingRewardDelete.id,
            )

            setRewards((currentRewards) =>
                currentRewards.filter(
                    (reward) =>
                        reward.id !==
                        pendingRewardDelete.id,
                ),
            )

            setPendingRewardDelete(null)

            showMessage(
                "success",
                "Recompensa eliminada",
                "La recompensa se eliminó correctamente.",
            )
        } catch {
            setPendingRewardDelete(null)

            showMessage(
                "error",
                "No se pudo eliminar",
                "Ocurrió un problema al eliminar la recompensa.",
            )
        }
    }

    function requestMemberStatusChange(
        member: LoyaltyMember,
        nextStatus: LoyaltyStatus,
    ) {
        if (member.status === nextStatus) return

        setPendingStatusChange({
            member,
            status: nextStatus,
        })

        setMessageState({
            isOpen: true,
            type: "confirm",
            title: "Cambiar estado del cliente",
            message: `¿Deseas cambiar el estado de ${member.customerName}?`,
        })
    }

    async function confirmMemberStatusChange() {
        if (!pendingStatusChange) return

        try {
            const updatedMember =
                await updateLoyaltyMemberStatus(
                    pendingStatusChange.member,
                    pendingStatusChange.status,
                )

            setMembers((currentMembers) =>
                currentMembers.map((currentMember) =>
                    currentMember.id === updatedMember.id
                        ? updatedMember
                        : currentMember,
                ),
            )

            setPendingStatusChange(null)

            showMessage(
                "success",
                "Estado actualizado",
                "El estado del cliente se actualizó correctamente.",
            )
        } catch {
            setPendingStatusChange(null)

            showMessage(
                "error",
                "No se pudo actualizar",
                "Ocurrió un problema al cambiar el estado del cliente.",
            )
        }
    }

    function closeConfirmation() {
        setPendingRewardDelete(null)
        setPendingStatusChange(null)
        closeMessage()
    }

    function confirmPendingAction() {
        if (pendingRewardDelete) {
            confirmDeleteReward()
            return
        }

        if (pendingStatusChange) {
            confirmMemberStatusChange()
        }
    }

    return (
        <div className="space-y-7">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="mb-3 text-sm text-alquimia-gray">
                        App / Loyalty
                    </p>

                    <h1 className="text-3xl font-semibold tracking-tight text-alquimia-black">
                        Loyalty
                    </h1>

                    <p className="mt-3 max-w-2xl text-sm leading-6 text-alquimia-gray">
                        Administra los clientes, puntos y recompensas
                        del programa de fidelización.
                    </p>
                </div>

                {activeSection === "rewards" ? (
                    <button
                        type="button"
                        onClick={openCreateRewardModal}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-alquimia-black px-5 text-sm font-medium text-alquimia-white shadow-sm transition hover:bg-alquimia-black/90"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Crear recompensa
                    </button>
                ) : null}
            </section>

            <LoyaltyNavigation
                activeSection={activeSection}
                onSectionChange={handleSectionChange}
            />

            {activeSection === "summary" ? (
                <div className="space-y-6">
                    <LoyaltyStats
                        members={members}
                        rewards={rewards}
                    />

                    <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                        <LoyaltyActivityPanel
                            movements={recentMovements}
                        />

                        <LoyaltyLevelPanel
                            members={members}
                        />
                    </section>
                </div>
            ) : null}

            {activeSection === "members" ? (
                <section className="overflow-hidden rounded-2xl border border-alquimia-border bg-alquimia-white shadow-sm">
                    <header className="border-b border-alquimia-border p-5">
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-alquimia-black">
                            Clientes
                        </p>

                        <h2 className="text-xl font-semibold text-alquimia-black">
                            Miembros del programa
                        </h2>

                        <p className="mt-2 text-sm text-alquimia-gray">
                            Consulta los puntos, niveles y estados de
                            los clientes inscritos.
                        </p>
                    </header>

                    <LoyaltyFilters
                        search={search}
                        level={level}
                        status={status}
                        onSearchChange={setSearch}
                        onLevelChange={setLevel}
                        onStatusChange={setStatus}
                    />

                    <LoyaltyMembersTable
                        members={filteredMembers}
                        isLoading={isLoading}
                        onView={openMemberModal}
                        onStatusChange={
                            requestMemberStatusChange
                        }
                    />
                </section>
            ) : null}

            {activeSection === "rewards" ? (
                <div>
                    <div className="mb-5">
                        <p className="text-sm text-alquimia-gray">
                            {rewards.length}{" "}
                            {rewards.length === 1
                                ? "recompensa registrada"
                                : "recompensas registradas"}
                        </p>
                    </div>

                    <LoyaltyRewardsPanel
                        rewards={rewards}
                        onEdit={openEditRewardModal}
                        onDelete={requestDeleteReward}
                    />
                </div>
            ) : null}

            <LoyaltyMemberModal
                isOpen={isMemberModalOpen}
                member={selectedMember}
                movements={memberMovements}
                onClose={closeMemberModal}
            />

            <LoyaltyRewardModal
                isOpen={isRewardModalOpen}
                reward={selectedReward}
                onClose={closeRewardModal}
                onSubmit={handleSubmitReward}
            />

            <LoyaltyMessageModal
                isOpen={messageState.isOpen}
                type={messageState.type}
                title={messageState.title}
                message={messageState.message}
                confirmLabel={
                    pendingRewardDelete
                        ? "Eliminar"
                        : "Cambiar estado"
                }
                onClose={
                    messageState.type === "confirm"
                        ? closeConfirmation
                        : closeMessage
                }
                onConfirm={confirmPendingAction}
            />
        </div>
    )
}