"use client"

import { useState } from "react"

import { GoalFlow } from "@/features/smlee/blocks/block-goal"

export default function Example() {
  const [target, setTarget] = useState(150)
  return (
    <div className="smlee-stack">
      <GoalFlow
        actual={126}
        target={target}
        onSave={async (value) => setTarget(value)}
      />
      <p className="smlee-caption smlee-muted">저장된 목표 {target}명</p>
    </div>
  )
}
