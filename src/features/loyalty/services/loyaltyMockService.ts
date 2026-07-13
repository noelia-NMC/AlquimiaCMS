import {
    loyaltyMembersMock,
    loyaltyMovementsMock,
    loyaltyRewardsMock,
} from "../data/loyaltyMock"
import type {
    LoyaltyMember,
    LoyaltyReward,
    LoyaltyRewardFormValues,
    LoyaltyStatus,
} from "../types/loyalty.types"

const MEMBERS_STORAGE_KEY = "alquimia_loyalty_members"
const REWARDS_STORAGE_KEY = "alquimia_loyalty_rewards"

function readStorage<T>(key: string, fallbackValue: T): T {
    const storedValue = window.localStorage.getItem(key)

    if (!storedValue) {
        return structuredClone(fallbackValue)
    }

    try {
        return JSON.parse(storedValue) as T
    } catch {
        window.localStorage.removeItem(key)
        return structuredClone(fallbackValue)
    }
}

function writeStorage<T>(key: string, value: T) {
    window.localStorage.setItem(key, JSON.stringify(value))
}

export async function getLoyaltyMembers() {
    return readStorage<LoyaltyMember[]>(
        MEMBERS_STORAGE_KEY,
        loyaltyMembersMock,
    )
}

export async function getLoyaltyRewards() {
    return readStorage<LoyaltyReward[]>(
        REWARDS_STORAGE_KEY,
        loyaltyRewardsMock,
    )
}

export async function getLoyaltyMemberMovements(memberId: string) {
    return structuredClone(
        loyaltyMovementsMock.filter(
            (movement) => movement.memberId === memberId,
        ),
    )
}

export async function getRecentLoyaltyMovements() {
    return structuredClone(loyaltyMovementsMock.slice(0, 5))
}

export async function createLoyaltyReward(
    values: LoyaltyRewardFormValues,
) {
    const currentRewards = await getLoyaltyRewards()

    const reward: LoyaltyReward = {
        id: crypto.randomUUID(),
        name: values.name.trim(),
        description: values.description.trim(),
        pointsRequired: Number(values.pointsRequired),
        status: values.status,
    }

    writeStorage(REWARDS_STORAGE_KEY, [reward, ...currentRewards])

    return reward
}

export async function updateLoyaltyReward(
    rewardId: string,
    values: LoyaltyRewardFormValues,
) {
    const currentRewards = await getLoyaltyRewards()

    const reward: LoyaltyReward = {
        id: rewardId,
        name: values.name.trim(),
        description: values.description.trim(),
        pointsRequired: Number(values.pointsRequired),
        status: values.status,
    }

    const updatedRewards = currentRewards.map((currentReward) =>
        currentReward.id === rewardId ? reward : currentReward,
    )

    writeStorage(REWARDS_STORAGE_KEY, updatedRewards)

    return reward
}

export async function deleteLoyaltyReward(rewardId: string) {
    const currentRewards = await getLoyaltyRewards()

    const updatedRewards = currentRewards.filter(
        (reward) => reward.id !== rewardId,
    )

    writeStorage(REWARDS_STORAGE_KEY, updatedRewards)

    return rewardId
}

export async function updateLoyaltyMemberStatus(
    member: LoyaltyMember,
    status: LoyaltyStatus,
) {
    const currentMembers = await getLoyaltyMembers()

    const updatedMember: LoyaltyMember = {
        ...member,
        status,
    }

    const updatedMembers = currentMembers.map((currentMember) =>
        currentMember.id === member.id
            ? updatedMember
            : currentMember,
    )

    writeStorage(MEMBERS_STORAGE_KEY, updatedMembers)

    return updatedMember
}

export async function resetLoyaltyMockData() {
    window.localStorage.removeItem(MEMBERS_STORAGE_KEY)
    window.localStorage.removeItem(REWARDS_STORAGE_KEY)

    return {
        members: structuredClone(loyaltyMembersMock),
        rewards: structuredClone(loyaltyRewardsMock),
    }
}