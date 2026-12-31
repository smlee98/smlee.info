"use client"

import { useEffect, useRef, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { NumberDisplay } from "@/features/smlee/components/number-value"
import { useMotionReduced } from "@/features/smlee/primitives"

export default function Example({
  sample,
  effect,
}: {
  sample: string
  effect?: string
}) {
  const [value, set] = useState(999),
    [decimal, change] = useState(false)
  const count = effect === "NumberCountUp"
  const reduced = useMotionReduced()
  const frame = useRef(0)
  const total = useRef(999)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  function adjust(by: number) {
    cancelAnimationFrame(frame.current)
    total.current += by
    const end = total.current
    if (!count || reduced) {
      set(end)
      return
    }
    const start = performance.now()
    function step(at: number) {
      const t = Math.max(0, Math.min(1, (at - start) / 390))
      set(Math.round(value + (end - value) * (1 - (1 - t) ** 3)))
      if (t < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }
  return (
    <div className="smlee-stack">
      <NumberDisplay
        value={value}
        unit="원"
        digits={decimal ? 2 : 0}
        animated={
          sample === "number-roll" ||
          effect === "NumberRoll" ||
          effect === "NumberSlot"
        }
      />
      <div className="smlee-row">
        <ActionButton onClick={() => adjust(count ? 100 : 1)}>
          {count ? "100원" : "1원"} 추가
        </ActionButton>
        <ActionButton
          variant="secondary"
          onClick={() => adjust(count ? -100 : -1)}
        >
          {count ? "100원" : "1원"} 빼기
        </ActionButton>
        <ActionButton variant="secondary" onClick={() => change(!decimal)}>
          소수점 {decimal ? "숨기기" : "표시"}
        </ActionButton>
      </div>
    </div>
  )
}
