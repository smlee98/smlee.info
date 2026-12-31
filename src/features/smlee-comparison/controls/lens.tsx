"use client"

import * as React from "react"

import glass from "./glass.module.css"

export const minimumLift = 280
const fadeTime = 180

export function stretchTarget(velocity: number) {
  return Math.min(1.35, 1 + Math.abs(velocity) * 0.0009)
}

export function spring(
  position: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  seconds: number
) {
  // Subdivide a slow frame so the spring stays stable on a busy main thread.
  const steps = Math.max(1, Math.ceil(seconds * 120))
  const dt = seconds / steps
  for (let i = 0; i < steps; i++) {
    velocity += ((target - position) * stiffness - damping * velocity) * dt
    position += velocity * dt
  }
  return { position, velocity }
}

function trackGeometry(lens: HTMLSpanElement) {
  const thumb = lens.closest<HTMLElement>(
    '[data-slot="switch-thumb"],[data-slot="slider-thumb"]'
  )
  const root = lens.closest<HTMLElement>("[data-sample]")
  if (!root || !thumb) return
  const track = (
    root.querySelector<HTMLElement>('[data-slot="slider-track"]') ?? root
  ).getBoundingClientRect()
  const fill = root
    .querySelector<HTMLElement>('[data-slot="slider-range"]')
    ?.getBoundingClientRect()
  const box = thumb.getBoundingClientRect()
  const center = box.left + box.width / 2
  const style = lens.style
  style.setProperty("--lens-offset", track.left - center + "px")
  style.setProperty("--lens-width", track.width + "px")
  style.setProperty("--lens-height", (fill ? track.height : 28) + "px")
  style.setProperty("--lens-fill", (fill?.width ?? track.width) + "px")
  return center
}

export function useLens(enabled: boolean, pressed: boolean) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const frame = React.useRef(0)
  const until = React.useRef(0)
  const running = React.useRef(false)
  const motion = React.useRef({
    lift: 0,
    liftVelocity: 0,
    stretch: 1,
    stretchVelocity: 0,
  })
  const cancel = React.useCallback(() => {
    cancelAnimationFrame(frame.current)
    running.current = false
    const node = ref.current
    if (node) {
      node.removeAttribute("data-lens-active")
      node.removeAttribute("data-lens-fading")
      node.removeAttribute("style")
    }
    motion.current = {
      lift: 0,
      liftVelocity: 0,
      stretch: 1,
      stretchVelocity: 0,
    }
  }, [])
  React.useLayoutEffect(() => cancel, [enabled, cancel])
  React.useLayoutEffect(() => {
    const node = ref.current
    if (!enabled || !node) return
    if (!pressed) {
      running.current = false
      return
    }
    if (
      getComputedStyle(node).display === "none" ||
      node.closest('[data-reduced="true"],[data-motion-off="true"]') ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return
    cancelAnimationFrame(frame.current)
    running.current = true
    let previous = performance.now()
    until.current = previous + minimumLift
    let center = trackGeometry(node)
    const isSwitch = !!node.closest('[data-slot="switch"]')
    const liftX = isSwitch ? 1.5 : 1.4
    const liftY = isSwitch ? 1.5 : 1.58
    const scale = (lift: number, axis: number) => 1 + lift * (axis - 1)
    let fade = 0
    node.style.setProperty(
      "--lens-x",
      String(scale(motion.current.lift, liftX) * motion.current.stretch)
    )
    node.style.setProperty(
      "--lens-y",
      String(
        scale(motion.current.lift, liftY) *
          (1 - (motion.current.stretch - 1) * 0.6)
      )
    )
    node.dataset.lensActive = "true"
    node.removeAttribute("data-lens-fading")
    function paint(now: number) {
      if (
        !node?.isConnected ||
        getComputedStyle(node).display === "none" ||
        node.closest('[data-reduced="true"],[data-motion-off="true"]')
      ) {
        cancel()
        return
      }
      const elapsed = Math.max(1, now - previous)
      const dt = Math.min(0.05, elapsed / 1000)
      const next = trackGeometry(node)
      const speed =
        center === undefined || next === undefined
          ? 0
          : ((next - center) * 1000) / elapsed
      center = next
      previous = now
      const m = motion.current
      const lifted = running.current || now < until.current
      if (!lifted && !fade) {
        fade = now
        node.dataset.lensFading = "true"
      }
      if (fade && now - fade >= fadeTime) {
        cancel()
        return
      }
      const lift = spring(m.lift, m.liftVelocity, lifted ? 1 : 0, 220, 22, dt)
      const stretch = spring(
        m.stretch,
        m.stretchVelocity,
        lifted ? stretchTarget(speed) : 1,
        320,
        9,
        dt
      )
      motion.current = {
        lift: lift.position,
        liftVelocity: lift.velocity,
        stretch: stretch.position,
        stretchVelocity: stretch.velocity,
      }
      const x = Math.min(1.35, Math.max(0.94, stretch.position))
      node.style.setProperty(
        "--lens-x",
        String(scale(lift.position, liftX) * x)
      )
      node.style.setProperty(
        "--lens-y",
        String(scale(lift.position, liftY) * (1 - (x - 1) * 0.6))
      )
      frame.current = requestAnimationFrame(paint)
    }
    frame.current = requestAnimationFrame(paint)
  }, [enabled, pressed, cancel])
  const lens = enabled ? (
    <span ref={ref} className={glass.lens} aria-hidden data-lens="">
      <span data-lens-track="" />
    </span>
  ) : null
  return { lens, cancel }
}
