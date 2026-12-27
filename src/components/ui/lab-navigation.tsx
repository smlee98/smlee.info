"use client"

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react"
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

type Target = { button: HTMLButtonElement; left: number; width: number }
type Gesture = { id: number; x: number; y: number; dragging: boolean }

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
  const targets = useRef<Target[]>([])
  const gesture = useRef<Gesture>(null)
  const destination = useRef(0)
  const suppressClick = useRef(false)
  const reduced = useReducedMotion()
  const x = useSpring(0, { stiffness: 170, damping: 18, mass: 1 })
  const width = useMotionValue(0)
  const stretch = useSpring(1, { stiffness: 320, damping: 9 })
  const lift = useSpring(0, { stiffness: 220, damping: 22 })
  const flatAlpha = useTransform(lift, [0, 1], [1, 0])
  const lensAlpha = useTransform(lift, [0, 1], [0, 1])
  const lensY = useTransform(lift, [0, 1], [0, -2])
  const lensXScale = useTransform(
    () => stretch.get() * (1 + 0.08 * lensAlpha.get())
  )
  const lensYScale = useTransform(() => 1 - (stretch.get() - 1) * 0.5)
  const allowsMotion = useCallback(
    () => !reduced && !rail.current?.closest('[data-ui-motion="reduce"]'),
    [reduced]
  )

  // Icons share the same moving field as the lens, not the selected value.
  const paintIcons = () => {
    const center = x.get() + width.get() / 2
    for (const { button, left, width: w } of targets.current) {
      const distance = Math.abs(left + w / 2 - center)
      const proximity = Math.max(0, 1 - distance / (w * 0.9))
      button.style.setProperty(
        "--nav-lens-emphasis",
        String(proximity * lensAlpha.get() * 0.16)
      )
    }
  }
  useMotionValueEvent(lift, "change", paintIcons)
  useMotionValueEvent(x, "change", () => {
    if (allowsMotion()) {
      const speed = Math.abs(x.getVelocity())
      stretch.set(1 + Math.min(0.28, speed * 0.00065))
      if (
        !gesture.current?.dragging &&
        speed < 28 &&
        Math.abs(x.get() - destination.current) < 1.6
      )
        lift.set(0)
    }
    paintIcons()
  })
  useMotionValueEvent(x, "animationComplete", () => {
    stretch.set(1)
    if (!gesture.current?.dragging) lift.set(0)
  })

  const align = useCallback(
    (snap = false) => {
      const current = targets.current.find(({ button }) =>
        button.hasAttribute("aria-current")
      )
      if (!current) {
        width.set(0)
        return
      }
      const resize = width.get() !== current.width
      destination.current = current.left
      width.set(current.width)
      if (snap || resize || !allowsMotion()) {
        x.jump(current.left)
        stretch.jump(1)
        lift.jump(0)
      } else {
        const moving = Math.abs(x.get() - current.left) > 0.5
        lift.set(moving ? 1 : 0)
        x.set(current.left)
      }
    },
    [allowsMotion, lift, stretch, width, x]
  )

  const measure = useCallback(() => {
    if (!rail.current) return
    targets.current = Array.from(
      rail.current.querySelectorAll<HTMLButtonElement>("[data-bottom-target]"),
      (button) => ({
        button,
        left: button.offsetLeft,
        width: button.offsetWidth,
      })
    )
  }, [])
  useLayoutEffect(() => {
    gesture.current = null
    measure()
    align()
  }, [items, value, align, measure])

  useEffect(() => {
    const row = rail.current
    if (!row) return
    const ro = new ResizeObserver(() => {
      const previous = targets.current
      measure()
      const changed = targets.current.some(
        (t, i) => t.left !== previous[i]?.left || t.width !== previous[i]?.width
      )
      if (changed) {
        gesture.current = null
        align(true)
      }
    })
    ro.observe(row)
    const studio = row.closest("[data-ui-motion]")
    const mo = new MutationObserver(() => {
      if (!allowsMotion()) {
        gesture.current = null
        align(true)
      }
    })
    if (studio)
      mo.observe(studio, {
        attributes: true,
        attributeFilter: ["data-ui-motion"],
      })
    return () => {
      ro.disconnect()
      mo.disconnect()
    }
  }, [align, allowsMotion, measure])

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
    }
  }
  function track(event: PointerEvent<HTMLDivElement>) {
    const pending = gesture.current
    if (!pending || pending.id !== event.pointerId) return
    // A short horizontal start can still become a page scroll. Do not
    // commit to a different destination if the drag leaves the row vertically.
    const dx = Math.abs(event.clientX - pending.x)
    const dy = Math.abs(event.clientY - pending.y)
    if (
      dy >= 6 &&
      dy > dx &&
      (!pending.dragging || dy > event.currentTarget.clientHeight / 2)
    ) {
      suppressClick.current = true
      stop(event)
      return
    }
    if (!pending.dragging) {
      if (dx < 6 || !targets.current.length) return
      pending.dragging = true
      suppressClick.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    const { clientLeft } = event.currentTarget
    const localX =
      event.clientX -
      event.currentTarget.getBoundingClientRect().left -
      clientLeft
    const left = Math.min(...targets.current.map((t) => t.left))
    const right = Math.max(...targets.current.map((t) => t.left + t.width))
    const target = Math.min(
      right - width.get(),
      Math.max(left, localX - width.get() / 2)
    )
    if (allowsMotion()) {
      lift.set(1)
      x.set(target)
    }
  }
  function stop(event: PointerEvent<HTMLDivElement>, commit = false) {
    const pending = gesture.current
    if (!pending || pending.id !== event.pointerId) return
    gesture.current = null
    if (!pending.dragging) return
    if (commit) {
      const { clientLeft } = event.currentTarget
      const localX =
        event.clientX -
        event.currentTarget.getBoundingClientRect().left -
        clientLeft
      const nearest = targets.current.reduce<Target | undefined>(
        (best, t) =>
          !best ||
          Math.abs(t.left + t.width / 2 - localX) <
            Math.abs(best.left + best.width / 2 - localX)
            ? t
            : best,
        undefined
      )
      const next = nearest?.button.dataset.bottomTarget
      if (next !== undefined && next !== value) onValueChange(next)
    }
    // Restore the controlled value if the caller declines the gesture.
    align()
  }

  return (
    <nav
      aria-label={label}
      data-slot="lab-bottom-tab"
      className="mx-auto w-full max-w-[260px]"
    >
      <div
        ref={rail}
        className="relative flex touch-pan-y touch-pinch-zoom justify-between rounded-[38px] border bg-popover p-[5px] shadow-sm select-none"
        onPointerDown={start}
        onPointerMove={track}
        onPointerUp={(event) => stop(event, true)}
        onPointerCancel={stop}
        onLostPointerCapture={(event) => {
          // Touch first captures on the pressed child; transferring to the rail
          // bubbles a loss from that child, not a cancellation of this drag.
          if (event.target === event.currentTarget) stop(event)
        }}
        onPointerLeave={(event) => {
          if (!gesture.current?.dragging) stop(event)
        }}
        onClickCapture={(event) => {
          if (event.detail && suppressClick.current) {
            suppressClick.current = false
            event.preventDefault()
            event.stopPropagation()
          }
        }}
      >
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-[5px] left-0 rounded-full bg-muted dark:bg-muted/85"
          style={{ x, width, opacity: flatAlpha }}
        />
        <motion.span
          aria-hidden
          data-slot="lab-bottom-lens"
          className="pointer-events-none absolute inset-y-[5px] left-0 rounded-full border border-black/10 bg-[linear-gradient(155deg,rgba(255,255,255,.72),rgba(255,255,255,.24)_48%,rgba(0,0,0,.045))] shadow-[0_5px_14px_-5px_#0005,inset_0_1px_2px_#ffff,inset_0_-1px_1px_#fff9] backdrop-blur-[2px] dark:border-white/20 dark:bg-[linear-gradient(155deg,rgba(255,255,255,.17),rgba(255,255,255,.055)_48%,rgba(0,0,0,.12))] dark:shadow-[0_4px_10px_-4px_#0009,inset_0_1px_1px_#fff4,inset_0_-1px_1px_#fff1]"
          style={{
            x,
            width,
            y: lensY,
            scaleX: lensXScale,
            scaleY: lensYScale,
            opacity: lensAlpha,
          }}
        />
        {items.map((item) => {
          const current = value === item.value
          return (
            <button
              key={item.value}
              type="button"
              data-bottom-target={item.value}
              onClick={() => onValueChange(item.value)}
              aria-current={current ? "page" : undefined}
              className="relative grid h-10 min-w-0 flex-1 cursor-pointer place-items-center rounded-full text-[color:var(--ui-secondary-fg,var(--foreground))] outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                aria-hidden
                className="scale-[calc(var(--nav-current-scale)_+_var(--nav-lens-emphasis,0))] motion-safe:transition-[scale] motion-safe:duration-150 motion-safe:ease-out"
                style={
                  {
                    "--nav-current-scale": current ? 1.12 : 1,
                  } as React.CSSProperties
                }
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
