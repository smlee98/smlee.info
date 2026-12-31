"use client"

import { useState } from "react"

import { FeedbackFlow } from "@/features/smlee/blocks/block-feedback"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example() {
  const [failed, setFailed] = useState(false)
  const [key, setKey] = useState(0)
  return (
    <div className="smlee-stack">
      <FeedbackFlow
        key={key}
        subject="자료 탐색"
        maxLength={160}
        onSubmit={async () => {
          if (!failed) {
            setFailed(true)
            throw Error()
          }
        }}
      />
      <ActionButton variant="secondary" onClick={() => setKey((v) => v + 1)}>
        새 평가 작성
      </ActionButton>
    </div>
  )
}
