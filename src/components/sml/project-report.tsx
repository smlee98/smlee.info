"use client"

import { addDays, startOfWeek } from "date-fns"

import { Badge } from "@/components/ui/badge"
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
export function ProjectReport({
  index,
  day,
  onDay,
  select,
}: {
  index: number
  day?: Date
  onDay?: (date: Date) => void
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
        <div className="grid min-w-0 gap-3">
          <div>
            {!select && <strong>{name}</strong>}
            <Badge variant="info">진행 중</Badge>
          </div>
          <div className="space-y-4">
            <div className="flex items-baseline gap-2" aria-live="polite">
              <NumberValue value={done} className="text-4xl font-semibold" />
              <span className="text-muted-foreground">/ {target}건 완료</span>
            </div>
            <Progress aria-label="작업 완료율" value={done} max={target} />
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              지난주 대비
              <TrendChip value={(done - previous) / previous} />
            </div>
          </div>
        </div>
        <AreaChart
          title="요일별 누적 완료 건수"
          selectedPoint={day === undefined ? undefined : (day.getDay() + 6) % 7}
          onPointSelect={(i) =>
            onDay?.(
              addDays(
                startOfWeek(day ?? new Date(2026, 11, 17), { weekStartsOn: 1 }),
                i
              )
            )
          }
          data={days.map((n, i) => ({ label: "월화수목금토일"[i], done: n }))}
          series={series}
          unit="건"
        />
      </div>
    </div>
  )
}
