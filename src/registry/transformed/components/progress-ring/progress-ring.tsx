"use client"

import { useEffect } from "react"
import { animate, motion, useMotionValue, useTransform } from "motion/react"

export type ProgressRingProps = {
  value: number
  size?: number
  color?: string
  label?: string
  reduceMotion?: boolean
}

export function ProgressRing({
  value,
  size = 88,
  color,
  label = "진행률",
  reduceMotion = false,
}: ProgressRingProps) {
  const percent = Number.isFinite(value)
    ? Math.round(Math.max(0, Math.min(100, value)))
    : 0
  const diameter = Number.isFinite(size)
    ? Math.max(40, Math.min(320, size))
    : 88

  // One rounded sample drives the number, stroke and cap, even on reversal.
  const position = useMotionValue(percent)
  const display = useTransform(position, Math.round)
  const length = useTransform(display, (n) => n / 100)
  const opacity = useTransform(display, (n) => (n === 0 ? 0 : 1))
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const settle = () => position.jump(percent)
    if (reduceMotion || query.matches || position.get() === percent) {
      settle()
      return
    }
    const playback = animate(position, percent, {
      duration: 0.36,
      ease: [0.22, 0.61, 0.36, 1],
    })
    query.addEventListener("change", settle)
    return () => {
      playback.stop()
      query.removeEventListener("change", settle)
    }
  }, [percent, position, reduceMotion])
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="relative inline-grid shrink-0 place-items-center"
      style={{ width: diameter, height: diameter }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="absolute inset-0 text-blue-600 dark:text-blue-400"
        style={{ color }}
        fill="none"
      >
        <circle
          cx="50"
          cy="50"
          r="44"
          strokeWidth="7"
          className="stroke-zinc-200 dark:stroke-zinc-800"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="44"
          strokeLinecap="round"
          strokeWidth="7"
          stroke="currentColor"
          transform="rotate(-90 50 50)"
          pathLength={length}
          opacity={opacity}
        />
      </svg>
      <span
        aria-hidden="true"
        className="font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-100"
        style={{ fontSize: diameter * 0.22 }}
      >
        <motion.span>{display}</motion.span>
        <span className="ml-0.5 text-[0.6em] font-medium text-zinc-500 dark:text-zinc-400">
          %
        </span>
      </span>
    </span>
  )
}
