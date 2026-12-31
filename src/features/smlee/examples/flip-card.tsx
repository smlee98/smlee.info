"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { useMotionReduced } from "@/features/smlee/primitives"

import "./surface-effects.css"

export default function Ticket({ sample }: { sample: string }) {
  const reduced = useMotionReduced()
  const [back, flip] = useState(false)
  const [feedback, tell] = useState("")
  const dot = sample === "dot-grid-spotlight"
  return (
    <div className="smlee-stack">
      <ActionButton
        variant="plain"
        type="button"
        className="smlee-pass"
        data-kind={sample}
        aria-pressed={back}
        onClick={() => {
          flip(!back)
          if (sample === "haptic") {
            const vibrated = !reduced && navigator.vibrate?.(15)
            tell(
              vibrated ? "진동을 요청했어요." : "진동 없이 탑승권을 뒤집었어요."
            )
          }
        }}
        onPointerMove={(e) => {
          if (reduced || !["holo-card", "dot-grid-spotlight"].includes(sample))
            return
          const box = e.currentTarget.getBoundingClientRect()
          const x = (e.clientX - box.left) / box.width,
            y = (e.clientY - box.top) / box.height
          const style = e.currentTarget.style
          style.setProperty("--pass-x", x * 100 + "%")
          style.setProperty("--pass-y", y * 100 + "%")
          if (!dot)
            style.transform = `perspective(620px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg)`
        }}
        onPointerLeave={(e) =>
          e.currentTarget.style.removeProperty("transform")
        }
      >
        <span key={String(back)}>
          <small>{back ? "탑승구 2번" : "탑승권　A 027"}</small>
          <b>{back ? "12:20까지 탑승" : "해솔항 → 윤슬섬"}</b>
          {back ? "신분증을 준비해 주세요" : "5월 16일　12:30"}
        </span>
      </ActionButton>
      <div role="status" className="smlee-muted smlee-caption">
        {feedback || "탑승권을 누르면 반대쪽을 볼 수 있어요."}
      </div>
    </div>
  )
}
