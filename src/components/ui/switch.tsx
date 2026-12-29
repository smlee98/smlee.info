"use client"

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react"
import { useComposedRefs } from "motion/react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { allowsMotion, useHorizontalDrag } from "@/hooks/use-horizontal-drag"
import { useTouchMotion, type TouchFrame } from "@/hooks/use-touch-motion"

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const checked = (root: HTMLElement) => Number(root.dataset.state === "checked")

function Switch({
  className,
  children,
  asChild,
  ref,
  size = "default",
  ...props
}: ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default" | "lg"
}) {
  const [root, setRoot] = useState<HTMLButtonElement | null>(null)
  const control = useComposedRefs(ref, setRoot)
  const drag = useRef({ start: 0, travel: 1, at: 0, animate: false })

  const paint = useCallback(
    (m: TouchFrame) => {
      const node = root
      if (!node) return
      const x = clamp(m.x)
      const tint = clamp(m.tint)
      const flow = x === 1 ? 0 : Math.sin(x * Math.PI)
      const speed = Math.min(1, Math.abs(m.velocity) / 8.5)
      const light = 1 - (1 - clamp(m.lift)) * (1 - speed * 0.65) * (1 - flow)
      const mix = flow * flow * (3 - 2 * flow)
      const opacity = light * (0.32 + 0.15 * tint + 0.15 * flow)
      const style = node.style
      style.setProperty("--switch-position", String(x))
      style.setProperty("--switch-tint", String(tint))
      style.setProperty("--switch-lift", String(light))
      style.setProperty("--switch-stretch", String(speed * flow * 0.049))
      style.setProperty("--switch-flow", String(mix))
      style.setProperty(
        "--switch-light",
        36 + (x - 0.5) * 12 + Math.max(-9, Math.min(9, m.velocity)) + "%"
      )
      // Both colours are projected inside a single convex thumb.
      for (const edge of ["start", "end"]) {
        const amount = (tint * (1 - mix) + (edge === "start" ? mix : 0)) * 100
        style.setProperty(
          "--switch-reflection-" + edge,
          `color-mix(in srgb, color-mix(in srgb, var(--switch-wash, var(--switch-off)), var(--switch-on) ${amount}%) ${opacity * 100}%, transparent)`
        )
      }
    },
    [root]
  )
  const motion = useTouchMotion("switch", paint)

  const settle = useCallback(
    (node: HTMLElement) => {
      if (allowsMotion(node)) motion.move(checked(node))
      else motion.reset(checked(node))
    },
    [motion]
  )

  const cancel = useHorizontalDrag(root, {
    reset() {
      settle(root!)
    },
    start(_, box) {
      const node = root!
      const start = clamp(motion.position)
      const direction = getComputedStyle(node).direction === "rtl" ? -1 : 1
      drag.current = {
        start,
        at: start,
        animate: allowsMotion(node),
        travel: direction * Math.max(1, box.width - box.height),
      }
      if (drag.current.animate) motion.press()
    },
    move(_, delta) {
      const { start, travel } = drag.current
      drag.current.at = clamp(start + delta / travel)
      if (drag.current.animate) motion.drag(drag.current.at)
    },
    finish(commit, velocity, age) {
      const node = root!
      const { animate, travel } = drag.current
      if (animate)
        motion.release(
          commit && age < 80
            ? Math.max(-4.5, Math.min(4.5, (velocity * 1000) / travel))
            : 0
        )
      if (commit && Number(drag.current.at >= 0.5) !== checked(node))
        node.click()
      // If the controlled parent declines, settle at Radix's actual value.
      settle(node)
    },
  })

  useLayoutEffect(() => {
    if (!root) return
    const node = root
    motion.reset(checked(node))
    const sync = () => {
      cancel.current()
      settle(node)
    }
    // Also follows form resets, labels and changes outside the control.
    const observer = new MutationObserver(sync)
    observer.observe(node, {
      attributes: true,
      attributeFilter: ["data-state", "disabled"],
    })
    return () => observer.disconnect()
  }, [cancel, settle, root, motion])

  return (
    <SwitchPrimitive.Root
      {...props}
      ref={control}
      asChild={asChild}
      data-slot="switch"
      data-lab-switch=""
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-xl bg-muted outline-none ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ui-focus,var(--ring))] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-1 aria-invalid:ring-destructive",
        className
      )}
    >
      {asChild ? (
        children
      ) : (
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className="pointer-events-none absolute block"
        >
          {children}
        </SwitchPrimitive.Thumb>
      )}
    </SwitchPrimitive.Root>
  )
}

export { Switch }
