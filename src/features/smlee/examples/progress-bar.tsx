"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Progress } from "@/features/smlee/components/progress-bar"

export default function Example({ sample }: { sample: string }) {
  const [count, set] = useState(6),
    [limit, change] = useState(15)
  return (
    <div className="smlee-stack">
      <Progress
        label={sample === "progress-ring" ? count + "장 전송" : "사진 전송"}
        value={count}
        max={limit}
        unit="장"
        variant={sample === "progress-bar" ? "bar" : "ring"}
      />
      <div className="smlee-row">
        <ActionButton onClick={() => set(count === limit ? 0 : count + 1)}>
          {count === limit ? "다시 시작" : "한 장 더 전송"}
        </ActionButton>
        <ActionButton
          variant="secondary"
          onClick={() => {
            change(limit === 15 ? 20 : 15)
            set(Math.min(15, count))
          }}
        >
          목표 {limit === 15 ? 20 : 15}장
        </ActionButton>
      </div>
    </div>
  )
}
