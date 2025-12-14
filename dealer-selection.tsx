"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown } from "lucide-react"
import type { Player, Card as PlayingCard } from "@/types/game"
import CardDisplay from "@/components/card-display"

interface DealerSelectionProps {
  players: Player[]
  onDealerSelected: (dealerIndex: number) => void
  isVisible: boolean
}

export default function DealerSelection({ players, onDealerSelected, isVisible }: DealerSelectionProps) {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0)
  const [dealtCards, setDealtCards] = useState<(PlayingCard | null)[]>([])
  const [dealerFound, setDealerFound] = useState<number | null>(null)
  const [isDealing, setIsDealing] = useState(false)

  useEffect(() => {
    if (isVisible && !isDealing) {
      startDealerSelection()
    }
  }, [isVisible])

  const startDealerSelection = () => {
    setIsDealing(true)
    setDealtCards(new Array(players.length).fill(null))
    setCurrentPlayerIndex(0)
    setDealerFound(null)

    dealNextCard(0)
  }

  const dealNextCard = (playerIndex: number) => {
    if (playerIndex >= players.length) return

    setTimeout(() => {
      const suits = ["spades", "hearts", "diamonds", "clubs"] as const
      const ranks = ["A", "K", "Q", "J", "10"] as const

      const isAce = Math.random() < 0.2
      const rank = isAce ? "A" : ranks[Math.floor(Math.random() * (ranks.length - 1)) + 1]
      const suit = suits[Math.floor(Math.random() * suits.length)]

      const newCard: PlayingCard = { suit, rank, id: `dealer-${playerIndex}-${Date.now()}` }

      setDealtCards((prev) => {
        const updated = [...prev]
        updated[playerIndex] = newCard
        return updated
      })

      setCurrentPlayerIndex(playerIndex)

      if (rank === "A") {
        setTimeout(() => {
          setDealerFound(playerIndex)
          setTimeout(() => {
            onDealerSelected(playerIndex)
          }, 1500)
        }, 800)
      } else {
        setTimeout(() => {
          dealNextCard(playerIndex + 1)
        }, 900)
      }
    }, 500)
  }

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="bg-card max-w-4xl w-full mx-4">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-card-foreground mb-2">Alegerea Dealerului</h2>
            <p className="text-muted-foreground">Se imparte cate o carte. Primul As devine dealer.</p>
          </div>

          <div className="relative h-96 mb-8">
            {players.map((player, index) => {
              const angle = (index * 360) / players.length
              const radius = 140
              const centerX = 50
              const centerY = 50

              const x = centerX + radius * Math.cos((angle - 90) * (Math.PI / 180))
              const y = centerY + radius * Math.sin((angle - 90) * (Math.PI / 180))

              const isCurrentPlayer = index === currentPlayerIndex
              const hasCard = dealtCards[index] !== null
              const isDealer = dealerFound === index

              return (
                <div
                  key={player.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <div className="text-center mb-4">
                    <div
                      className={`w-16 h-16 rounded-full border-4 overflow-hidden mx-auto mb-2 ${
                        isCurrentPlayer
                          ? "border-secondary animate-pulse"
                          : isDealer
                            ? "border-yellow-400"
                            : "border-border"
                      }`}
                    >
                      <img
                        src={player.avatar || "/placeholder.svg"}
                        alt={player.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-sm font-semibold text-card-foreground">{player.name}</p>
                    {isDealer && (
                      <Badge variant="default" className="bg-yellow-400 text-yellow-900 mt-1">
                        <Crown className="h-3 w-3 mr-1" />
                        Dealer
                      </Badge>
                    )}
                  </div>

                  <div className="flex justify-center">
                    <AnimatePresence>
                      {hasCard && dealtCards[index] && (
                        <motion.div
                          initial={{ scale: 0, rotate: 180, y: -50 }}
                          animate={{ scale: 1, rotate: 0, y: 0 }}
                          className={`${isDealer ? "ring-4 ring-yellow-400" : ""}`}
                        >
                          <CardDisplay
                            card={dealtCards[index]!}
                            size="sm"
                            className={dealtCards[index]!.rank === "A" ? "animate-pulse" : ""}
                          />
                        </motion.div>
                      )}
                      {isCurrentPlayer && !hasCard && (
                        <motion.div
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 0.5, repeat: Number.POSITIVE_INFINITY }}
                          className="w-12 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded border-2 border-white/20 flex items-center justify-center"
                        >
                          <div className="text-white text-xs">?</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )
            })}

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                {dealerFound !== null ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="bg-yellow-400 text-yellow-900 px-6 py-3 rounded-full font-bold shadow-lg"
                  >
                    <Crown className="h-5 w-5 inline mr-2" />
                    {players[dealerFound].name} este Dealer!
                  </motion.div>
                ) : (
                  <div className="text-muted-foreground text-lg">
                    {isDealing ? `Se imparte la ${players[currentPlayerIndex]?.name}...` : "Se pregateste amestecarea..."}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-2">
            {players.map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full ${
                  dealtCards[index] !== null
                    ? "bg-secondary"
                    : index === currentPlayerIndex
                      ? "bg-secondary/50 animate-pulse"
                      : "bg-muted"
                }`}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
