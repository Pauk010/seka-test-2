"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import type { Card as PlayingCard } from "@/types/game"

interface CardShufflingAnimationProps {
  onShuffleComplete: () => void
  isVisible: boolean
}

export default function CardShufflingAnimation({ onShuffleComplete, isVisible }: CardShufflingAnimationProps) {
  const [shufflePhase, setShufflePhase] = useState<"shuffling" | "complete">("shuffling")
  const [cards, setCards] = useState<PlayingCard[]>([])

  useEffect(() => {
    if (isVisible) {
      // Create a deck of cards for animation
      const suits = ["spades", "hearts", "diamonds", "clubs"] as const
      const ranks = ["A", "K", "Q", "J", "10"] as const
      const deck: PlayingCard[] = []

      suits.forEach((suit) => {
        ranks.forEach((rank) => {
          deck.push({ suit, rank, id: `${rank}-${suit}-anim` })
        })
      })

      // Add Joker
      deck.push({ suit: "joker", rank: "Joker", id: "joker-anim" })

      setCards(deck)

      // Start shuffling animation
      const shuffleTimer = setTimeout(() => {
        setShufflePhase("complete")
        setTimeout(() => {
          onShuffleComplete()
        }, 1000)
      }, 3000)

      return () => clearTimeout(shuffleTimer)
    }
  }, [isVisible, onShuffleComplete])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card rounded-lg p-8 max-w-2xl w-full mx-4">
        <h2 className="text-2xl font-bold text-center mb-6 text-card-foreground">Amestecarea Cartilor</h2>

        <div className="relative h-64 flex items-center justify-center">
          <AnimatePresence>
            {shufflePhase === "shuffling" && (
              <motion.div className="relative">
                {[...Array(5)].map((_, stackIndex) => (
                  <motion.div
                    key={stackIndex}
                    className="absolute"
                    initial={{ x: 0, y: 0, rotate: 0 }}
                    animate={{
                      x: [0, 50, -30, 20, 0],
                      y: [0, -20, 30, -10, 0],
                      rotate: [0, 15, -10, 5, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Number.POSITIVE_INFINITY,
                      delay: stackIndex * 0.2,
                      ease: "easeInOut",
                    }}
                  >
                    <div className="w-16 h-24 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg border-2 border-white/20 shadow-lg flex items-center justify-center">
                      <div className="text-white text-xs font-bold">SEKA</div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {shufflePhase === "complete" && (
              <motion.div initial={{ scale: 0, rotate: 180 }} animate={{ scale: 1, rotate: 0 }} className="text-center">
                <div className="w-16 h-24 bg-gradient-to-br from-green-600 to-green-800 rounded-lg border-2 border-white/20 shadow-lg flex items-center justify-center mx-auto mb-4">
                  <div className="text-white text-xs font-bold">GATA</div>
                </div>
                <p className="text-card-foreground font-semibold">Cartile sunt amestecate!</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="text-center mt-4">
          <div className="inline-flex items-center gap-2 text-muted-foreground">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
              className="w-4 h-4 border-2 border-secondary border-t-transparent rounded-full"
            />
            {shufflePhase === "shuffling" ? "Se amesteca..." : "Finalizat!"}
          </div>
        </div>
      </div>
    </div>
  )
}
