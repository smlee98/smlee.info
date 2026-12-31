"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { TrendChart } from "@/features/smlee/components/line-chart"

export default function Example({ sample }: { sample: string }) {
  const [stack, set] = useState(false)
  return (
    <div className="smlee-stack">
      <TrendChart
        labels={["월", "화", "수", "목", "금"]}
        series={[
          { label: "방문", values: [18, 24, null, 0, 30] },
          { label: "대출", values: [8, 12, 16, 0, 20] },
        ]}
        mode={
          sample === "area-chart"
            ? stack
              ? "stack"
              : "area"
            : sample === "composed-chart"
              ? "mixed"
              : "line"
        }
        onInspect={() => {}}
      />
      {sample === "area-chart" && (
        <ActionButton variant="secondary" onClick={() => set(!stack)}>
          {stack ? "개별 보기" : "누적 보기"}
        </ActionButton>
      )}
    </div>
  )
}
