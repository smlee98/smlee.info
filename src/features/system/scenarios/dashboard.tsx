"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AreaChart } from "@/components/ui/chart"
import { NumberValue, TrendChip } from "@/components/ui/number-value"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const projects = [
  {
    name: "디자인 시스템",
    target: 48,
    previous: 24,
    days: [5, 8, 17, 20, 24, 32, 36],
  },
  {
    name: "팀 블로그",
    target: 32,
    previous: 18,
    days: [2, 6, 11, 13, 14, 16, 17],
  },
]
const series = [{ key: "done", label: "완료한 작업", color: "#2076ed" }]
export default function Example() {
  const [index, select] = useState(0)
  return <ProjectReport index={index} select={select} />
}

export function ProjectReport({
  index,
  select,
}: {
  index: number
  select?: (index: number) => void
}) {
  const { name, target, previous, days } = projects[index]
  const done = days[days.length - 1]
  return (
    <div className="@container grid w-full max-w-3xl gap-4">
      {select && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xl font-semibold">프로젝트 현황</h3>
          <Select
            value={String(index)}
            onValueChange={(value) => select(Number(value))}
          >
            <SelectTrigger aria-label="프로젝트">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end">
              {projects.map((p, i) => (
                <SelectItem key={p.name} value={String(i)}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="grid gap-3 @min-[34rem]:grid-cols-[2fr_3fr]">
        <Card className="min-w-0 justify-between">
          <CardHeader>
            <CardTitle>{name}</CardTitle>
            <Badge variant="info">진행 중</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2" aria-live="polite">
              <NumberValue value={done} className="text-4xl font-semibold" />
              <span className="text-muted-foreground">/ {target}건 완료</span>
            </div>
            <Progress aria-label="작업 완료율" value={done} max={target} />
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              지난주 대비
              <TrendChip value={(done - previous) / previous} />
            </div>
          </CardContent>
        </Card>
        <AreaChart
          title="요일별 누적 완료 건수"
          data={days.map((n, i) => ({ label: "월화수목금토일"[i], done: n }))}
          series={series}
          unit="건"
        />
      </div>
    </div>
  )
}
