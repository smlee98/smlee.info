"use client"

import { useState } from "react"
import { differenceInCalendarDays, eachDayOfInterval } from "date-fns"

import { Calendar, type DateRange } from "@/components/ui/calendar"

const blocked = (date: Date) => date.getDay() === 0
export function CalendarExample() {
  const [rangeMode, setMode] = useState(false)
  const [date, select] = useState(new Date(2026, 11, 23))
  return (
    <div className="grid w-full justify-items-center gap-2">
      <div className="flex gap-1 rounded-xl bg-muted p-1">
        {["하루", "기간"].map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={rangeMode === Boolean(i)}
            className="min-h-10 rounded-lg px-5 text-[15px] aria-pressed:bg-card aria-pressed:shadow-xs"
            onClick={() => setMode(Boolean(i))}
          >
            {name}
          </button>
        ))}
      </div>
      {rangeMode ? (
        <RangeExample />
      ) : (
        <>
          <Calendar selected={date} onSelect={select} disabled={blocked} />
          <output className="text-[14px] text-muted-foreground tabular-nums">
            선택일{" "}
            {date.toLocaleDateString("ko-KR", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </output>
        </>
      )}
    </div>
  )
}

export function RangeExample() {
  const [preview, setPreview] = useState<Date>()
  const [range, select] = useState<DateRange>({
    from: new Date(2026, 11, 21),
    to: new Date(2026, 11, 23),
  })
  const endpoint =
    preview &&
    range &&
    !range.to &&
    Math.abs(differenceInCalendarDays(preview, range.from)) < 7 &&
    !eachDayOfInterval({ start: range.from, end: preview }).some(blocked)
      ? preview
      : undefined
  return (
    <div className="grid justify-items-center gap-1">
      <Calendar
        mode="range"
        previewEnd={endpoint}
        onDayPreview={setPreview}
        disabled={blocked}
        selected={range}
        onSelect={select}
      />
      <output className="min-h-4 text-xs text-muted-foreground">
        {range?.to
          ? `${differenceInCalendarDays(range.to, range.from) + 1}일 선택`
          : "마지막 날짜를 선택해 주세요."}
      </output>
    </div>
  )
}
