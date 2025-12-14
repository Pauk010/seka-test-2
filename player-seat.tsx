"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Crown, User } from "lucide-react"
import type { Player } from "@/types/game"
import CardDisplay from "@/components/card-display"
import { evaluateSekaHand } from "@/lib/game-logic"

interface PlayerSeatProps {
  player: Player
  position: { x: number; y: number; angle: number }
  isCurrentPlayer: boolean
  gamePhase: string
  showHandValues?: boolean
  animationsEnabled?: boolean
  revealCards?: boolean
}

export default function PlayerSeat({
  player,
  position,
  isCurrentPlayer,
  gamePhase,
  showHandValues = true,
  animationsEnabled = true,
  revealCards = false,
}: PlayerSeatProps) {
  const handResult = player.cards.length === 3 ? evaluateSekaHand(player.cards) : null
  const isRamka = handResult?.combination.startsWith("ramka_") || false
  const isSpecialHand =
    handResult &&
    ["ramka_5", "ramka_4", "ramka_3", "ramka_2", "ramka_1", "31_bile", "joker_special"].includes(handResult.combination)

  return (
    <div
      className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
      }}
    >
      <div className="relative">
        <div className="w-20 h-16 bg-gradient-to-b from-amber-700 to-amber-800 rounded-lg border-2 border-amber-600 shadow-lg mb-2">
          <div className="w-full h-3 bg-gradient-to-b from-amber-600 to-amber-700 rounded-t-lg" />
        </div>

        <Card
          className={`w-32 bg-slate-900/90 border-2 text-white transition-all duration-300 ${
            isCurrentPlayer ? "border-amber-400 shadow-lg scale-110" : "border-slate-700"
          } ${animationsEnabled ? "transition-all duration-300" : ""}`}
        >
          <CardContent className="p-2 text-center">
            <div className="relative mb-2">
              <Avatar className="w-12 h-12 mx-auto border-2 border-slate-700">
                <AvatarImage src={player.avatar || "/placeholder.svg"} alt={player.name} />
                <AvatarFallback className="bg-slate-800 text-slate-400">
                  <User className="h-6 w-6" />
                </AvatarFallback>
              </Avatar>

              {player.isDealer && <Crown className="absolute -top-1 -right-1 h-4 w-4 text-yellow-400" />}
            </div>

            <p className="text-xs font-semibold text-white truncate mb-1">{player.name}</p>

            <Badge variant="outline" className="text-xs bg-amber-500/10 text-amber-100 border-amber-400/40 mb-1">
              {player.chips}
            </Badge>

            {showHandValues && handResult && (
              <div className="mb-1">
                <Badge
                  variant={isSpecialHand ? "default" : "secondary"}
                  className={`text-xs ${
                    isRamka
                      ? "bg-gradient-to-r from-yellow-400 to-yellow-600 text-yellow-900"
                      : isSpecialHand
                        ? "bg-green-500 text-green-900"
                        : "bg-slate-700 text-white"
                  } ${animationsEnabled && isSpecialHand ? "animate-pulse" : ""}`}
                >
                  {handResult.description}
                </Badge>
              </div>
            )}

            {isCurrentPlayer && gamePhase === "betting" && (
              <div className="mb-1">
                <Badge variant="secondary" className="text-xs bg-amber-500/20 text-amber-100 border-amber-400/30">
                  Rândul tău
                </Badge>
              </div>
            )}

            {player.cards.length > 0 && (
              <div className="flex justify-center gap-1 mt-1">
                {player.cards.map((card, cardIndex) => (
                  <CardDisplay
                    key={`${card.id}-${cardIndex}`}
                    card={card}
                    size="sm"
                    isHidden={!revealCards}
                    className={`shadow-sm ${animationsEnabled ? "transition-transform hover:scale-105" : ""}`}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {isCurrentPlayer && animationsEnabled && (
          <div className="absolute inset-0 rounded-lg bg-amber-400/10 animate-pulse -z-10 scale-125" />
        )}

        {isRamka && animationsEnabled && (
          <div className="absolute inset-0 rounded-lg bg-yellow-400/20 animate-pulse -z-10 scale-150" />
        )}

        {isSpecialHand && !isRamka && animationsEnabled && (
          <div className="absolute inset-0 rounded-lg bg-green-400/10 animate-pulse -z-10 scale-150" />
        )}
      </div>
    </div>
  )
}
