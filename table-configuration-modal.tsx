"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Settings, Palette, Zap, Volume2 } from "lucide-react"

interface TableConfigurationModalProps {
  trigger?: React.ReactNode
  onConfigurationChange?: (config: TableConfiguration) => void
}

export interface TableConfiguration {
  autoPlay: boolean
  gameSpeed: number
  soundEnabled: boolean
  showHandValues: boolean
  animationsEnabled: boolean
  tableTheme: "classic" | "modern" | "dark"
  dealerAutoAdvance: boolean
  roundTimer: number
}

const defaultConfig: TableConfiguration = {
  autoPlay: false,
  gameSpeed: 2,
  soundEnabled: true,
  showHandValues: true,
  animationsEnabled: true,
  tableTheme: "classic",
  dealerAutoAdvance: false,
  roundTimer: 30,
}

export default function TableConfigurationModal({ trigger, onConfigurationChange }: TableConfigurationModalProps) {
  const [config, setConfig] = useState<TableConfiguration>(defaultConfig)
  const [isOpen, setIsOpen] = useState(false)

  const updateConfig = (updates: Partial<TableConfiguration>) => {
    const newConfig = { ...config, ...updates }
    setConfig(newConfig)
    onConfigurationChange?.(newConfig)
  }

  const resetToDefaults = () => {
    setConfig(defaultConfig)
    onConfigurationChange?.(defaultConfig)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="bg-slate-900 text-white border-slate-700">
            <Settings className="h-4 w-4 mr-2" />
            Configurare masă
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configurare masă SEKA
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Zap className="h-5 w-5" />
                Setări joc
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="auto-play">Joc automat</Label>
                  <p className="text-sm text-muted-foreground">Avansează automat prin runde</p>
                </div>
                <Switch
                  id="auto-play"
                  checked={config.autoPlay}
                  onCheckedChange={(checked) => updateConfig({ autoPlay: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label>Viteza jocului</Label>
                <div className="px-2">
                  <Slider
                    value={[config.gameSpeed]}
                    onValueChange={([value]) => updateConfig({ gameSpeed: value })}
                    max={5}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Lent</span>
                    <span>Normal</span>
                    <span>Rapid</span>
                  </div>
                </div>
                <Badge variant="outline" className="w-fit">
                  Nivel {config.gameSpeed}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="dealer-auto">Dealer automat</Label>
                  <p className="text-sm text-muted-foreground">Dealer-ul avansează automat</p>
                </div>
                <Switch
                  id="dealer-auto"
                  checked={config.dealerAutoAdvance}
                  onCheckedChange={(checked) => updateConfig({ dealerAutoAdvance: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label>Timer rundă (secunde)</Label>
                <div className="px-2">
                  <Slider
                    value={[config.roundTimer]}
                    onValueChange={([value]) => updateConfig({ roundTimer: value })}
                    max={120}
                    min={10}
                    step={5}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>10s</span>
                    <span>60s</span>
                    <span>120s</span>
                  </div>
                </div>
                <Badge variant="outline" className="w-fit">
                  {config.roundTimer} secunde
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Palette className="h-5 w-5" />
                Setări afișare
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="show-values">Afișează valorile mâinilor</Label>
                  <p className="text-sm text-muted-foreground">Arată punctajul pentru fiecare jucător</p>
                </div>
                <Switch
                  id="show-values"
                  checked={config.showHandValues}
                  onCheckedChange={(checked) => updateConfig({ showHandValues: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="animations">Animații</Label>
                  <p className="text-sm text-muted-foreground">Animații pentru cărți și jucători</p>
                </div>
                <Switch
                  id="animations"
                  checked={config.animationsEnabled}
                  onCheckedChange={(checked) => updateConfig({ animationsEnabled: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label>Tema mesei</Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "classic", label: "Clasică", color: "bg-green-600" },
                    { value: "modern", label: "Modernă", color: "bg-blue-600" },
                    { value: "dark", label: "Întunecată", color: "bg-gray-800" },
                  ].map((theme) => (
                    <Button
                      key={theme.value}
                      variant={config.tableTheme === theme.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateConfig({ tableTheme: theme.value as any })}
                      className="flex items-center gap-2"
                    >
                      <div className={`w-3 h-3 rounded-full ${theme.color}`} />
                      {theme.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Volume2 className="h-5 w-5" />
                Setări audio
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="sound">Sunete joc</Label>
                  <p className="text-sm text-muted-foreground">Activează sunetele pentru acțiuni</p>
                </div>
                <Switch
                  id="sound"
                  checked={config.soundEnabled}
                  onCheckedChange={(checked) => updateConfig({ soundEnabled: checked })}
                />
              </div>
            </CardContent>
          </Card>

          <Separator />

          <div className="flex justify-between">
            <Button variant="outline" onClick={resetToDefaults}>
              Resetează la default
            </Button>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Închide
              </Button>
              <Button onClick={() => setIsOpen(false)} className="bg-amber-500 hover:bg-amber-400 text-black">
                Salvează
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
