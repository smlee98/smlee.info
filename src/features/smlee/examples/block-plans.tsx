"use client"

import { useState } from "react"

import { PlansFlow } from "@/features/smlee/blocks/block-plans"

export default function Example() {
  const plans = [
    {
      id: "basic",
      name: "기본",
      monthly: 12000,
      annual: 120000,
      benefits: ["저장 공간 20GB", "개인 작업실"],
    },
    {
      id: "team",
      name: "모임",
      monthly: 24000,
      annual: 240000,
      benefits: ["저장 공간 80GB", "멤버 5명"],
    },
  ]
  const [current, setCurrent] = useState("basic")
  return (
    <div className="smlee-stack">
      <p className="smlee-muted">
        예시 요금이에요. 실제 결제는 이루어지지 않아요.
      </p>
      <PlansFlow
        plans={plans}
        currentId={current}
        onQuote={async (id, annual) => {
          const p = plans.find((x) => x.id === id)!
          return {
            total: annual ? p.annual : p.monthly,
            effective: new Date(2026, 6, 1),
          }
        }}
        onChange={async (id) => setCurrent(id)}
      />
    </div>
  )
}
