"use client"

import { useEffect, useRef, type ReactNode } from "react"
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

export function BottomTab({
  items,
  value,
  onValueChange,
  label,
}: {
  items: readonly { value: string; label: string; icon: ReactNode }[]
  value: string
  onValueChange: (next: string) => void
  label: string
}) {
  const rail = useRef<HTMLDivElement>(null)
  const selected = useRef<HTMLButtonElement>(null)
  const x = useSpring(0, { stiffness: 170, damping: 18, mass: 1 })
  const width = useMotionValue(0)
  const stretch = useSpring(1, { stiffness: 320, damping: 9 })
  const squash = useTransform(stretch, (n) => 1 - (n - 1) * 0.6)
  const reduced = useReducedMotion()
  useMotionValueEvent(x, "change", () => {
    stretch.set(1 + Math.min(0.35, Math.abs(x.getVelocity()) * 0.0009))
  })
  useEffect(() => {
    const row = rail.current,
      tab = selected.current
    if (!row || !tab) return
    function measure(force: boolean) {
      if (!row || !tab) return
      const left = tab.offsetLeft
      const w = tab.offsetWidth
      if (
        force ||
        w !== width.get() ||
        reduced ||
        row.closest('[data-ui-motion="reduce"]')
      ) {
        x.jump(left)
        width.set(w)
        stretch.jump(1)
      } else {
        x.set(left)
      }
    }
    measure(false)
    const ro = new ResizeObserver(() => measure(false))
    ro.observe(row)
    return () => ro.disconnect()
  }, [items, value, reduced, stretch, width, x])
  useMotionValueEvent(x, "animationComplete", () => stretch.set(1))
  return (
    <nav
      aria-label={label}
      data-slot="lab-bottom-tab"
      className="mx-auto w-full max-w-[260px]"
    >
      <div
        ref={rail}
        className="relative flex justify-between rounded-[38px] border bg-popover p-[5px] shadow-sm"
      >
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-[5px] left-0 rounded-full bg-muted dark:bg-muted/85"
          style={{ x, width, scaleX: stretch, scaleY: squash }}
        />
        {items.map((item) => {
          const current = value === item.value
          return (
            <button
              key={item.value}
              ref={current ? selected : undefined}
              type="button"
              onClick={() => onValueChange(item.value)}
              aria-current={current ? "page" : undefined}
              className="relative grid h-10 min-w-0 flex-1 cursor-pointer place-items-center rounded-full text-[color:var(--ui-secondary-fg,var(--foreground))] outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                aria-hidden
                className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
                style={{ transform: current ? "scale(1.2)" : undefined }}
              >
                {item.icon}
              </span>
              <span className="sr-only">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
