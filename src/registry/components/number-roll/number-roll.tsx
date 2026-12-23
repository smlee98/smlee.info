"use client"

import { useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const formatter = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 0,
})

export type NumberRollProps = {
  value: number
  /** Duration in seconds. Defaults to 0.4. */
  duration?: number
}

export function NumberRoll({ value, duration = 0.4 }: NumberRollProps) {
  const reducedMotion = useReducedMotion()
  const next = Number.isFinite(value)
    ? Math.max(
        -Number.MAX_SAFE_INTEGER,
        Math.min(Number.MAX_SAFE_INTEGER, Math.round(value))
      )
    : 0
  const [roll, setRoll] = useState({ current: next, direction: 1 })
  if (next !== roll.current) {
    setRoll({ current: next, direction: next > roll.current ? 1 : -1 })
  }
  const seconds = reducedMotion
    ? 0
    : Number.isFinite(duration)
      ? Math.min(2, Math.max(0, duration))
      : 0.4
  const label = formatter.format(next)
  const characters = Array.from(label).reverse()
  let place = 0

  return (
    <span className="inline-flex whitespace-nowrap tabular-nums">
      <span className="sr-only">{label}</span>
      <span className="inline-flex" aria-hidden="true">
        {characters
          .map((character) => {
            if (character === "-" || character === ",") {
              return <span key={`${character}${place}`}>{character}</span>
            }

            const digit = place++
            return (
              <span
                key={digit}
                className="relative inline-grid overflow-hidden"
              >
                <span className="invisible">0</span>
                <AnimatePresence initial={false} custom={roll.direction}>
                  <motion.span
                    key={character}
                    className="absolute inset-0 text-center"
                    custom={roll.direction}
                    variants={{
                      enter: (direction: number) => ({
                        y: seconds ? `${direction * 100}%` : "0%",
                      }),
                      center: { y: "0%" },
                      exit: (direction: number) => ({
                        y: seconds ? `${direction * -100}%` : "0%",
                      }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: seconds,
                      ease: [0.22, 0.61, 0.36, 1],
                    }}
                  >
                    {character}
                  </motion.span>
                </AnimatePresence>
              </span>
            )
          })
          .reverse()}
      </span>
    </span>
  )
}
