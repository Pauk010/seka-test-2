"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Crown, Shuffle, Users, RotateCcw, Play, Pause, Zap } from "lucide-react"
import type { GameState } from "@/types/game"
import type { TableConfiguration } from "@/components/table-configuration-modal"
import { dealCards, moveDealer, nextPlayer, resetGame } from "@/lib/game-logic"

interface DealerControlsProps {
  gameState: GameState
  onGameStateChange: (gameState: GameState | ((prev: GameState) => GameState)) => void
  tableConfig?: TableConfiguration
  onShuffle?: () => void
}

export default function DealerControls({ gameState, onGameStateChange, tableConfig, onShuffle }: DealerControlsProps) {
  const handleDealCards = () => {
    const newGameState = dealCards(gameState, 3)
    onGameStateChange(newGameState)
  }

  const handleNextPlayer = () => {
    const newGameState = nextPlayer(gameState)
    onGameStateChange(newGameState)
  }

  const handleResetGame = () => {
    const newGameState = resetGame(gameState)
    onGameStateChange(newGameState)
  }

  const handleMoveDealer = () => {
    const newGameState = moveDealer(gameState)
    onGameStateChange(newGameState)
  }

  const handleAutoPlay = () => {
    if (gameState.gamePhase === "waiting") {
      handleDealCards()
    } else if (gameState.gamePhase === "betting") {
      const delay = tableConfig?.gameSpeed ? (6 - tableConfig.gameSpeed) * 500 : 1000
      setTimeout(() => {
        handleNextPlayer()
      }, delay)
    }
  }

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900/80 border border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Crown className="h-5 w-5 text-yellow-400" />
            Controale Dealer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <Badge variant="secondary" className="text-lg px-3 py-1 bg-amber-500/20 text-amber-100 border-amber-400/40">
              {gameState.gamePhase === "waiting"
                ? "Așteptare"
                : gameState.gamePhase === "dealing"
                  ? "Distribuire"
                  : gameState.gamePhase === "betting"
                    ? "Pariuri"
                    : "Joc"}
            </Badge>
          </div>

          <Separator className="bg-slate-700" />

          <div className="space-y-2">
            <Button
              onClick={handleDealCards}
              disabled={gameState.gamePhase !== "waiting"}
              className="w-full bg-amber-500 text-black hover:bg-amber-400 disabled:opacity-50"
            >
              <Shuffle className="h-4 w-4 mr-2" />
              Distribuie cărțile (3 / jucător)
            </Button>

            <Button
              onClick={onShuffle}
              variant="outline"
              className="w-full bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
            >
              <Shuffle className="h-4 w-4 mr-2" />
              Reamestecă pachetul
            </Button>

            <Button
              onClick={handleAutoPlay}
              variant="outline"
              className="w-full bg-emerald-500/10 text-emerald-200 border-emerald-400/40 hover:bg-emerald-500/20"
            >
              <Zap className="h-4 w-4 mr-2" />
              Joc automat
            </Button>
          </div>

          <Separator className="bg-slate-700" />

          <div className="space-y-2">
            <Button
              onClick={handleNextPlayer}
              disabled={gameState.gamePhase !== "betting"}
              variant="outline"
              className="w-full bg-slate-800 text-white border-slate-700 hover:bg-slate-700 disabled:opacity-50"
            >
              <Play className="h-4 w-4 mr-2" />
              Următorul jucător
            </Button>

            <Button
              onClick={handleMoveDealer}
              variant="outline"
              className="w-full bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Muta dealer-ul
            </Button>

            <Button onClick={handleResetGame} variant="destructive" className="w-full">
              <Pause className="h-4 w-4 mr-2" />
              Resetează jocul
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-900/80 border border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Users className="h-5 w-5" />
            Jucători ({gameState.players.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {gameState.players.map((player, index) => (
              <div
                key={player.id}
                className={`flex items-center justify-between p-2 rounded-lg ${
                  index === gameState.currentPlayer ? "bg-amber-500/10 border border-amber-400/30" : "bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  {player.isDealer && <Crown className="h-4 w-4 text-yellow-400" />}
                  <span className="text-sm font-medium text-white">{player.name}</span>
                </div>
                <Badge variant="outline" className="text-xs text-white border-slate-600">
                  {player.chips}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
