"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, ArrowLeft, Shuffle, Users, Settings, Cog, Eye } from "lucide-react"
import type { Player, GameState, TableSize, Card as CardType } from "@/types/game"
import PlayerSeat from "@/components/player-seat"
import DealerControls from "@/components/dealer-controls"
import PlayerSetupModal from "@/components/player-setup-modal"
import TableConfigurationModal, { type TableConfiguration } from "@/components/table-configuration-modal"
import CompleteGameFlow from "@/components/complete-game-flow"
import SuperAdminPanel from "@/components/super-admin-panel"
import SekaHandInfo from "@/components/seka-hand-info"

interface PokerTableProps {
  playerCount: TableSize
  tableId?: string
}

export default function PokerTable({ playerCount, tableId }: PokerTableProps) {
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    currentPlayer: 0,
    dealerPosition: 0,
    pot: 0,
    gamePhase: "waiting",
    deck: [],
  })

  const [showCompleteFlow, setShowCompleteFlow] = useState(false)
  const [revealCards, setRevealCards] = useState(false)

  const [tableConfig, setTableConfig] = useState<TableConfiguration>({
    autoPlay: false,
    gameSpeed: 2,
    soundEnabled: true,
    showHandValues: true,
    animationsEnabled: true,
    tableTheme: "classic",
    dealerAutoAdvance: false,
    roundTimer: 30,
  })
  const [openChallenge, setOpenChallenge] = useState<{
    challengerId: string
    targetId: string
    winnerId: string | null
    loserId: string | null
    challHand?: any
    targHand?: any
  } | null>(null)
  const [selectedChallenger, setSelectedChallenger] = useState<string | null>(null)
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null)
  const [openError, setOpenError] = useState<string | null>(null)

  useEffect(() => {
    const initializePlayers = () => {
      const players: Player[] = []
      for (let i = 0; i < playerCount; i++) {
        players.push({
          id: `player-${i}`,
          name: `Jucător ${i + 1}`,
          position: i,
          isDealer: false,
          isActive: true,
          chips: 1000,
          cards: [],
          avatar: `/placeholder.svg?height=60&width=60&query=poker player ${i + 1}`,
        })
      }

      setGameState((prev) => ({
        ...prev,
        players,
        dealerPosition: -1,
      }))
    }

    const loadTable = async () => {
      if (!tableId) {
        initializePlayers()
        return
      }

      try {
        const res = await fetch(`/api/tables/${tableId}`)
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Nu s-a putut încărca masa")

        const loadedPlayers: Player[] = data.players.map((p: any) => ({
          id: p.id,
          name: p.name,
          avatar: p.avatar,
          position: p.position,
          isDealer: p.isDealer,
          isActive: true,
          chips: p.chips,
          cards: [],
        }))

        if (data.state) {
          setGameState({
            players: data.state.players?.length ? data.state.players : loadedPlayers,
            currentPlayer: data.state.currentPlayer ?? 0,
            dealerPosition: data.state.dealerPosition ?? -1,
            pot: data.state.pot ?? 0,
            gamePhase: (data.state.gamePhase as GameState["gamePhase"]) ?? "waiting",
            deck: data.state.deck ?? [],
          })
          setOpenChallenge(data.state.openChallenge || null)
        } else {
          setGameState((prev) => ({
            ...prev,
            players: loadedPlayers,
            dealerPosition: loadedPlayers.findIndex((p) => p.isDealer),
          }))
        }
      } catch (err) {
        console.error(err)
        initializePlayers()
      }
    }

    loadTable()
  }, [playerCount, tableId])

  const syncState = async (state: GameState) => {
    if (!tableId) return
    try {
      await fetch(`/api/tables/${tableId}/state`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPlayer: state.currentPlayer,
          dealerPosition: state.dealerPosition,
          pot: state.pot,
          gamePhase: state.gamePhase,
          deck: state.deck,
          players: state.players,
          openChallenge: state.openChallenge || null,
        }),
      })
    } catch (err) {
      console.error("Sync state failed", err)
    }
  }

  const applyGameState = (updater: GameState | ((prev: GameState) => GameState)) => {
    setGameState((prev) => {
      const next = typeof updater === "function" ? (updater as (p: GameState) => GameState)(prev) : updater
      syncState(next)
      return next
    })
  }

  const handlePlayersUpdate = (updatedPlayers: Player[]) => {
    applyGameState((prev) => ({
      ...prev,
      players: updatedPlayers,
    }))
  }

  const handleConfigurationChange = (config: TableConfiguration) => {
    setTableConfig(config)
  }

  const startNewGame = () => {
    if (gameState.players.length === 0) return
    setShowCompleteFlow(true)
  }

  const handleGameReady = (dealerIndex: number, dealtCards: CardType[][], remainingDeck: CardType[]) => {
    const updatedPlayers = gameState.players.map((player, index) => ({
      ...player,
      isDealer: index === dealerIndex,
      cards: dealtCards[index] || [],
    }))

    applyGameState((prev) => ({
      ...prev,
      players: updatedPlayers,
      dealerPosition: dealerIndex,
      gamePhase: "playing",
      deck: remainingDeck,
      currentPlayer: 0,
    }))

    setShowCompleteFlow(false)
  }

  const handleOpenChallenge = async () => {
    if (!tableId || !selectedChallenger || !selectedTarget) return
    if (selectedChallenger === selectedTarget) {
      setOpenError("Selectează doi jucători diferiți.")
      return
    }
    setOpenError(null)
    try {
      const res = await fetch(`/api/tables/${tableId}/open`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengerId: selectedChallenger, targetId: selectedTarget }),
      })
      const data = await res.json()
      if (!res.ok) {
        setOpenError(data.error || "Eroare la deschidere")
        return
      }
      setOpenChallenge(data.openChallenge || null)
      setGameState((prev) => ({
        ...prev,
        players: data.players || prev.players,
        gamePhase: data.gamePhase || prev.gamePhase,
      }))
    } catch (err) {
      setOpenError("Eroare de rețea")
    }
  }

  const getPlayerPosition = (index: number, total: number) => {
    const angle = (index * 360) / total
    const radius = total === 3 ? 38 : total === 5 ? 42 : 46
    const centerX = 50
    const centerY = 50

    const x = centerX + radius * Math.cos((angle - 90) * (Math.PI / 180))
    const y = centerY + radius * Math.sin((angle - 90) * (Math.PI / 180))

    return { x, y, angle }
  }

  const backToLobby = () => {
    window.location.reload()
  }

  const getTableTheme = () => {
    switch (tableConfig.tableTheme) {
      case "modern":
        return "bg-[radial-gradient(circle_at_center,_#1e3a8a_0%,_#0f172a_60%,_#0b1222_100%)] border-blue-600"
      case "dark":
        return "bg-[radial-gradient(circle_at_center,_#111827_0%,_#0b0f1a_70%,_#05070c_100%)] border-gray-700"
      default:
        return "bg-[radial-gradient(circle_at_center,_#0f3c1f_0%,_#0b2a17_60%,_#071b10_100%)] border-amber-600"
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_center,_#0b1222_0%,_#05070c_60%,_#020308_100%)] p-4 text-white">
      <div className="container mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" onClick={backToLobby} className="bg-slate-900 text-white border-slate-700">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Înapoi la lobby
          </Button>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="bg-slate-900 text-white border-slate-700"
              onClick={() => setRevealCards((r) => !r)}
            >
              <Eye className="h-4 w-4 mr-2" />
              {revealCards ? "Ascunde cărțile" : "Arată toate cărțile"}
            </Button>
            <Badge variant="secondary" className="text-lg px-4 py-2 bg-amber-500/20 text-amber-100 border-amber-400/30">
              <Users className="h-4 w-4 mr-2" />
              {playerCount} Jucători
            </Badge>
            <Badge variant="outline" className="text-lg px-4 py-2 bg-slate-900">
              <Crown className="h-5 w-5 text-yellow-400 mx-auto" />
            </Badge>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Card className="bg-slate-900/80 border border-slate-800 shadow-2xl">
              <CardContent className="p-8">
                <div className={`relative w-full aspect-[4/3] ${getTableTheme()} rounded-3xl border-8 shadow-inner`}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-black/25 rounded-full p-8 border-4 border-amber-500/30">
                      <div className="text-center">
                        <Crown className="h-12 w-12 text-yellow-400 mx-auto mb-2" />
                        <h3 className="text-2xl font-bold text-white mb-1">SEKA</h3>
                        <p className="text-white/80">Pot: {gameState.pot} chips</p>
                        <Badge variant="secondary" className="mt-2 bg-amber-500/20 text-amber-100 border-amber-400/30">
                          {gameState.gamePhase === "waiting"
                            ? "Așteptare"
                            : gameState.gamePhase === "ready"
                              ? "Pregătit"
                              : gameState.gamePhase === "dealing"
                                ? "Distribuire"
                                : gameState.gamePhase === "betting"
                                  ? "Pariuri"
                                  : "Joc"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {gameState.players.map((player, index) => {
                    const position = getPlayerPosition(index, playerCount)
                    const canRevealOpen =
                      revealCards || (openChallenge && [openChallenge.challengerId, openChallenge.targetId].includes(player.id))
                    return (
                      <PlayerSeat
                        key={player.id}
                        player={player}
                        position={position}
                        isCurrentPlayer={index === gameState.currentPlayer}
                        gamePhase={gameState.gamePhase}
                        showHandValues={tableConfig.showHandValues}
                        animationsEnabled={tableConfig.animationsEnabled}
                        revealCards={canRevealOpen}
                      />
                    )
                  })}

                  {gameState.players.length > 0 && gameState.dealerPosition >= 0 && (
                    <div
                      className="absolute w-8 h-8 bg-yellow-400 rounded-full border-2 border-yellow-600 flex items-center justify-center shadow-lg transform -translate-x-1/2 -translate-y-1/2 z-10"
                      style={{
                        left: `${getPlayerPosition(gameState.dealerPosition, playerCount).x}%`,
                        top: `${getPlayerPosition(gameState.dealerPosition, playerCount).y - 8}%`,
                      }}
                    >
                      <span className="text-xs font-bold text-yellow-900">D</span>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button
                    variant="default"
                    className="bg-amber-500 text-black hover:bg-amber-400"
                    onClick={startNewGame}
                  >
                    <Shuffle className="h-4 w-4 mr-2" />
                    {gameState.gamePhase === "waiting" ? "Începe jocul" : "Rundă nouă"}
                  </Button>

                  <PlayerSetupModal
                    players={gameState.players}
                    onPlayersUpdate={handlePlayersUpdate}
                    trigger={
                      <Button variant="outline" className="bg-slate-900 text-white border-slate-700">
                        <Settings className="h-4 w-4 mr-2" />
                        Setări jucători
                      </Button>
                    }
                  />

                  <TableConfigurationModal
                    onConfigurationChange={handleConfigurationChange}
                    trigger={
                      <Button variant="outline" className="bg-slate-900 text-white border-slate-700">
                        <Cog className="h-4 w-4 mr-2" />
                        Configurare masă
                      </Button>
                    }
                  />

                  <SuperAdminPanel
                    players={gameState.players}
                    onPlayersUpdate={handlePlayersUpdate}
                    onDeckUpdate={(deck) => setGameState((prev) => ({ ...prev, deck }))}
                    tableId={tableId}
                  />
                </div>

                <div className="mt-6 bg-slate-900/60 border border-slate-800 rounded-lg p-4">
                  <div className="flex flex-col md:flex-row gap-3 items-center">
                    <div className="flex-1">
                      <p className="text-sm text-white/70 mb-2">Deschide (provocare între 2 jucători)</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <select
                          className="bg-slate-800 border border-slate-700 rounded px-2 py-2 text-sm text-white"
                          value={selectedChallenger ?? ""}
                          onChange={(e) => setSelectedChallenger(e.target.value)}
                        >
                          <option value="">Cine deschide</option>
                          {gameState.players.map((p) => (
                            <option key={p.id} value={p.id} disabled={!p.isActive}>
                              {p.name} {p.isActive ? "" : "(out runda)"}
                            </option>
                          ))}
                        </select>
                        <select
                          className="bg-slate-800 border border-slate-700 rounded px-2 py-2 text-sm text-white"
                          value={selectedTarget ?? ""}
                          onChange={(e) => setSelectedTarget(e.target.value)}
                        >
                          <option value="">Pe cine deschide</option>
                          {gameState.players.map((p) => (
                            <option key={p.id} value={p.id} disabled={!p.isActive}>
                              {p.name} {p.isActive ? "" : "(out runda)"}
                            </option>
                          ))}
                        </select>
                        <Button onClick={handleOpenChallenge} className="bg-amber-500 text-black hover:bg-amber-400">
                          Deschide
                        </Button>
                      </div>
                      {openError && <p className="text-sm text-red-400 mt-2">{openError}</p>}
                    </div>
                    {openChallenge && (
                      <div className="text-sm text-white/80 bg-slate-800/60 border border-slate-700 rounded px-3 py-2">
                        <p>
                          Deschidere:{" "}
                          <strong>{gameState.players.find((p) => p.id === openChallenge.challengerId)?.name || "?"}</strong> vs{" "}
                          <strong>{gameState.players.find((p) => p.id === openChallenge.targetId)?.name || "?"}</strong>
                        </p>
                        {openChallenge.winnerId && (
                          <p>
                            Castiga: <strong>{gameState.players.find((p) => p.id === openChallenge.winnerId)?.name || "?"}</strong>;
                            Pierde: <strong>{gameState.players.find((p) => p.id === openChallenge.loserId)?.name || "?"}</strong> (pierdant iese pana la runda urmatoare)
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1 space-y-4">
            <DealerControls
              gameState={gameState}
              onGameStateChange={applyGameState}
              tableConfig={tableConfig}
              onShuffle={() => setShowCompleteFlow(true)}
            />
            <SekaHandInfo />
          </div>
        </div>
      </div>

      <CompleteGameFlow players={gameState.players} isVisible={showCompleteFlow} onGameReady={handleGameReady} />
    </div>
  )
}
