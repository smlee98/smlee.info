"use client"

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react"

export const ReduceMotion = createContext(false)
const query = "(prefers-reduced-motion: reduce)"
function subscribe(cb: () => void) {
  const motion = window.matchMedia(query)
  motion.addEventListener("change", cb)
  return () => motion.removeEventListener("change", cb)
}
export function useMotionReduced() {
  const preference = useContext(ReduceMotion)
  const system = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => true
  )
  return preference || system
}
export function useAnnouncement(): [string, (message: string) => void] {
  const [notice, tell] = useState("")
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return [
    notice,
    (message) => {
      clearTimeout(timer.current)
      tell(message)
      timer.current = window.setTimeout(() => tell(""), 3500)
    },
  ]
}
export function useDrag(
  onPoint: (
    x: number,
    y: number,
    phase: "start" | "move" | "end" | "cancel"
  ) => void
) {
  const active = useRef<number | null>(null)
  function point(
    e: PointerEvent<HTMLElement>,
    phase: Parameters<typeof onPoint>[2]
  ) {
    if (phase === "start") {
      if (!e.isPrimary || e.button !== 0 || active.current !== null) return
      active.current = e.pointerId
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (e.pointerId !== active.current) return
    if (phase === "cancel" || phase === "end") active.current = null
    const box = e.currentTarget.getBoundingClientRect()
    const fraction = (n: number, d: number) =>
      Math.max(0, Math.min(1, n / Math.max(d, 1)))
    onPoint(
      fraction(e.clientX - box.left, box.width),
      fraction(e.clientY - box.top, box.height),
      phase
    )
  }
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => point(e, "start"),
    onPointerMove: (e: PointerEvent<HTMLElement>) => point(e, "move"),
    onPointerUp: (e: PointerEvent<HTMLElement>) => point(e, "end"),
    onLostPointerCapture: (e: PointerEvent<HTMLElement>) => point(e, "cancel"),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => point(e, "cancel"),
  }
}
