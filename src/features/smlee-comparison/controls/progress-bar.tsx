"use client"

import { useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import { Progress as ProgressPrimitive } from "radix-ui"

import styles from "./progress-bar.module.css"
import { cn } from "./utils"

function useProgress(target: number | null) {
  const [displayed, setDisplayed] = useState(target)
  const last = useRef(target)
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    function paint(value: number | null) {
      last.current = value
      setDisplayed(value)
    }
    function settle() {
      cancelAnimationFrame(frame)
      paint(target)
    }
    const start = last.current
    if (
      target === null ||
      target === 0 ||
      start === null ||
      target === start ||
      media.matches
    ) {
      settle()
      return
    }
    const began = performance.now()
    function tick(time: number) {
      if (target === null || start === null) return
      const fraction = Math.min(1, Math.max(0, (time - began) / 900))
      paint(start + (target - start) * (1 - (1 - fraction) ** 3))
      if (fraction < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    media.addEventListener("change", settle)
    return () => {
      cancelAnimationFrame(frame)
      media.removeEventListener("change", settle)
    }
  }, [target])
  return displayed
}

function ProgressBar({
  className,
  value = null,
  max = 100,
  label,
  ...props
}: ComponentProps<typeof ProgressPrimitive.Root> & { label?: string }) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const current =
    value !== null && Number.isFinite(value)
      ? Math.min(limit, Math.max(0, value))
      : null
  const displayed = useProgress(
    current === null ? null : (current / limit) * 100
  )
  const track = (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(styles.track, className)}
      value={current}
      max={limit}
      aria-label={label}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={styles.fill}
        style={{
          transform:
            displayed === null ? undefined : `translateX(-${100 - displayed}%)`,
        }}
      />
    </ProgressPrimitive.Root>
  )
  if (!label) return track
  const percent = displayed === null ? "확인 중" : Math.floor(displayed) + "%"
  return (
    <div className={styles.group}>
      <div className={styles.readout} aria-hidden="true">
        <span>{label}</span>
        <strong>{percent}</strong>
      </div>
      {track}
    </div>
  )
}

export { ProgressBar }
