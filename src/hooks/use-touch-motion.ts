"use client"

import { useLayoutEffect, useMemo } from "react"
import { cancelFrame, frame } from "motion/react"

type Kind = "tab" | "switch"

function initial(x: number) {
  return {
    x,
    goal: x,
    velocity: 0,
    lift: 0,
    liftRate: 0,
    stay: 0,
    strain: 0,
    strainRate: 0,
    glide: 0,
    tint: x,
  }
}

export type TouchFrame = ReturnType<typeof initial>

// Tab positions are rail pixels. Switch positions are fractions of its travel.
// Integrate the position first, then use that frame's speed for the contour.
function controller(kind: Kind, paint: (state: TouchFrame) => void) {
  const tab = kind === "tab"
  const duration = tab ? 0.28 : 0.21
  const stiffness = tab ? 170 : 484
  const damping = tab ? 19.8 : 32.56
  const liftStiffness = tab ? 220 : 348
  const liftDamping = tab ? 22 : 27
  const m = initial(0)
  let last = 0
  let down = false
  let dragging = false
  let releaseSpeed = 0
  let unit = 1

  function render({ timestamp }: { timestamp: number }) {
    const dt = last
      ? Math.min(0.046, Math.max(0.001, (timestamp - last) / 1000))
      : 0.012
    last = timestamp
    const steps = Math.ceil(dt * 240)
    const h = dt / steps

    // Resolve against the controlled target, including a rejected change.
    // Crossing the selected centre must not abruptly discard the release speed.
    if (releaseSpeed) {
      const distance = m.goal - m.x
      if (tab || distance * releaseSpeed > 0) m.velocity = releaseSpeed
      releaseSpeed = 0
    }
    if (!dragging) {
      for (let i = 0; i < steps; i++) {
        m.velocity += ((m.goal - m.x) * stiffness - damping * m.velocity) * h
        m.x += m.velocity * h
      }
      if (
        Math.abs(m.goal - m.x) < 0.0006 * unit &&
        Math.abs(m.velocity) < 0.018 * unit
      ) {
        m.x = m.goal
        m.velocity = 0
      }
    }
    if (!tab) {
      m.tint += (m.goal - m.tint) * (1 - Math.exp(-19 * dt))
      if (Math.abs(m.tint - m.goal) < 0.001) m.tint = m.goal
    }
    m.glide *= Math.exp(-17 * dt)
    if (Math.abs(m.glide) < 0.001) m.glide = 0
    m.stay = Math.max(0, m.stay - dt)
    const speed = Math.abs(m.velocity) * (tab ? 1 : 22)
    const up = Number(down || m.stay > 0 || (speed > 90 && m.lift > 0.03))
    const wanted = tab
      ? Math.min(0.35, speed * 0.0009 + Math.abs(m.glide) * 0.34)
      : 0
    for (let i = 0; i < steps; i++) {
      m.liftRate +=
        ((up - m.lift) * liftStiffness - liftDamping * m.liftRate) * h
      m.lift += m.liftRate * h
      if (tab) {
        m.strainRate += ((wanted - m.strain) * 320 - 18 * m.strainRate) * h
        m.strain += m.strainRate * h
      }
    }
    if (Math.abs(m.lift - up) < 0.001 && Math.abs(m.liftRate) < 0.01) {
      m.lift = up
      m.liftRate = 0
    }
    if (Math.abs(m.strain - wanted) < 0.0007 && Math.abs(m.strainRate) < 0.01) {
      m.strain = wanted
      m.strainRate = 0
    }
    paint(m)
    if (
      m.stay ||
      m.x !== m.goal ||
      m.velocity ||
      m.lift !== up ||
      m.liftRate ||
      m.glide ||
      m.strain ||
      m.strainRate ||
      (!tab && m.tint !== m.goal)
    ) {
      frame.render(render)
    } else last = 0
  }

  function stop() {
    cancelFrame(render)
    last = releaseSpeed = 0
    down = dragging = false
  }

  return {
    stop,
    get position() {
      return m.x
    },
    reset(x: number) {
      stop()
      Object.assign(m, initial(x))
      paint(m)
    },
    press() {
      down = true
      // The pointer anchor was sampled here. Keep it fixed until drag or
      // release, even when the previous selection was still settling.
      m.goal = m.x
      m.velocity = 0
      releaseSpeed = 0
      m.stay = duration
      frame.render(render)
    },
    drag(x: number, velocity = 0) {
      dragging = true
      m.x = m.goal = m.tint = x
      m.velocity = 0
      m.glide = Math.max(-1, Math.min(1, velocity * 0.85))
      frame.render(render)
    },
    release(speed: number) {
      down = false
      releaseSpeed = dragging ? speed : 0
      dragging = false
      frame.render(render)
    },
    move(x: number, cellWidth = 1) {
      if (m.goal !== x && m.lift < (tab ? 0.58 : 0.6)) m.stay = duration
      unit = cellWidth
      m.goal = x
      frame.render(render)
    },
  }
}

export function useTouchMotion(kind: Kind, paint: (state: TouchFrame) => void) {
  const motion = useMemo(() => controller(kind, paint), [kind, paint])
  useLayoutEffect(() => motion.stop, [motion])
  return motion
}
