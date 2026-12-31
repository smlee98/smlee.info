"use client"

import { useState } from "react"

import { BarChart } from "@/features/smlee/components/bar-chart"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example() {
  const [vertical, set] = useState(false),
    [index, choose] = useState(0)
  const items = [8, -3, 0, null].map((value, i) => ({
    label: ["종로", "성수", "연남", "가산"][i],
    value,
  }))
  return (
    <div className="smlee-stack">
      <strong>지점별 재고 변화 · {items[index].label}</strong>
      <BarChart
        items={items}
        orientation={vertical ? "vertical" : "horizontal"}
        onPick={choose}
      />
      <ActionButton variant="secondary" onClick={() => set(!vertical)}>
        {vertical ? "가로" : "세로"}로 보기
      </ActionButton>
    </div>
  )
}
