"use client"

import { useState } from "react"

import { RadarChart } from "@/components/ui/chart"
import { Button } from "@/components/sml/button"
import { ChartValues, chartValueSpace } from "@/components/sml/chart-values"

const data = [
  { label: "사용성", before: 72, after: 88 },
  { label: "속도", before: 65, after: 90 },
  { label: "서비스 신뢰도", before: 84, after: 86 },
  { label: "정보 가독성", before: 80, after: 92 },
  { label: "화면 탐색 편의성", before: 58, after: 82 },
]
const series = [
  {
    key: "before",
    label: "개편 전",
  },
  { key: "after", label: "개편 후" },
]

export default function Example() {
  const [index, setIndex] = useState(0)
  const selected = data[index]
  return (
    <div className="grid w-full max-w-[30rem] gap-3">
      <div className="grid gap-1">
        <span className="text-sm text-muted-foreground">
          {selected.label} · 100점 기준
        </span>
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-lg text-muted-foreground">
            {selected.before}점
          </span>
          <span aria-hidden>→</span>
          <strong className="text-4xl font-semibold">
            {selected.after}
            <span className="ms-1 text-base">점</span>
          </strong>
          <span className="ms-auto font-medium text-primary">
            +{selected.after - selected.before}점
          </span>
        </div>
      </div>
      <RadarChart
        selectedPoint={index}
        onPointSelect={setIndex}
        tooltip={ChartValues}
        className={chartValueSpace}
        data={data}
        series={series}
        title="사용 경험 비교 (100점 만점)"
        radarMax={100}
        unit="점"
      />
      <div className="grid gap-1">
        <div className="grid grid-cols-[1fr_3rem_3rem_3rem] items-center text-end text-[13px] text-muted-foreground">
          <span className="text-start">항목</span>
          <span>전</span>
          <span>후</span>
          <span>차이</span>
        </div>
        {data.map(({ label, before, after }, i) => (
          <Button
            key={label}
            variant={selected.label === label ? "secondary" : "ghost"}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
            className="h-auto min-h-11 justify-start px-1 text-end tabular-nums [&_[data-slot=button-label]]:grid [&_[data-slot=button-label]]:w-full [&_[data-slot=button-label]]:grid-cols-[1fr_3rem_3rem_3rem] [&_[data-slot=button-label]]:gap-0"
          >
            <span className="text-start whitespace-normal">{label}</span>
            <span>{before}</span>
            <span>{after}</span>
            <strong>+{after - before}</strong>
          </Button>
        ))}
      </div>
    </div>
  )
}
