"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Crown, Scissors, Shuffle, Play } from "lucide-react"
import type { Player, Card as PlayingCard } from "@/types/game"
import CardDisplay from "@/components/card-display"
import { createDeck, shuffleDeck } from "@/lib/game-logic"

interface CompleteGameFlowProps {
  players: Player[]
  onGameReady: (dealerIndex: number, dealtCards: PlayingCard[][], remainingDeck: PlayingCard[]) => void
  isVisible: boolean
}

type GameFlowPhase = "ready" | "shuffling" | "dealer-selection" | "reshuffling" | "cutting" | "dealing" | "complete"

export default function CompleteGameFlow({ players, onGameReady, isVisible }: CompleteGameFlowProps) {
  const [phase, setPhase] = useState<GameFlowPhase>("ready")
  const [deck, setDeck] = useState<PlayingCard[]>([])
  const [tableCards, setTableCards] = useState<PlayingCard[]>([])
  const [dealerIndex, setDealerIndex] = useState<number>(-1)
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0)
  const [dealtCards, setDealtCards] = useState<(PlayingCard | null)[]>([])
  const [finalCards, setFinalCards] = useState<PlayingCard[][]>([])
  const [cutPosition, setCutPosition] = useState<number>(0)
  const [showCutAnimation, setShowCutAnimation] = useState(false)
  const [dealingAnimation, setDealingAnimation] = useState<{ playerIndex: number; cardIndex: number } | null>(null)

  useEffect(() => {
    if (isVisible) {
      const newDeck = createDeck()
      setDeck(newDeck)
      setTableCards(newDeck)
      setPhase("ready")
      setDealerIndex(-1)
      setFinalCards([])
      setDealtCards([])
    }
  }, [isVisible])

  const startShuffling = () => {
    setPhase("shuffling")

    setTimeout(() => {
      const shuffled = shuffleDeck([...deck])
      setDeck(shuffled)
      setTableCards(shuffled)

      setTimeout(() => {
        setPhase("dealer-selection")
        startDealerSelection()
      }, 1000)
    }, 700)
  }

  const startDealerSelection = () => {
    setDealtCards(new Array(players.length).fill(null))
    setCurrentPlayerIndex(0)
    dealNextCard(0)
  }

  const dealNextCard = (playerIndex: number) => {
    if (playerIndex >= players.length) return

    setTimeout(() => {
      const cardIndex = playerIndex
      const card = deck[cardIndex]

      setTableCards((prev) => prev.filter((_, i) => i !== cardIndex))

      setDealtCards((prev) => {
        const updated = [...prev]
        updated[playerIndex] = card
        return updated
      })

      setCurrentPlayerIndex(playerIndex)

      if (card.rank === "A") {
        setTimeout(() => {
          setDealerIndex(playerIndex)
          setTimeout(() => {
            startReshuffling()
          }, 900)
        }, 700)
      } else {
        setTimeout(() => {
          dealNextCard(playerIndex + 1)
        }, 900)
      }
    }, 500)
  }

  const startReshuffling = () => {
    setPhase("reshuffling")

    setTimeout(() => {
      const remainingCards = deck.slice(players.length)
      const reshuffled = shuffleDeck(remainingCards)
      setDeck(reshuffled)
      setTableCards(reshuffled)

      setTimeout(() => {
        startCuttingPhase()
      }, 800)
    }, 600)
  }

  const startCuttingPhase = () => {
    setPhase("cutting")
    const rightPlayerIndex = (dealerIndex + 1) % players.length
    setCutPosition(Math.max(4, Math.floor(deck.length / 2) + Math.floor(Math.random() * 6) - 3))
    setCurrentPlayerIndex(rightPlayerIndex)
  }

  const performCut = () => {
    setShowCutAnimation(true)

    setTimeout(() => {
      const cutDeck = [...deck.slice(cutPosition), ...deck.slice(0, cutPosition)]
      setDeck(cutDeck)
      setTableCards(cutDeck)

      setTimeout(() => {
        startFinalDealing()
      }, 700)
    }, 700)
  }

  const startFinalDealing = () => {
    setPhase("dealing")

    const startPlayerIndex = (dealerIndex - 1 + players.length) % players.length
    const dealingOrder: number[] = []

    for (let i = 0; i < players.length; i++) {
      dealingOrder.push((startPlayerIndex + i) % players.length)
    }

    const playerCards: PlayingCard[][] = Array(players.length)
      .fill(null)
      .map(() => [])

    let cardIndex = 0
    let dealIndex = 0
    const totalDeals = players.length * 3

    const dealNextCardFinal = () => {
      if (dealIndex >= totalDeals) {
        const remainingDeck = deck.slice(cardIndex)
        setFinalCards(playerCards)
        setTimeout(() => {
          setPhase("complete")
          setTimeout(() => {
            onGameReady(dealerIndex, playerCards, remainingDeck)
          }, 800)
        }, 700)
        return
      }

      const round = Math.floor(dealIndex / players.length)
      const playerInRound = dealIndex % players.length
      const playerIdx = dealingOrder[playerInRound]

      setDealingAnimation({ playerIndex: playerIdx, cardIndex: round })

      if (cardIndex < deck.length) {
        playerCards[playerIdx].push(deck[cardIndex])
        setTableCards((prev) => prev.filter((_, i) => i !== cardIndex))
        cardIndex++
      }

      setTimeout(() => {
        setDealingAnimation(null)
        dealNextCardFinal()
      }, 450)

      dealIndex++
    }

    setTimeout(() => {
      dealNextCardFinal()
    }, 400)
  }

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="bg-slate-900 max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto border-slate-800">
        <CardContent className="p-8">
          <div className="text-center mb-8 text-white">
            <h2 className="text-3xl font-bold mb-4">
              {phase === "ready" && "Pregătirea jocului"}
              {phase === "shuffling" && "Amestecarea cărților"}
              {phase === "dealer-selection" && "Alegerea dealerului"}
              {phase === "reshuffling" && "Amestecarea finală"}
              {phase === "cutting" && "Tăierea cărților"}
              {phase === "dealing" && "Împărțirea cărților"}
              {phase === "complete" && "Jocul poate începe!"}
            </h2>

            <div className="flex justify-center gap-2 mb-4">
              {["ready", "shuffling", "dealer-selection", "reshuffling", "cutting", "dealing", "complete"].map(
                (p, i) => (
                  <div
                    key={p}
                    className={`w-4 h-4 rounded-full ${
                      p === phase
                        ? "bg-amber-400 animate-pulse"
                        : ["ready", "shuffling", "dealer-selection", "reshuffling", "cutting", "dealing", "complete"].indexOf(phase) >
                            i
                          ? "bg-amber-400"
                          : "bg-slate-700"
                    }`}
                  />
                ),
              )}
            </div>

            <p className="text-slate-300">
              {phase === "ready" && "Apasă pentru a începe jocul SEKA"}
              {phase === "shuffling" && "Cărțile se amestecă pe mijlocul mesei..."}
              {phase === "dealer-selection" && "Se împarte câte o carte pentru a găsi As-ul..."}
              {phase === "reshuffling" && "Cărțile se amestecă din nou..."}
              {phase === "cutting" && `${players[(dealerIndex + 1) % players.length]?.name} trebuie să taie pachetul...`}
              {phase === "dealing" && `${players[dealerIndex]?.name} împarte câte 3 cărți fiecăruia...`}
              {phase === "complete" && "Toate cărțile au fost împărțite corect!"}
            </p>
          </div>

          <div className="mb-8">
            <div className="text-center mb-4">
              <Badge variant="outline" className="text-white border-slate-700">
                Cărți pe masă: {tableCards.length}
              </Badge>
            </div>

            <div className="flex justify-center mb-6">
              <div className="relative w-32 h-20">
                {tableCards.slice(0, 8).map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-16 h-24 bg-gradient-to-br from-blue-600 to-blue-800 rounded border-2 border-white/20"
                    style={{
                      left: i * 2,
                      top: i * 1,
                      zIndex: i,
                    }}
                    animate={
                      phase === "shuffling" || phase === "reshuffling"
                        ? {
                            x: [0, 10, -10, 0],
                            y: [0, -5, 5, 0],
                            rotate: [0, 2, -2, 0],
                          }
                        : {}
                    }
                    transition={{
                      duration: 0.8,
                      repeat: phase === "shuffling" || phase === "reshuffling" ? Number.POSITIVE_INFINITY : 0,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {phase === "ready" && (
            <div className="text-center">
              <Button onClick={startShuffling} size="lg" className="bg-amber-500 hover:bg-amber-400 text-black px-8 py-4">
                <Shuffle className="h-5 w-5 mr-2" />
                Începe jocul SEKA
              </Button>
            </div>
          )}

          {phase === "dealer-selection" && (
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
                const isDealer = dealerIndex === index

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
                            ? "border-amber-400 animate-pulse"
                            : isDealer
                              ? "border-yellow-400"
                              : "border-slate-700"
                        }`}
                      >
                        <img
                          src={player.avatar || "/placeholder.svg"}
                          alt={player.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-sm font-semibold text-white">{player.name}</p>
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
                      </AnimatePresence>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {phase === "cutting" && (
            <div className="text-center">
              <div className="mb-6">
                <Badge variant="outline" className="text-lg px-4 py-2 text-white border-slate-700">
                  <Scissors className="h-4 w-4 mr-2" />
                  {players[(dealerIndex + 1) % players.length]?.name} taie pachetul
                </Badge>
              </div>

              <div className="flex justify-center items-center gap-4 mb-6">
                <motion.div
                  className="w-20 h-28 bg-gradient-to-br from-blue-600 to-blue-800 rounded border-2 border-white/20"
                  animate={showCutAnimation ? { x: -30 } : {}}
                  transition={{ duration: 0.5 }}
                />
                <motion.div
                  className="w-20 h-28 bg-gradient-to-br from-blue-700 to-blue-900 rounded border-2 border-white/20"
                  animate={showCutAnimation ? { x: 30 } : {}}
                  transition={{ duration: 0.5 }}
                />
              </div>

              {!showCutAnimation && (
                <Button onClick={performCut} variant="outline" size="lg" className="px-6 py-3 bg-transparent text-white">
                  <Scissors className="h-4 w-4 mr-2" />
                  Taie cărțile
                </Button>
              )}
            </div>
          )}

          {phase === "dealing" && (
            <div className="text-center">
              <div className="mb-6">
                <Badge variant="outline" className="text-lg px-4 py-2 text-white border-slate-700">
                  <Crown className="h-4 w-4 mr-2" />
                  {players[dealerIndex]?.name} împarte cărțile
                </Badge>
              </div>

              <p className="text-slate-300 mb-4">
                Primul care primește cărți: {players[(dealerIndex - 1 + players.length) % players.length]?.name} (stânga
                dealerului)
              </p>

              {dealingAnimation && (
                <div className="mb-4">
                  <motion.div initial={{ scale: 0, y: -20 }} animate={{ scale: 1, y: 0 }} className="inline-block">
                    <Badge variant="secondary" className="bg-amber-500/20 text-amber-100 border-amber-400/30">
                      Carte #{dealingAnimation.cardIndex + 1} → {players[dealingAnimation.playerIndex]?.name}
                    </Badge>
                  </motion.div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                {[1, 2, 3].map((round) => (
                  <div key={round} className="text-center">
                    <div className="text-sm text-slate-300 mb-2">Runda {round}</div>
                    <div className="w-12 h-16 bg-gradient-to-br from-green-600 to-green-800 rounded border mx-auto" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {phase === "complete" && (
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-green-500 text-white px-8 py-4 rounded-full font-bold shadow-lg inline-block mb-6"
              >
                ✓ Jocul SEKA poate începe!
              </motion.div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6 text-white">
                {players.map((player, index) => (
                  <div key={player.id} className="text-center">
                    <div className="text-sm font-semibold mb-2">{player.name}</div>
                    <div className="text-xs text-slate-400">
                      {index === dealerIndex ? "Dealer" : `${finalCards[index]?.length || 0} cărți`}
                    </div>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => onGameReady(dealerIndex, finalCards, deck.slice(players.length * 3))}
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Play className="h-4 w-4 mr-2" />
                Începe jocul
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
