"use client"

import { BookOpen, CalendarDays } from "lucide-react"

import { AreaChart } from "@/components/ui/chart"
import { TrendChip } from "@/components/ui/number-value"

import { SentenceDiff } from "../blocks/draft-review"
import { boardLanes } from "../blocks/task-board"
import { dailyTrend, firstDraft, original, reference, shortDate } from "./data"
import { initialStudio } from "./model"

function ChartPreview() {
  const { points, peak, total, ratio } = dailyTrend("week", "signups")
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">최근 7일 · 가입</p>
      <div className="mt-1 flex items-baseline gap-2">
        <strong className="text-3xl font-semibold tracking-tight tabular-nums">
          {total}
          <span className="ms-0.5 text-base font-medium">명</span>
        </strong>
        {ratio !== null && <TrendChip value={ratio} />}
      </div>
      <AreaChart
        title="일별 가입 추이"
        unit="명"
        data={points}
        series={[{ key: "signups", label: "가입" }]}
        selectedPoint={points.findIndex((p) => p.label === peak?.label)}
        showLegend={false}
        className="max-w-none gap-0 rounded-none border-0 bg-transparent p-0 pt-2 [&_figcaption]:sr-only [&_svg]:max-h-36"
      />
    </div>
  )
}
function BoardPreview() {
  const { tasks } = initialStudio()
  return (
    <div className="grid min-w-0 grid-cols-2 gap-2">
      {boardLanes.slice(0, 2).map((l) => {
        const rows = tasks.filter((t) => t.lane === l.id)
        return (
          <div key={l.id} className="min-w-0">
            <p className="mb-2 flex items-center justify-between gap-1 text-xs font-medium">
              {l.label}
              <span className="text-muted-foreground">{rows.length}</span>
            </p>
            <div className="grid gap-1.5 rounded-xl bg-muted p-1.5">
              {rows.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg bg-card px-2 py-2.5 text-xs/4 shadow-xs"
                >
                  <p className="min-h-8 font-semibold break-keep">
                    {task.label}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center justify-between gap-x-1 text-[11px] text-muted-foreground">
                    {task.owner}
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <CalendarDays aria-hidden className="size-3" />
                      {shortDate(task.due)}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
export default function Thumbnail({ slug }: { slug: string }) {
  if (slug === "scenario-dashboard") return <ChartPreview />
  if (slug === "kanban") return <BoardPreview />
  return (
    <div className="grid min-w-0 gap-3">
      <strong className="text-sm font-semibold">
        문장 비교{" "}
        <span className="ms-1 font-normal text-muted-foreground">v1</span>
      </strong>
      <SentenceDiff change={{ before: original[0], after: firstDraft[0] }} />
      <span className="flex items-center gap-1 text-xs text-(--ui-secondary-fg,var(--foreground))">
        <BookOpen className="size-3.5" />
        {reference[0].title}
      </span>
    </div>
  )
}
