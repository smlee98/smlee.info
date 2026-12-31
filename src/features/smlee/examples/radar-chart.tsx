"use client"

import { useState } from "react"

import { RadarChart } from "@/features/smlee/components/radar-chart"

export default function Example() {
  const [axis, set] = useState(0),
    axes = ["리듬", "음정", "박자", "표현", "호흡"]
  return (
    <div className="smlee-stack">
      <strong>기타 연습 · {axes[axis]} 비교</strong>
      <RadarChart
        axes={axes}
        max={5}
        series={[
          { name: "전", scores: [3, 4, 2, 4, 3] },
          { name: "후", scores: [5, 4, 4, 3, 4] },
        ]}
        onInspect={set}
      />
    </div>
  )
}
