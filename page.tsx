"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, Shuffle, Crown } from "lucide-react"
import PokerTable from "@/components/poker-table"

type TableSizeOption = 3 | 5 | 7

export default function SekaGame() {
  const [user, setUser] = useState<{ id: string; email: string; displayName: string } | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [authMode, setAuthMode] = useState<"login" | "register">("login")
  const [authError, setAuthError] = useState<string | null>(null)
  const [form, setForm] = useState({
    email: "",
    password: "",
    displayName: "",
    phone: "",
  })
  const [selectedTableSize, setSelectedTableSize] = useState<TableSizeOption | null>(null)
  const [gameStarted, setGameStarted] = useState(false)
  const [tableId, setTableId] = useState<string | null>(null)
  const [tableError, setTableError] = useState<string | null>(null)

  const tableConfigurations = [
    {
      size: 3 as const,
      name: "Masa Mică",
      description: "3 jucători - joc rapid",
      icon: Users,
      color: "bg-green-500",
    },
    {
      size: 5 as const,
      name: "Masa Medie",
      description: "5 jucători - echilibru",
      icon: Users,
      color: "bg-blue-500",
    },
    {
      size: 7 as const,
      name: "Masa Mare",
      description: "7 jucători - experiență completă",
      icon: Users,
      color: "bg-purple-500",
    },
  ]

  const startGame = async () => {
    if (!selectedTableSize) return
    if (!user) {
      setAuthError("Trebuie să fii logat pentru a începe un joc.")
      return
    }
    try {
      setTableError(null)
      const res = await fetch("/api/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ size: selectedTableSize, name: `Masa ${selectedTableSize} jucători` }),
      })
      const data = await res.json()
      if (!res.ok) {
        setTableError(data.error || "Nu s-a putut crea masa.")
        return
      }
      setTableId(data.id)
      setGameStarted(true)
    } catch (err) {
      setTableError("Eroare de rețea la crearea mesei.")
    }
  }

  const fetchUser = async () => {
    setLoadingUser(true)
    try {
      const res = await fetch("/api/auth/me")
      const data = await res.json()
      setUser(data.user)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingUser(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [])

  const handleAuth = async () => {
    setAuthError(null)
    try {
      const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register"
      const payload =
        authMode === "login"
          ? { email: form.email, password: form.password }
          : { email: form.email, password: form.password, displayName: form.displayName, phone: form.phone }
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setAuthError(data.error || "Eroare de autentificare")
        return
      }
      setUser({ id: data.id, email: data.email, displayName: data.displayName })
      setGameStarted(false)
    } catch (err) {
      setAuthError("Eroare de rețea")
    }
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUser(null)
    setGameStarted(false)
  }

  if (gameStarted && selectedTableSize && tableId) {
    return <PokerTable playerCount={selectedTableSize} tableId={tableId} />
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_center,_#0b1222_0%,_#05070c_60%,_#020308_100%)] p-4 text-white">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center py-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Crown className="h-12 w-12 text-yellow-400" />
            <h1 className="text-6xl font-bold tracking-[0.2em]">SEKA</h1>
            <Crown className="h-12 w-12 text-yellow-400" />
          </div>
          <p className="text-xl text-white/70 mb-2">Joc de cărți profesional – până la 7 jucători</p>
          <Badge variant="secondary" className="text-lg px-4 py-2 bg-amber-500/20 text-amber-200 border-amber-400/30">
            <Shuffle className="h-4 w-4 mr-2" />
            Masă premium de SEKA
          </Badge>
        </div>

        <div className="max-w-3xl mx-auto mb-10">
          <Card className="bg-slate-900/70 border border-slate-800 text-white">
            <CardContent className="p-6">
              {loadingUser ? (
                <div className="text-center text-white/70">Se verifică sesiunea...</div>
              ) : user ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-white/60">Autentificat ca</p>
                    <p className="text-lg font-semibold">{user.displayName}</p>
                    <p className="text-sm text-white/60">{user.email}</p>
                  </div>
                  <Button variant="outline" className="bg-slate-800 border-slate-700 text-white" onClick={handleLogout}>
                    Delogare
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex gap-2 text-sm">
                      <Button
                        variant={authMode === "login" ? "default" : "outline"}
                        className={authMode === "login" ? "bg-amber-500 text-black" : "bg-slate-800 text-white border-slate-700"}
                        onClick={() => setAuthMode("login")}
                      >
                        Login
                      </Button>
                      <Button
                        variant={authMode === "register" ? "default" : "outline"}
                        className={authMode === "register" ? "bg-amber-500 text-black" : "bg-slate-800 text-white border-slate-700"}
                        onClick={() => setAuthMode("register")}
                      >
                        Înregistrare
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <input
                        className="w-full rounded bg-slate-800 border border-slate-700 px-3 py-2 text-sm"
                        placeholder="Email"
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      />
                      {authMode === "register" && (
                        <input
                          className="w-full rounded bg-slate-800 border border-slate-700 px-3 py-2 text-sm"
                          placeholder="Telefon"
                          value={form.phone}
                          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        />
                      )}
                      {authMode === "register" && (
                        <input
                          className="w-full rounded bg-slate-800 border border-slate-700 px-3 py-2 text-sm"
                          placeholder="Nume afișat"
                          value={form.displayName}
                          onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
                        />
                      )}
                      <input
                        className="w-full rounded bg-slate-800 border border-slate-700 px-3 py-2 text-sm"
                        placeholder="Parolă"
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                      />
                    </div>
                    {authError && <p className="text-sm text-red-400">{authError}</p>}
                    <Button className="bg-amber-500 text-black hover:bg-amber-400" onClick={handleAuth}>
                      {authMode === "login" ? "Login" : "Creează cont"}
                    </Button>
                  </div>
                  <div className="text-sm text-white/70 space-y-2">
                    <p>Înregistrare necesară: email, telefon și parolă.</p>
                    <p>După autentificare poți alege masa (3/5/7) și intra în joc.</p>
                    <p>Super Admin are control complet al cărților și deck-ului.</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {tableConfigurations.map((config) => {
            const IconComponent = config.icon
            const isSelected = selectedTableSize === config.size

            return (
              <Card
                key={config.size}
                className={`cursor-pointer transition-all duration-300 bg-slate-900/70 border border-slate-700 hover:border-amber-400/50 hover:shadow-amber-500/20 hover:shadow-xl ${
                  isSelected ? "ring-4 ring-amber-400 bg-slate-800" : ""
                }`}
                onClick={() => setSelectedTableSize(config.size)}
              >
                <CardHeader className="text-center">
                  <div className={`w-16 h-16 ${config.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <IconComponent className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl text-white">{config.name}</CardTitle>
                  <CardDescription className="text-lg text-white/70">{config.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="text-4xl font-bold text-amber-400 mb-2">{config.size}</div>
                  <p className="text-sm uppercase tracking-wide text-white/60">Jucători</p>
                  {isSelected && (
                    <Badge variant="secondary" className="mt-3 bg-amber-500/20 text-amber-100 border-amber-400/40">
                      Selectat
                    </Badge>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="text-center">
          <Button
            size="lg"
            onClick={startGame}
            disabled={!selectedTableSize || !user}
            className="text-xl px-10 py-4 bg-amber-500 text-black hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {user
              ? selectedTableSize
                ? `Începe jocul cu ${selectedTableSize} jucători`
                : "Selectează o masă"
              : "Loghează-te pentru a începe"}
          </Button>
          {tableError && <p className="mt-4 text-red-400">{tableError}</p>}
          {selectedTableSize && user && (
            <p className="mt-4 text-white/70">Ai selectat masa pentru {selectedTableSize} jucători.</p>
          )}
        </div>
      </div>
    </div>
  )
}
