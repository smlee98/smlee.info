"use client"

import { useState } from "react"

import { Checkbox } from "@/features/smlee/components/checkbox"
import { KPI } from "@/features/smlee/components/kpi"
import { TrendChart } from "@/features/smlee/components/line-chart"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"

import "./screens.css"

const series = [
  [12, 21, 13, 36, 22, 41, 51],
  [18, 12, 25, 24, 37, 33, 47],
  [31, 33, 28, 41, 52, 42, 63],
]
const labels = ["월", "화", "수", "목", "금", "토", "일"]
export default function Activity({ sample }: { sample: string }) {
  const [period, select] = useState(2)
  const [picked, inspect] = useState(0)
  const [compare, toggle] = useState(sample === "block-comparison")
  const values = series[period],
    previous = series[period - 1]
  const sum = (v: number[]) => v.reduce((a, b) => a + b, 0)
  return (
    <div className="smlee-stack">
      <div className="smlee-row">
        <NativeSelect
          aria-label="조회 기간"
          value={period}
          onChange={(e) => select(Number(e.target.value))}
        >
          <NativeSelectOption value="1">지난주</NativeSelectOption>
          <NativeSelectOption value="2">이번 주</NativeSelectOption>
        </NativeSelect>
        <Checkbox label="직전 주와 비교" checked={compare} onChange={toggle} />
      </div>
      <KPI
        label="여행기 저장"
        period={period === 2 ? "이번 주" : "지난주"}
        value={sum(values)}
        previous={sum(previous)}
        better="up"
        unit="회"
      />
      <TrendChart
        labels={labels}
        series={[
          { label: "선택 기간", values },
          ...(compare ? [{ label: "직전 주", values: previous }] : []),
        ]}
        mode="line"
        onInspect={(i) => {
          if (i >= 0 && i < 7) inspect(i)
        }}
      />
      <p role="status">
        {labels[picked]}요일에는 {values[picked]}명이 여행기를 저장했어요.
        {compare && ` 직전 주에는 ${previous[picked]}명이었어요.`}
      </p>
    </div>
  )
}
