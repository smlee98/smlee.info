"use client"

import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import type { Transition, Variants } from "motion/react"
import { AnimatePresence, motion } from "motion/react"

import { cn } from "@/lib/utils"

const motionPreference = "(prefers-reduced-motion: reduce)"
function subscribeMotion(listener: () => void) {
  const media = window.matchMedia(motionPreference)
  media.addEventListener("change", listener)
  return () => media.removeEventListener("change", listener)
}

const defaultVariants: Variants = {
  initial: { y: "-20%", opacity: 0, filter: "blur(1px)" },
  animate: {
    y: "0%",
    opacity: 1,
    filter: "blur(0px)",
  },
  exit: {
    y: "40%",
    opacity: 0,
    filter: "blur(1px)",
    transition: { ease: "easeOut" },
  },
}

type MotionElement = typeof motion.p | typeof motion.span | typeof motion.code

export type TextFlipProps = {
  /**
   * Motion element to render.
   * @defaultValue motion.p
   * */
  as?: MotionElement
  className?: string
  /** Array of children to cycle through. */
  children: React.ReactNode[]

  /**
   * Time in seconds between each flip.
   * @defaultValue 2
   * */
  interval?: number
  /**
   * Motion transition configuration.
   * @defaultValue { duration: 0.3 }
   * */
  transition?: Transition
  /** Motion variants for enter/exit animations. */
  variants?: Variants

  /** Controls whether the flip animation runs. */
  play?: boolean

  /** Called with the new index after each flip. */
  onIndexChange?: (index: number) => void
}

export function TextFlip({
  as: Component = motion.p,
  className,
  children,

  interval = 2,
  transition = { duration: 0.3 },
  variants = defaultVariants,
  play = true,

  onIndexChange,
}: TextFlipProps) {
  const [cycle, setCycle] = useState({
    index: 0,
    inFlight: false,
    interrupted: 0,
  })
  const notify = useRef(onIndexChange)
  const items = Children.toArray(children)
  const index = items.length ? cycle.index % items.length : 0
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionPreference).matches,
    () => false
  )
  const running = play && !reduced && items.length > 1
  // An idle pause preserves the current child, including its focus and state.
  if (!running && cycle.inFlight)
    setCycle({ ...cycle, inFlight: false, interrupted: cycle.interrupted + 1 })

  useEffect(() => {
    notify.current = onIndexChange
  }, [onIndexChange])
  useEffect(() => {
    if (!running) return
    const seconds = Number.isFinite(interval) && interval > 0 ? interval : 2
    const timer = window.setTimeout(() => {
      const next = (index + 1) % items.length
      setCycle((state) => ({ ...state, index: next, inFlight: true }))
      notify.current?.(next)
    }, seconds * 1000)
    return () => window.clearTimeout(timer)
  }, [running, index, interval, items.length])

  if (!items.length) return null
  return (
    <Component
      className={cn("inline-grid max-w-full min-w-0", className)}
      data-slot="text-flip"
    >
      {/* Measure plain labels without mounting a second copy of any child. */}
      {items.map((item, i) => {
        const text = isValidElement<{ children?: unknown }>(item)
          ? item.props.children
          : item
        if (typeof text !== "string" && typeof text !== "number") return null
        return (
          <span
            key={i}
            aria-hidden="true"
            data-reserve={text}
            className="invisible col-start-1 row-start-1 select-none before:content-[attr(data-reserve)]"
          />
        )
      })}
      <AnimatePresence key={cycle.interrupted} mode="wait" initial={false}>
        <motion.span
          key={index}
          data-slot="text-flip-current"
          onAnimationComplete={(definition) => {
            if (definition === "animate")
              setCycle((state) =>
                state.index === index && state.inFlight
                  ? { ...state, inFlight: false }
                  : state
              )
          }}
          className="col-start-1 row-start-1 min-w-0"
          initial="initial"
          animate="animate"
          exit="exit"
          transition={transition}
          variants={variants}
        >
          {items[index]}
        </motion.span>
      </AnimatePresence>
    </Component>
  )
}
