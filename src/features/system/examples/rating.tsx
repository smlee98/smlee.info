"use client"

import { useRef, useState, type PointerEvent } from "react"
import { Star } from "lucide-react"
import { RadioGroup } from "radix-ui"

import { Button } from "@/components/sml/button"

const words = [
  "평점을 골라 주세요.",
  "아쉬워요.",
  "조금 아쉬워요.",
  "괜찮아요.",
  "좋아요.",
  "아주 좋아요.",
]
export default function Example() {
  const [score, setScore] = useState(4)
  const [preview, setPreview] = useState<number>()
  const grip = useRef<number | null>(null)
  function at(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    if (
      e.clientY < box.top - 20 ||
      e.clientY > box.bottom + 20 ||
      e.clientX < box.left - 20 ||
      e.clientX > box.right + 20
    )
      return
    return Math.max(
      1,
      Math.min(5, Math.floor(((e.clientX - box.left) / box.width) * 5) + 1)
    )
  }
  function cancel() {
    grip.current = null
    setPreview(undefined)
  }
  return (
    <div className="grid justify-items-center gap-1">
      <RadioGroup.Root
        aria-label="만족도"
        value={String(score)}
        onValueChange={(value) => {
          setScore(Number(value))
          setPreview(undefined)
        }}
        className="grid touch-none grid-cols-5 select-none"
        onPointerDown={(e) => {
          if (e.isPrimary && e.button === 0) {
            grip.current = e.pointerId
            e.currentTarget.setPointerCapture(e.pointerId)
            setPreview(at(e))
          }
        }}
        onPointerMove={(e) => {
          if (grip.current === e.pointerId || e.pointerType === "mouse")
            setPreview(at(e))
        }}
        onPointerLeave={() => {
          if (grip.current === null) setPreview(undefined)
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onPointerUp={(e) => {
          if (grip.current !== e.pointerId) return
          const next = at(e)
          cancel()
          if (next) {
            setScore(next)
            e.currentTarget
              .querySelectorAll("button")
              [next - 1]?.focus({ preventScroll: true })
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") cancel()
          setPreview(undefined)
        }}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <RadioGroup.Item
            key={n}
            value={String(n)}
            aria-label={n + "점"}
            className="grid size-11 place-items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Star
              aria-hidden
              className={
                n <= (preview ?? score)
                  ? "size-7 fill-amber-400 text-amber-600 dark:text-amber-400"
                  : "size-7 text-foreground/45"
              }
            />
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      <div className="flex items-center gap-2 text-[15px]">
        <output className="font-semibold tabular-nums">{score}점</output>
        <span>{words[score]}</span>
      </div>
      <Button variant="ghost" disabled={!score} onClick={() => setScore(0)}>
        평점 지우기
      </Button>
    </div>
  )
}
