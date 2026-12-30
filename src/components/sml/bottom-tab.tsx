"use client"

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"

import { allowsMotion, useHorizontalDrag } from "@/hooks/use-horizontal-drag"
import { useTouchMotion, type TouchFrame } from "@/hooks/use-touch-motion"

type Target = { button: HTMLButtonElement; center: number; width: number }

function selected(cells: Target[]) {
  return cells.find(({ button }) => button.hasAttribute("aria-current"))
}

function nearest(cells: Target[], x: number) {
  return cells.reduce((best, cell) =>
    Math.abs(cell.center - x) <= Math.abs(best.center - x) ? cell : best
  )
}

function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n))
}

function smooth(n: number) {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}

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
  const [rail, setRail] = useState<HTMLDivElement | null>(null)
  const targets = useRef<Target[]>([])
  const destination = useRef(0)
  const grip = useRef({
    left: 0,
    scale: 1,
    at: 0,
    direction: 0,
    animate: false,
    from: null as number | null,
  })

  const paint = useCallback(
    (m: TouchFrame) => {
      const row = rail
      const cells = targets.current
      const first = cells[0]
      const last = cells.at(-1)
      if (!row || !first || !last || !first.width) return
      const overhang = first.width * 0.055
      const center = clamp(
        m.x,
        Math.min(first.center, last.center) - overhang,
        Math.max(first.center, last.center) + overhang
      )
      const rise = clamp(m.lift)
      const speed = clamp(m.strain / 0.35)
      const w = first.width * (1 + (0.3 + 0.157 * speed) * rise)
      const h = 45 + (13.5 - 2.6 * speed) * rise
      const min =
        Math.min(first.center, last.center) - first.width / 2 - 14 * rise
      const max =
        Math.max(first.center, last.center) + last.width / 2 + 14 * rise - w
      const style = row.style
      style.setProperty("--tab-x", center - first.width / 2 + "px")
      style.setProperty("--tab-width", first.width + "px")
      style.setProperty("--tab-flat", String(1 - smooth(rise * 1.25)))
      style.setProperty("--tab-light", String(clamp(rise * 1.38)))
      // Change the box itself so the caps stay circular during a long throw.
      style.setProperty("--lens-width", w + "px")
      style.setProperty("--lens-height", h + "px")
      style.setProperty("--lens-x", clamp(center - w / 2, min, max) + "px")
      style.setProperty("--lens-y", (45 - h) / 2 - 0.65 * rise + "px")

      const closest = nearest(cells, center)
      for (const cell of cells) {
        const distance = center - cell.center
        const power =
          rise * smooth(1 - Math.abs(distance) / Math.min(40, cell.width))
        const color =
          smooth(1 - Math.abs(distance) / (cell.width * 0.63)) *
          (1 - 0.36 * rise)
        const button = cell.button
        button.toggleAttribute("data-nearest", cell === closest)
        button.style.setProperty("--nav-lens-emphasis", String(power * 0.28))
        button.style.setProperty("--nav-ink", color * 100 + "%")
        button.style.setProperty(
          "--nav-drift",
          clamp(-distance * 0.044, -1.2, 1.2) * power + "px"
        )
      }
    },
    [rail]
  )
  const motion = useTouchMotion("tab", paint)

  const align = useCallback(
    (snap = false) => {
      const current = selected(targets.current)
      if (!current || !rail) return
      destination.current = current.center
      if (snap || !allowsMotion(rail)) motion.reset(current.center)
      else motion.move(current.center, current.width)
    },
    [motion, rail]
  )

  const measure = useCallback(
    (bounds?: DOMRect) => {
      if (!rail) return false
      const row = rail
      const rect = bounds ?? row.getBoundingClientRect()
      const scale = rect.width ? row.offsetWidth / rect.width : 1
      grip.current.left = rect.left
      grip.current.scale = scale
      const previous = targets.current
      targets.current = Array.from(
        row.querySelectorAll<HTMLButtonElement>("[data-bottom-target]"),
        (button) => {
          const box = button.getBoundingClientRect()
          return {
            button,
            center: (box.left + box.width / 2 - rect.left) * scale,
            width: box.width * scale,
          }
        }
      )
      return (
        previous.length !== targets.current.length ||
        targets.current.some(
          (cell, i) =>
            cell.center !== previous[i]?.center ||
            cell.width !== previous[i]?.width
        )
      )
    },
    [rail]
  )

  const cancel = useHorizontalDrag(rail, {
    reset() {
      align(true)
    },
    start(clientX, box) {
      if (measure(box)) align(true)
      const cells = targets.current
      if (!cells.length) return
      const g = grip.current
      const hit = nearest(cells, (clientX - g.left) * g.scale)
      // A drag on the selected cell preserves where the user grabbed it.
      // Another cell is a direct target, even while the previous move settles.
      g.from = hit === selected(cells) ? motion.position : null
      g.at = g.from ?? (clientX - g.left) * g.scale
      g.animate = allowsMotion(rail!)
      if (g.animate) motion.press()
    },
    move(clientX, delta, velocity) {
      const cells = targets.current
      const last = cells.at(-1)
      if (!last) return
      const g = grip.current
      const x =
        g.from === null
          ? (clientX - g.left) * g.scale
          : g.from + delta * g.scale
      const at = clamp(
        x,
        Math.min(cells[0].center, last.center),
        Math.max(cells[0].center, last.center)
      )
      g.direction = Math.sign(at - g.at)
      g.at = at
      if (g.animate) motion.drag(g.at, velocity * g.scale)
    },
    finish(commit, velocity, age) {
      const cells = targets.current
      if (!cells.length) return
      const g = grip.current
      const interval =
        cells.length > 1 ? Math.abs(cells[1].center - cells[0].center) : 0
      const limit = 5 * interval
      const recent = velocity * g.scale * 1000
      const hasMomentum = commit && recent * g.direction > 0
      // A reversal can leave the smoothed velocity pointing the wrong way.
      // Only project the destination, never the position under the pointer.
      const projected =
        hasMomentum && age < 72 ? clamp(recent, -limit, limit) * 0.024 : 0
      const target = nearest(cells, g.at + projected)
      const speed = hasMomentum
        ? clamp(recent, -5 * target.width, 5 * target.width) *
          smooth((100 - age) / 60) *
          (0.72 + 0.28 * smooth(Math.abs(target.center - g.at) / 12))
        : 0
      if (g.animate) motion.release(speed)
      if (commit) {
        const { button } = target
        const next = button.dataset.bottomTarget
        button.focus({ preventScroll: true })
        if (next !== undefined && next !== value) onValueChange(next)
      }
      align()
    },
  })

  useLayoutEffect(() => {
    const resize = measure()
    if (resize || destination.current !== selected(targets.current)?.center) {
      cancel.current()
      align(resize)
    }
  }, [items, value, align, measure, cancel])

  useLayoutEffect(() => {
    if (!rail) return
    const row = rail
    const ro = new ResizeObserver(() => {
      if (measure()) {
        cancel.current()
        align(true)
      }
    })
    ro.observe(row)
    return () => ro.disconnect()
  }, [align, cancel, measure, rail])

  const index = items.findIndex((item) => item.value === value)
  return (
    <nav
      aria-label={label}
      data-slot="lab-bottom-tab"
      className="mx-auto w-full max-w-[274px]"
    >
      <div
        ref={setRail}
        data-slot="lab-bottom-rail"
        className="relative flex touch-pan-y touch-pinch-zoom select-none"
        style={
          { "--tab-count": items.length, "--tab-index": index } as CSSProperties
        }
      >
        <span aria-hidden data-slot="lab-bottom-selection" hidden={index < 0} />
        <span aria-hidden data-slot="lab-bottom-lens" hidden={index < 0} />
        {items.map((item, i) => (
          <button
            key={item.value}
            type="button"
            data-bottom-target={item.value}
            onClick={() => {
              if (item.value !== value) onValueChange(item.value)
            }}
            onKeyDown={(event) => {
              const next = {
                ArrowLeft: (i + items.length - 1) % items.length,
                ArrowRight: (i + 1) % items.length,
                Home: 0,
                End: items.length - 1,
              }[event.key]
              if (next === undefined) return
              event.preventDefault()
              targets.current[next]?.button.focus({ preventScroll: true })
              if (items[next].value !== value) onValueChange(items[next].value)
            }}
            aria-current={value === item.value ? "page" : undefined}
            className="relative grid h-[45px] min-w-0 flex-1 cursor-pointer place-items-center rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span aria-hidden data-slot="lab-bottom-icon">
              {item.icon}
            </span>
            <span className="sr-only">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
