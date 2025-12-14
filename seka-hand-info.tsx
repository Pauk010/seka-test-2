"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Info } from "lucide-react"

export default function SekaHandInfo() {
  const combinations = [
    { name: "Ramka 5", description: "A-A-A", value: "Cea mai puternică", color: "bg-yellow-500" },
    { name: "Ramka 4", description: "K-K-K", value: "Foarte puternică", color: "bg-yellow-400" },
    { name: "Ramka 3", description: "Q-Q-Q", value: "Foarte puternică", color: "bg-yellow-300" },
    { name: "Ramka 2", description: "J-J-J", value: "Foarte puternică", color: "bg-yellow-200" },
    { name: "Ramka 1", description: "10-10-10", value: "Foarte puternică", color: "bg-yellow-100" },
    { name: "31 bile", description: "3 cărți aceeași culoare + As", value: "Puternică", color: "bg-green-500" },
    { name: "30 bile", description: "3 cărți aceeași culoare", value: "Bună", color: "bg-green-400" },
    { name: "22 bile", description: "Pereche", value: "Medie", color: "bg-blue-400" },
    { name: "21 bile", description: "As + 10 aceeași culoare", value: "Medie", color: "bg-blue-300" },
    { name: "20 bile", description: "2 cărți aceeași culoare", value: "Slabă", color: "bg-gray-400" },
    { name: "11 bile", description: "2 culori diferite + As/figură", value: "Slabă", color: "bg-gray-300" },
    { name: "10 bile", description: "Toate din {10, J, Q, K}", value: "Cea mai slabă", color: "bg-gray-200" },
  ]

  return (
    <Card className="w-full max-w-md bg-slate-900 text-white border-slate-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Info className="h-5 w-5" />
          Combinații SEKA
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="text-sm text-slate-400 mb-3">
          Jocul folosește 21 de cărți: 20 normale (10, J, Q, K, A - 4 culori) + 1 Joker
        </div>

        {combinations.map((combo, index) => (
          <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/70">
            <div className="flex items-center gap-2">
              <Badge className={`${combo.color} text-black text-xs`}>{combo.name}</Badge>
              <span className="text-sm">{combo.description}</span>
            </div>
            <span className="text-xs text-slate-400">{combo.value}</span>
          </div>
        ))}

        <div className="mt-4 p-3 bg-purple-100 rounded-lg text-purple-800">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-bold">★ JOKER</span>
          </div>
          <p className="text-xs">Se transformă în cartea necesară pentru cea mai bună combinație posibilă.</p>
        </div>
      </CardContent>
    </Card>
  )
}
