"use client"

import type { CSSProperties } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type BookmarkButtonProps = {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  color?: string
  reduceMotion?: boolean
}

export function BookmarkButton({
  pressed,
  onPressedChange,
  color,
  reduceMotion = false,
}: BookmarkButtonProps) {
  const reducedMotion = useReducedMotion() || reduceMotion

  return (
    <button
      type="button"
      aria-label="북마크"
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      style={{ "--bookmark-color": color } as CSSProperties}
      className="relative inline-grid size-12 cursor-pointer place-items-center rounded-2xl bg-zinc-100 text-zinc-600 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
    >
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`size-[22px] ${pressed ? (color ? "text-(--bookmark-color)" : "text-blue-600 dark:text-blue-400") : ""}`}
        fill={pressed ? "currentColor" : "none"}
        stroke="currentColor"
        initial={{ scale: 1 }}
        animate={{ scale: pressed && !reducedMotion ? 1.05 : 1 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : pressed
              ? { type: "spring", duration: 0.34, bounce: 0.38 }
              : { duration: 0.15, ease: "easeOut" }
        }
      >
        <path d="M7 4h10a2 2 0 0 1 2 2v14l-7-4-7 4V6a2 2 0 0 1 2-2Z" />
      </motion.svg>
      <AnimatePresence initial={false}>
        {pressed && !reducedMotion && (
          <svg
            key="rays"
            aria-hidden="true"
            viewBox="0 0 48 48"
            className="pointer-events-none absolute inset-0 size-full text-blue-500 dark:text-blue-400"
            style={{ color }}
          >
            <motion.path
              d="M24 8V5M16 11l-2-2M32 11l2-2M11 16l-3-1M37 16l3-1"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={{ opacity: 0, scale: 0.78 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0.72, 0.9, 1],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
            />
          </svg>
        )}
      </AnimatePresence>
    </button>
  )
}
