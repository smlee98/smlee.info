"use client"

import { useId, useState } from "react"
import { differenceInCalendarDays } from "date-fns"

import type { DateRange } from "@/components/ui/calendar"
import {
  DateField,
  DatePicker,
  DateRangePicker,
} from "@/components/ui/date-picker"

function Day({ date }: { date: string }) {
  const day = new Date(date + "T00:00:00")
  if (!Number.isFinite(day.getTime())) return null
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-14 place-items-center rounded-xl bg-(--ui-action,var(--primary))/10 text-2xl font-semibold tabular-nums">
        {day.getDate()}
      </span>
      <span className="text-[15px] font-medium">
        {day.toLocaleDateString("ko-KR", { month: "long", weekday: "long" })}
      </span>
    </div>
  )
}
export function DateExample() {
  const [date, select] = useState("2026-12-23")
  return (
    <div className="grid w-full max-w-60 gap-2">
      <Day date={date} />
      <DatePicker
        label="예약일"
        value={date}
        onValueChange={select}
        min="2026-12-21"
        max="2026-12-31"
      />
      <p className="text-[14px] text-muted-foreground">
        {date
          ? new Date(date + "T00:00:00").toLocaleDateString("ko-KR", {
              month: "long",
              day: "numeric",
            }) + "에 회의실을 예약해요."
          : "12월 21일부터 31일까지 예약할 수 있어요."}
      </p>
    </div>
  )
}

export function DateInputExample() {
  const hint = useId()
  const [value, setValue] = useState("2026-12-23")
  return (
    <div className="grid w-full max-w-64 gap-2">
      <Day date={value} />
      <DateField
        label="발행일"
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
        aria-describedby={hint}
      />
      <p id={hint} className="text-[14px] text-muted-foreground">
        {value
          ? new Date(value + "T00:00:00").toLocaleDateString("ko-KR", {
              month: "long",
              day: "numeric",
            }) + "에 글을 공개해요."
          : "연도, 월, 일 순서로 입력해 주세요."}
      </p>
    </div>
  )
}

export function PeriodExample() {
  const [range, select] = useState<DateRange>()
  return (
    <div className="grid justify-items-center gap-2">
      <div className="flex items-center gap-2 text-[16px] font-semibold tabular-nums">
        {range ? (
          <>
            <span>
              {range.from.toLocaleDateString("ko-KR", {
                month: "short",
                day: "numeric",
              })}
            </span>
            <span className="h-1 w-10 rounded-full bg-muted" />
            <span>
              {range.to?.toLocaleDateString("ko-KR", {
                month: "short",
                day: "numeric",
              }) ?? "종료일"}
            </span>
          </>
        ) : (
          "이용 기간"
        )}
      </div>
      <DateRangePicker value={range} onValueChange={select} />
      <output className="min-h-4 text-[14px] text-muted-foreground">
        {range?.to
          ? `${range.from.toLocaleDateString("ko-KR")}부터 ${range.to.toLocaleDateString("ko-KR")}까지 총 ${differenceInCalendarDays(range.to, range.from) + 1}일`
          : range
            ? "종료일을 골라 주세요."
            : "시작일과 종료일을 고르세요."}
      </output>
    </div>
  )
}
