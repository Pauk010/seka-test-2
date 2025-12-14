"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Settings, User, Shuffle } from "lucide-react"
import type { Player } from "@/types/game"

interface PlayerSetupModalProps {
  players: Player[]
  onPlayersUpdate: (players: Player[]) => void
  trigger?: React.ReactNode
}

export default function PlayerSetupModal({ players, onPlayersUpdate, trigger }: PlayerSetupModalProps) {
  const [editingPlayers, setEditingPlayers] = useState<Player[]>(players)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setEditingPlayers(players)
  }, [players])

  const updatePlayer = (index: number, updates: Partial<Player>) => {
    const updated = editingPlayers.map((player, i) => (i === index ? { ...player, ...updates } : player))
    setEditingPlayers(updated)
  }

  const generateRandomAvatar = (index: number) => {
    const avatarQueries = [
      "professional poker player",
      "elegant card player",
      "casino player portrait",
      "poker champion",
      "card game expert",
      "casino professional",
    ]
    const randomQuery = avatarQueries[Math.floor(Math.random() * avatarQueries.length)]
    const avatarUrl = `/placeholder.svg?height=60&width=60&query=${randomQuery} ${index + 1}`

    updatePlayer(index, { avatar: avatarUrl })
  }

  const saveChanges = () => {
    onPlayersUpdate(editingPlayers)
    setIsOpen(false)
  }

  const resetToDefaults = () => {
    const defaultPlayers = editingPlayers.map((player, index) => ({
      ...player,
      name: `Jucător ${index + 1}`,
      avatar: `/placeholder.svg?height=60&width=60&query=poker player ${index + 1}`,
    }))
    setEditingPlayers(defaultPlayers)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="bg-slate-900 text-white border-slate-700">
            <Settings className="h-4 w-4 mr-2" />
            Setări jucători
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Configurare jucători
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            {editingPlayers.map((player, index) => (
              <Card key={player.id} className="bg-slate-900 border-slate-800 text-white">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center gap-2">
                      <Avatar className="w-16 h-16 border-2 border-slate-700">
                        <AvatarImage src={player.avatar || "/placeholder.svg"} alt={player.name} />
                        <AvatarFallback className="bg-slate-800 text-slate-400">
                          <User className="h-8 w-8" />
                        </AvatarFallback>
                      </Avatar>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => generateRandomAvatar(index)}
                        className="text-xs bg-slate-800 border-slate-700 text-white"
                      >
                        <Shuffle className="h-3 w-3 mr-1" />
                        Nou avatar
                      </Button>

                      {player.isDealer && (
                        <Badge variant="secondary" className="text-xs bg-amber-500/20 text-amber-100 border-amber-400/40">
                          Dealer
                        </Badge>
                      )}
                    </div>

                    <div className="flex-1 space-y-3">
                      <div>
                        <Label htmlFor={`player-${index}-name`} className="text-sm font-medium">
                          Nume jucător
                        </Label>
                        <Input
                          id={`player-${index}-name`}
                          value={player.name}
                          onChange={(e) => updatePlayer(index, { name: e.target.value })}
                          placeholder={`Jucător ${index + 1}`}
                          className="mt-1 bg-slate-800 border-slate-700 text-white"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`player-${index}-chips`} className="text-sm font-medium">
                          Chips inițiali
                        </Label>
                        <Input
                          id={`player-${index}-chips`}
                          type="number"
                          value={player.chips}
                          onChange={(e) => updatePlayer(index, { chips: Number.parseInt(e.target.value) || 1000 })}
                          min="100"
                          max="10000"
                          step="100"
                          className="mt-1 bg-slate-800 border-slate-700 text-white"
                        />
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <span>Poziția: {index + 1}</span>
                        <span>•</span>
                        <span>ID: {player.id}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <Button variant="outline" onClick={resetToDefaults} className="bg-slate-900 text-white border-slate-700">
              <Shuffle className="h-4 w-4 mr-2" />
              Resetează la default
            </Button>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)} className="bg-slate-800 text-white border-slate-700">
                Anulează
              </Button>
              <Button
                onClick={saveChanges}
                className="bg-amber-500 hover:bg-amber-400 text-black"
              >
                Salvează modificările
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
