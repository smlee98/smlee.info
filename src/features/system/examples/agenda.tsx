"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Agenda, type AgendaEntry } from "@/components/ui/display"

const rows: AgendaEntry[] = [
  {
    id: "1",
    day: "2026-12-23",
    time: "10:00",
    title: "주간 미팅",
    detail: "회의실 A",
    durationMinutes: 90,
  },
  {
    id: "2",
    day: "2026-12-23",
    time: "16:00",
    title: "컴포넌트 검토",
    detail: "디자인 시스템",
    durationMinutes: 90,
    tone: "violet",
  },
  {
    id: "3",
    day: "2026-12-24",
    time: "12:00",
    title: "팀 점심",
    detail: "1층 라운지",
    durationMinutes: 90,
    tone: "amber",
  },
  {
    id: "4",
    day: "2026-12-21",
    time: "09:00",
    title: "한 주 계획",
    durationMinutes: 90,
    tone: "mint",
  },
  {
    id: "5",
    day: "2026-12-21",
    time: "14:00",
    title: "피드백 정리",
    durationMinutes: 120,
    tone: "violet",
  },
  {
    id: "6",
    day: "2026-12-22",
    time: "11:30",
    title: "화면 리뷰",
    durationMinutes: 90,
    tone: "mint",
  },
  {
    id: "7",
    day: "2026-12-24",
    time: "15:00",
    title: "배포 점검",
    durationMinutes: 120,
  },
  {
    id: "8",
    day: "2026-12-26",
    time: "10:30",
    title: "작업 노트",
    durationMinutes: 90,
    tone: "violet",
  },
  {
    id: "9",
    day: "2026-12-27",
    time: "13:00",
    title: "다음 주 준비",
    durationMinutes: 90,
    tone: "mint",
  },
]
export default function Example() {
  const [day, setDay] = useState("2026-12-23")
  const [view, setView] = useState<"week" | "list">("week")
  return (
    <div className="@container/agenda-demo grid w-full max-w-5xl gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={
            view === "week"
              ? "flex gap-1 @min-[36rem]/agenda-demo:hidden"
              : "flex gap-1"
          }
        >
          {["23", "24", "25"].map((value) => (
            <Button
              key={value}
              size="xs"
              variant={day === "2026-12-" + value ? "default" : "outline"}
              aria-pressed={day === "2026-12-" + value}
              onClick={() => setDay("2026-12-" + value)}
            >
              {value}일
            </Button>
          ))}
        </div>
        <div
          role="group"
          aria-label="일정 표시 방식"
          className="hidden w-fit gap-1 rounded-full border bg-popover p-0.5 @min-[36rem]/agenda-demo:flex"
        >
          <Button
            size="xs"
            variant={view === "week" ? "secondary" : "ghost"}
            aria-pressed={view === "week"}
            onClick={() => setView("week")}
          >
            주간
          </Button>
          <Button
            size="xs"
            variant={view === "list" ? "secondary" : "ghost"}
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
          >
            목록
          </Button>
        </div>
      </div>
      <Agenda rows={rows} day={day} onDayChange={setDay} view={view} />
    </div>
  )
}
