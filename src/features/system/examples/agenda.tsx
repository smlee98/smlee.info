"use client"

import { useLayoutEffect, useRef, useState } from "react"

import { Agenda, type AgendaEntry } from "@/components/ui/display"

const demoDay = "2026-12-23"

const rows: AgendaEntry[] = [
  {
    id: "1",
    day: demoDay,
    time: "10:00",
    title: "주간 미팅",
    detail: "회의실 A",
    durationMinutes: 90,
  },
  {
    id: "2",
    day: demoDay,
    time: "16:00",
    title: "컴포넌트 검토",
    detail: "디자인 시스템",
    durationMinutes: 90,
    tone: "slate",
  },
  {
    id: "3",
    day: "2026-12-24",
    time: "12:00",
    title: "팀 점심",
    detail: "1층 라운지",
    durationMinutes: 90,
    tone: "slate",
  },
  {
    id: "4",
    day: "2026-12-21",
    time: "09:00",
    title: "한 주 계획",
    durationMinutes: 90,
    tone: "slate",
  },
  {
    id: "5",
    day: "2026-12-21",
    time: "14:00",
    title: "피드백 정리",
    durationMinutes: 120,
  },
  {
    id: "6",
    day: "2026-12-22",
    time: "11:30",
    title: "화면 리뷰",
    durationMinutes: 90,
    tone: "slate",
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
    tone: "slate",
  },
  {
    id: "9",
    day: "2026-12-27",
    time: "13:00",
    title: "다음 주 준비",
    durationMinutes: 90,
    tone: "slate",
  },
  {
    id: "10",
    day: "2026-12-28",
    time: "09:30",
    title: "주간 회고",
    detail: "회의실 A",
    durationMinutes: 60,
  },
]
export default function Example() {
  const [day, setDay] = useState(demoDay)
  const [view, setView] = useState<"week" | "list">("week")

  const root = useRef<HTMLDivElement>(null)
  const restore = useRef(false)
  useLayoutEffect(() => {
    if (!restore.current) return
    restore.current = false
    const buttons = root.current?.querySelectorAll<HTMLButtonElement>(
      "[data-view-mode][aria-pressed=true]"
    )
    Array.from(buttons ?? [])
      .find((el) => el.offsetWidth)
      ?.focus({ preventScroll: true })
  }, [view])
  return (
    <div ref={root} className="w-full max-w-5xl">
      <p className="mb-2 px-1 text-xs text-muted-foreground">
        예시 일정 · 2026년 12월 21일~28일
      </p>
      <Agenda
        rows={rows}
        day={day}
        onDayChange={setDay}
        view={view}
        toolbar={
          <div
            role="group"
            aria-label="일정 표시 방식"
            className="hidden rounded-[10px] bg-muted p-0.5 @min-[34rem]/agenda:flex"
          >
            {(["week", "list"] as const).map((mode) => (
              <button
                type="button"
                key={mode}
                aria-pressed={mode === view}
                data-view-mode={mode}
                onClick={() => {
                  if (mode === view) return
                  restore.current = true
                  setView(mode)
                }}
                className="rounded-lg px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-ring aria-pressed:bg-popover aria-pressed:text-foreground aria-pressed:shadow-xs motion-reduce:transition-none"
              >
                {mode === "week" ? "주간" : "목록"}
              </button>
            ))}
          </div>
        }
      />
    </div>
  )
}
