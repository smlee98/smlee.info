"use client"

import { useState } from "react"

import { Alert } from "@/features/smlee/components/alert"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example() {
  const [attempt, set] = useState(0)
  return (
    <div className="smlee-stack">
      <strong>정원 인터뷰.wav</strong>
      {attempt < 2 ? (
        <Alert
          tone="error"
          title="전송이 멈췄어요"
          detail="네트워크 연결이 끊어졌어요."
          onRetry={async () => {
            await new Promise((r) => setTimeout(r, 450))
            set(attempt + 1)
            if (!attempt) throw Error()
          }}
        />
      ) : (
        <ActionButton variant="secondary" onClick={() => set(0)}>
          전송 완료 · 다시 살펴보기
        </ActionButton>
      )}
    </div>
  )
}
