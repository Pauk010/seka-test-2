"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import type { Card, Player, Rank, Suit } from "@/types/game"
import { shuffleDeck, createSekaDeck } from "@/lib/game-logic"

interface SuperAdminPanelProps {
  players: Player[]
  onPlayersUpdate: (players: Player[]) => void
  onDeckUpdate?: (deck: Card[]) => void
  tableId?: string
}

const ranks: Rank[] = ["A", "K", "Q", "J", "10", "Joker"]
const suits: Suit[] = ["spades", "hearts", "diamonds", "clubs", "joker"]

export default function SuperAdminPanel({ players, onPlayersUpdate, onDeckUpdate, tableId }: SuperAdminPanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [revealAll, setRevealAll] = useState(true)
  const [savingForced, setSavingForced] = useState(false)

  const updateCard = (playerIndex: number, cardIndex: number, suit: Suit, rank: Rank) => {
    const updatedPlayers = players.map((p, idx) => {
      if (idx !== playerIndex) return p
      const cards = [...p.cards]
      const cardId = `${rank}-${suit}-${cardIndex}-${p.id}`
      cards[cardIndex] = { suit, rank, id: cardId }
      return { ...p, cards }
    })
    onPlayersUpdate(updatedPlayers)
  }

  const randomizeDeck = () => {
    const deck = shuffleDeck(createSekaDeck())
    onDeckUpdate?.(deck)
  }

  const clearHands = () => {
    const updatedPlayers = players.map((p) => ({ ...p, cards: [] }))
    onPlayersUpdate(updatedPlayers)
  }

  const persistForcedHands = async () => {
    if (!tableId) return
    setSavingForced(true)
    const forcedHands: Record<string, Card[]> = {}
    players.forEach((p) => {
      if (p.cards?.length === 3) forcedHands[p.id] = p.cards
    })
    try {
      await fetch(`/api/tables/${tableId}/force-cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forcedHands }),
      })
    } catch (err) {
      console.error(err)
    } finally {
      setSavingForced(false)
    }
  }

  const startRound = async () => {
    if (!tableId) return
    await fetch(`/api/tables/${tableId}/start`, { method: "POST" })
    setIsOpen(false)
  }

  const resetRound = async () => {
    if (!tableId) return
    await fetch(`/api/tables/${tableId}/reset-round`, { method: "POST" })
    clearHands()
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="bg-red-500/20 text-red-100 border-red-400/40 hover:bg-red-500/30">
          Super Admin
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-5xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            Panou Super Admin
            <Badge variant="destructive">Privat</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={randomizeDeck}>
              Reamestecă pachetul
            </Button>
            <Button size="sm" variant="outline" onClick={clearHands}>
              Golește mâinile
            </Button>
            {tableId && (
              <Button size="sm" variant="outline" onClick={resetRound}>
                Reset rundă
              </Button>
            )}
          </div>
          <Button
            size="sm"
            variant={revealAll ? "default" : "outline"}
            onClick={() => setRevealAll((prev) => !prev)}
            className={revealAll ? "bg-emerald-500 text-black hover:bg-emerald-400" : ""}
          >
            {revealAll ? "Ascunde cărțile" : "Arată toate cărțile"}
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {players.map((player, pIndex) => (
            <div key={player.id} className="border rounded-lg p-4 bg-slate-900/70 border-slate-700">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-white">{player.name}</p>
                  <p className="text-xs text-slate-400">ID: {player.id}</p>
                </div>
                {player.isDealer && <Badge className="bg-yellow-500 text-yellow-900">Dealer</Badge>}
              </div>

              <div className="space-y-3">
                {[0, 1, 2].map((cardIdx) => {
                  const card = player.cards[cardIdx]
                  return (
                    <div key={cardIdx} className="grid grid-cols-5 gap-2 items-center">
                      <Label className="col-span-1 text-xs text-slate-300">Card {cardIdx + 1}</Label>
                      <Select
                        value={card?.rank}
                        onValueChange={(value) => updateCard(pIndex, cardIdx, card?.suit || "spades", value as Rank)}
                      >
                        <SelectTrigger className="col-span-2">
                          <SelectValue placeholder="Rank" />
                        </SelectTrigger>
                        <SelectContent>
                          {ranks.map((r) => (
                            <SelectItem key={r} value={r}>
                              {r}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Select
                        value={card?.suit}
                        onValueChange={(value) => updateCard(pIndex, cardIdx, value as Suit, card?.rank || "10")}
                      >
                        <SelectTrigger className="col-span-2">
                          <SelectValue placeholder="Suit" />
                        </SelectTrigger>
                        <SelectContent>
                          {suits.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )
                })}
              </div>

              {revealAll && player.cards.length > 0 && (
                <div className="mt-3 flex gap-2">
                  {player.cards.map((card, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {card.rank} {card.suit}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {tableId && (
          <div className="flex justify-between items-center mt-4">
            <Button
              variant="outline"
              onClick={persistForcedHands}
              disabled={savingForced}
              className="bg-slate-900 text-white border-slate-700"
            >
              {savingForced ? "Se salvează..." : "Salvează cărțile pentru runda următoare"}
            </Button>
            <Button onClick={startRound} className="bg-amber-500 text-black hover:bg-amber-400">
              Pornește runda
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
