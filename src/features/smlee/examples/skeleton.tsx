"use client"

import { useEffect, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Loading } from "@/features/smlee/components/skeleton"

export default function Example({
  sample,
  effect,
}: {
  sample: string
  effect?: string
}) {
  const [busy, set] = useState(true)
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => set(false), 2200)
    return () => clearTimeout(timer)
  }, [busy])
  const reply = sample === "chat-loader" || effect === "DotLoader"
  return (
    <div className="smlee-stack">
      <Loading
        label={
          effect === "SearchLoader"
            ? "공연 일정을 찾는 중이에요."
            : reply
              ? "답변을 준비해요"
              : "공연 정보를 읽고 있어요"
        }
        busy={busy}
        variant={
          reply
            ? "reply"
            : sample === "spinner"
              ? "spin"
              : sample === "loader"
                ? "rays"
                : "rows"
        }
      >
        <div style={{ minHeight: 78 }}>
          {reply ? "공연은 오후 7시에 시작해요." : "실내악 연주회 · 오후 7시"}
        </div>
      </Loading>
      <ActionButton variant="secondary" onClick={() => set(!busy)}>
        {busy ? "지금 보기" : "다시 불러오기"}
      </ActionButton>
    </div>
  )
}
