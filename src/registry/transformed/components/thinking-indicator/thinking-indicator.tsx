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
  const reduced = useReducedMotion()
  const running = play && !reduced
  const rate = Number.isFinite(speed) ? Math.min(2, Math.max(0.5, speed)) : 1

  return (
    <span
      role="status"
      data-slot="thinking-indicator"
      data-playing={running ? "" : undefined}
      className="inline-flex min-w-0 items-center gap-2 text-sm font-medium text-muted-foreground"
    >
      <span
        aria-hidden="true"
        style={{ color }}
        className="inline-flex shrink-0 items-center gap-1"
      >
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            className="size-1.5 rounded-full bg-current"
            initial={false}
            animate={
              running
                ? { opacity: [0.45, 1, 0.45, 0.45], y: [0, -2, 0, 0] }
                : { opacity: 0.85, y: 0 }
            }
            transition={
              running
                ? {
                    duration: 1.65 / rate,
                    delay: (index * 0.16) / rate,
                    repeat: Infinity,
                    times: [0, 0.2, 0.46, 1],
                    ease: "easeInOut",
                  }
                : { duration: 0 }
            }
          />
        ))}
      </span>
      <span className="min-w-0 truncate">{label}</span>
    </span>
  )
}
