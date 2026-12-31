"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Meter } from "@/features/smlee/components/meter"

export default function Example() {
  const [v, set] = useState(52)
  return (
    <div className="smlee-stack">
      <Meter label="녹음 시간" limit={60} value={v} unit="분" />
      <div className="smlee-row">
        <ActionButton onClick={() => set(v + 12)}>12분 추가</ActionButton>
        <ActionButton variant="secondary" onClick={() => set(0)}>
          초기화
        </ActionButton>
      </div>
    </div>
  )
}
