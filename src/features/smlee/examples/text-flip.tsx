"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { useMotionReduced } from "@/features/smlee/primitives"

import "./type-effects.css"

const lines = [
  "바람이 잦아들었어요.",
  "이제 출항할 수 있어요.",
  "오늘은 잔잔한 항해예요.",
]
export default function TypeEffects({
  sample,
  effect,
}: {
  sample: string
  effect?: string
}) {
  const [index, next] = useState(0)
  const [still, stop] = useState(false)
  const reduced = useMotionReduced()
  const grouped = effect === "TextStagger"
  const animateWords = grouped || sample === "text-typing"
  const text = sample === "marquee" ? lines.join("　") : lines[index]
  return (
    <div className="smlee-stack">
      <div
        className="smlee-type-window"
        data-fx={still || reduced ? "still" : grouped ? "stagger" : sample}
      >
        <p className="smlee-title" key={index}>
          {animateWords && <span className="sr-only">{text}</span>}
          {animateWords
            ? (grouped ? text.split(/(?<= )/) : Array.from(text)).map(
                (c, i) => (
                  <span
                    aria-hidden="true"
                    key={i}
                    style={{ animationDelay: i * (grouped ? 130 : 62) + "ms" }}
                  >
                    {c}
                  </span>
                )
              )
            : text}
        </p>
        {effect === "MarqueeCross" && !still && !reduced && (
          <p aria-hidden="true" key={"return-" + index}>
            윤슬섬에서 오후 4시에 출발해요.　해솔항까지 45분 걸려요.
          </p>
        )}
      </div>
      <div className="smlee-row">
        <ActionButton onClick={() => next((index + 1) % 3)}>
          {sample === "marquee" ? "처음부터" : "다음 문장"}
        </ActionButton>
        <ActionButton
          variant="secondary"
          disabled={reduced}
          aria-pressed={still || reduced}
          onClick={() => stop(!still)}
        >
          동작 줄이기
        </ActionButton>
      </div>
    </div>
  )
}
