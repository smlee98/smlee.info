"use client"

import { useState } from "react"

import { KPI, KPIGroup } from "@/components/ui/display"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export default function Example() {
  const [period, setPeriod] = useState("month")
  const month = period === "month"
  return (
    <div className="grid w-full max-w-64 gap-2">
      <ToggleGroup
        type="single"
        size="sm"
        value={period}
        aria-label="지표 기간"
        onValueChange={(value) => {
          if (value) setPeriod(value)
        }}
      >
        <ToggleGroupItem value="month">이번 달</ToggleGroupItem>
        <ToggleGroupItem value="week">이번 주</ToggleGroupItem>
      </ToggleGroup>
      <KPIGroup>
        <KPI
          label="방문"
          value={month ? 8240 : 2180}
          unit="회"
          trend={month ? 12.4 : 4.8}
        />
        <KPI
          label="저장"
          value={month ? 233 : 65}
          unit="건"
          trend={month ? -2.6 : 3.2}
        />
      </KPIGroup>
    </div>
  )
}
