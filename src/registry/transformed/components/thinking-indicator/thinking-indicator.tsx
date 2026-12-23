"use client"

import { motion, useReducedMotion } from "motion/react"

export type ThinkingIndicatorProps = {
  color?: string
  label: string
  play: boolean
  /** Playback multiplier between 0.5 and 2. Defaults to 1. */
  speed?: number
}

export function ThinkingIndicator({
  color,
  label,
  play,
  speed = 1,
}: ThinkingIndicatorProps) {
  const reducedMotion = useReducedMotion()
  const animate = play && !reducedMotion
  const rate = Number.isFinite(speed) ? Math.min(2, Math.max(0.5, speed)) : 1

  return (
    <span
      role="status"
      style={
        color
          ? ({ "--thinking-color": color } as React.CSSProperties)
          : undefined
      }
      className="inline-flex min-w-0 items-center gap-2.5"
    >
      <span
        aria-hidden="true"
        className="flex shrink-0 items-center gap-0.5 rounded-full bg-[color-mix(in_srgb,var(--thinking-color,var(--color-blue-600))_9%,transparent)] px-2 py-2 dark:bg-[color-mix(in_srgb,var(--thinking-color,var(--color-blue-400))_16%,transparent)]"
      >
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            className="size-1 rounded-full bg-[var(--thinking-color,var(--color-blue-600))] dark:bg-[var(--thinking-color,var(--color-blue-400))]"
            initial={{ opacity: 0.8, y: 0 }}
            animate={
              animate
                ? { opacity: [0.44, 1, 0.44], y: [0, -2, 0] }
                : { opacity: 0.8, y: 0 }
            }
            transition={
              animate
                ? {
                    duration: 1.6 / rate,
                    delay: (index * 0.14) / rate,
                    repeat: Infinity,
                    times: [0, 0.22, 1],
                    ease: "easeInOut",
                  }
                : { duration: 0 }
            }
          />
        ))}
      </span>
      <span className="relative min-w-0 truncate text-sm font-medium tracking-tight text-zinc-600 dark:text-zinc-300">
        {label}
        {play && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 truncate bg-linear-to-r from-transparent via-[var(--thinking-color,var(--color-blue-700))] to-transparent bg-size-[300%_100%] bg-clip-text text-transparent motion-reduce:hidden dark:via-[color-mix(in_srgb,var(--thinking-color,var(--color-blue-400))_60%,white)]"
            initial={{ backgroundPositionX: "100%" }}
            animate={{
              backgroundPositionX: animate ? ["100%", "0%"] : "100%",
            }}
            transition={
              animate
                ? {
                    duration: 1.7 / rate,
                    repeatDelay: 0.6 / rate,
                    repeat: Infinity,
                    ease: "linear",
                  }
                : { duration: 0 }
            }
          >
            {label}
          </motion.span>
        )}
      </span>
    </span>
  )
}
