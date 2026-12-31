"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { KPI } from "@/features/smlee/components/kpi"

export default function Example({ sample }: { sample: string }) {
  const [period, set] = useState("지난주")
  return (
    <div className="smlee-stack">
      <ActionButton
        variant="secondary"
        onClick={() => set(period === "지난주" ? "지난달" : "지난주")}
      >
        {period} 기준 바꾸기
      </ActionButton>
      <KPI
        label="평균 대기"
        value={6}
        previous={period === "지난주" ? 4 : 0}
        period={period}
        unit="분"
        better="down"
      />
      {sample === "kpi-group" && (
        <KPI
          label="방문 수"
          value={140}
          previous={period === "지난주" ? 140 : 94}
          period={period}
          unit="회"
          better="up"
        />
      )}
      {sample === "trend-chip" && (
        <KPI
          label="해결 시간"
          value={12}
          previous={period === "지난주" ? 16 : 12}
          unit="분"
          better="down"
          period={period}
        />
      )}
    </div>
  )
}
