"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Separator } from "@/features/smlee/primitives/separator"

export default function Surface({ sample }: { sample: string }) {
  const [line, toggle] = useState(sample === "separator")
  return (
    <div className="smlee-stack">
      <div className="smlee-row">
        <ActionButton
          variant="secondary"
          aria-pressed={!line}
          onClick={() => toggle(false)}
        >
          면으로 나누기
        </ActionButton>
        <ActionButton
          variant="secondary"
          aria-pressed={line}
          onClick={() => toggle(true)}
        >
          선으로 나누기
        </ActionButton>
      </div>
      <div
        style={{
          padding: "22px 18px",
          background: line ? "transparent" : "var(--smlee-surface-canvas)",
          borderRadius: line ? 0 : 14,
        }}
      >
        <span className="smlee-caption">예약자</span>
        <h3 className="smlee-title">하늘 님 · 2인</h3>
      </div>
      {line && <Separator />}
      <div
        style={{
          padding: "22px 18px",
        }}
      >
        <span className="smlee-caption">받을 곳</span>
        <p>해솔항 2번 매표소</p>
      </div>
    </div>
  )
}
