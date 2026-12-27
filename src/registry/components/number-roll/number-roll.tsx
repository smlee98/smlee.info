"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import { AnimatePresence, motion } from "motion/react"

const reducedMotion = "(prefers-reduced-motion: reduce)"

function subscribe(notify: () => void) {
  const query = window.matchMedia(reducedMotion)
  query.addEventListener("change", notify)
  return () => query.removeEventListener("change", notify)
}

export type NumberRollProps = {
  value: number
  /** Duration in seconds. Defaults to 0.4. */
  duration?: number
  /** Fixed decimal places (0–6). The default is a rounded integer. */
  fractionDigits?: number
}

export function NumberRoll({
  value,
  duration = 0.4,
  fractionDigits = 0,
}: NumberRollProps) {
  const reduce = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(reducedMotion).matches,
    () => false
  )
  const precision = Number.isInteger(fractionDigits)
    ? Math.min(6, Math.max(0, fractionDigits))
    : 0
  const formatter = useMemo(
    () =>
      new Intl.NumberFormat("ko-KR", {
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
      }),
    [precision]
  )
  const bounded = Number.isFinite(value)
    ? Math.max(
        -Number.MAX_SAFE_INTEGER,
        Math.min(Number.MAX_SAFE_INTEGER, value)
      )
    : 0
  // Keep the integer contract, including Math.round's tie-breaking for negatives.
  const next = precision ? bounded : Math.round(bounded)
  const [roll, setRoll] = useState({ current: next, direction: 1 })
  if (next !== roll.current) {
    setRoll({ current: next, direction: next > roll.current ? 1 : -1 })
  }
  const seconds = reduce
    ? 0
    : Number.isFinite(duration)
      ? Math.min(2, Math.max(0, duration))
      : 0.4
  const formatted = formatter.format(next)
  const label =
    formatted === formatter.format(-0) ? formatter.format(0) : formatted
  const characters = Array.from(label).reverse()
  let place = 0

  return (
    <span className="inline-flex min-w-[2ch] justify-end whitespace-nowrap tabular-nums">
      <span className="sr-only">{label}</span>
      <span
        key={precision + ":" + (seconds > 0)}
        className="inline-flex"
        aria-hidden="true"
      >
        {characters
          .map((character) => {
            if (character === "-" || character === "," || character === ".") {
              return <span key={character + place}>{character}</span>
            }

            const digit = place++
            return (
              <span
                key={digit}
                data-place={digit}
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
                        y: seconds ? direction * 100 + "%" : "0%",
                      }),
                      center: { y: "0%", opacity: 1 },
                      exit: (direction: number) => ({
                        y: seconds ? direction * -100 + "%" : "0%",
                        opacity: 0,
                      }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: seconds,
                      opacity: { duration: seconds * 0.55, ease: "easeOut" },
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
