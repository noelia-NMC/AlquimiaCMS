import { cn } from "../../lib/utils"

import alquimiaLogoGold from "../../assets/logos/alquimia-logo-gold.svg"
import alquimiaLogoBlack from "../../assets/logos/alquimia-logo-black.svg"
import alquimiaSymbolGold from "../../assets/logos/alquimia-symbol-gold.svg"
import alquimiaSymbolBlack from "../../assets/logos/alquimia-symbol-black.svg"

type BrandLogoVariant = "full" | "symbol"
type BrandLogoTone = "gold" | "black"

interface BrandLogoProps {
    variant?: BrandLogoVariant
    tone?: BrandLogoTone
    className?: string
    alt?: string
}

const logoByVariantAndTone: Record<BrandLogoVariant, Record<BrandLogoTone, string>> = {
    full: {
        gold: alquimiaLogoGold,
        black: alquimiaLogoBlack,
    },
    symbol: {
        gold: alquimiaSymbolGold,
        black: alquimiaSymbolBlack,
    },
}

export function BrandLogo({
    variant = "full",
    tone = "gold",
    className,
    alt = "Alquimia Specialty Coffee Shop",
}: BrandLogoProps) {
    return (
        <img
            src={logoByVariantAndTone[variant][tone]}
            alt={alt}
            className={cn("block h-auto select-none", className)}
            draggable={false}
        />
    )
}