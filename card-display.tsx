"use client"

import { Card as UICard } from "@/components/ui/card"
import type { Card } from "@/types/game"
import { getCardSymbol, getCardColor } from "@/lib/game-logic"

interface CardDisplayProps {
  card: Card
  isHidden?: boolean
  size?: "sm" | "md" | "lg"
  className?: string
}

export default function CardDisplay({ card, isHidden = false, size = "md", className = "" }: CardDisplayProps) {
  const symbol = getCardSymbol(card.suit)
  const color = getCardColor(card.suit)

  const sizeClasses = {
    sm: "w-8 h-12 text-xs",
    md: "w-12 h-16 text-sm",
    lg: "w-16 h-24 text-base",
  }

  if (isHidden) {
    return (
      <UICard
        className={`${sizeClasses[size]} ${className} bg-gradient-to-br from-blue-900 to-blue-800 border-2 border-blue-700 flex items-center justify-center`}
      >
        <div className="text-white text-center text-xs">SEKA</div>
      </UICard>
    )
  }

  if (card.rank === "Joker") {
    return (
      <UICard
        className={`${sizeClasses[size]} ${className} bg-gradient-to-br from-purple-600 to-purple-800 border-2 border-yellow-400 flex items-center justify-center shadow-lg`}
      >
        <div className="text-center">
          <div className="text-yellow-300 font-bold text-lg">★</div>
          <div className="text-yellow-200 text-xs font-bold">JOKER</div>
        </div>
      </UICard>
    )
  }

  const colorClass = color === "red" ? "text-red-600" : color === "black" ? "text-black" : "text-purple-600"

  return (
    <UICard
      className={`${sizeClasses[size]} ${className} bg-white border-2 border-gray-300 flex flex-col justify-between p-1 shadow-md`}
    >
      <div className={`${colorClass} font-bold leading-none`}>
        <div className="text-xs">{card.rank}</div>
        <div className="text-xs">{symbol}</div>
      </div>

      <div className={`${colorClass} text-center flex-1 flex items-center justify-center`}>
        <span className="text-lg">{symbol}</span>
      </div>

      <div className={`${colorClass} font-bold leading-none self-end rotate-180`}>
        <div className="text-xs">{card.rank}</div>
        <div className="text-xs">{symbol}</div>
      </div>
    </UICard>
  )
}
