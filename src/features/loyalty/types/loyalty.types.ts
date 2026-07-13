export type LoyaltyStatus = "active" | "inactive" | "blocked"

export type LoyaltyLevel = "Bronze" | "Silver" | "Gold"

export type LoyaltyRewardStatus = "active" | "draft" | "expired"

export type LoyaltyMovementType = "earned" | "redeemed" | "adjustment"

export type LoyaltySection = "summary" | "members" | "rewards"

export type LoyaltyMessageType = "success" | "error" | "confirm"

export interface LoyaltyMovement {
    id: string
    memberId: string
    type: LoyaltyMovementType
    description: string
    points: number
    date: string
}

export interface LoyaltyMember {
    id: string
    customerName: string
    email: string
    phone: string
    level: LoyaltyLevel
    points: number
    totalEarnedPoints: number
    redeemedPoints: number
    joinedAt: string
    lastMovement: string
    status: LoyaltyStatus
}

export interface LoyaltyReward {
    id: string
    name: string
    description: string
    pointsRequired: number
    status: LoyaltyRewardStatus
}

export interface LoyaltyRewardFormValues {
    name: string
    description: string
    pointsRequired: string
    status: LoyaltyRewardStatus
}

export interface LoyaltyRewardFormErrors {
    name?: string
    description?: string
    pointsRequired?: string
}