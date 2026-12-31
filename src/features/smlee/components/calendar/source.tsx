// Adapted from src/components/ui/calendar.tsx
"use client"

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import {
  addDays,
  addMonths,
  endOfMonth,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"

import type { CalendarProps } from "./props"

import "./style.css"

function bandPosition(day: Date, from: Date, to: Date) {
  const [start, end] = isBefore(to, from) ? [to, from] : [from, to]
  if (isSameDay(start, day)) return "start"
  if (isSameDay(end, day)) return "end"
  return isAfter(day, start) && isBefore(day, end) ? "middle" : undefined
}

export function Calendar(props: CalendarProps) {
  const {
    disabled,
    start: selected,
    end,
    range,
    onSelect,
    label,
    disabledReason,
  } = props
  const locale = "ko-KR"
  const weekStartsOn = 0
  const [previewEnd, onDayPreview] = useState<Date>()
  const [focused, setFocused] = useState<Date>()
  const target = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef(false)
  // Move only after React has committed the new grid, including across months.
  useLayoutEffect(() => {
    if (!pendingFocus.current) return
    pendingFocus.current = false
    target.current?.focus()
  }, [focused])
  const today = startOfDay(new Date())
  const month = startOfMonth(props.month)
  function move(date: Date) {
    onDayPreview(undefined)
    setFocused(date)
    if (!isSameMonth(date, month)) props.onMonthChange(startOfMonth(date))
  }
  function select(date: Date) {
    move(date)
    if (range && selected && !end && !isBefore(date, startOfDay(selected))) {
      if (disabled)
        for (
          let day = startOfDay(selected);
          !isAfter(day, date);
          day = addDays(day, 1)
        )
          if (disabled(day)) return
      onSelect(selected, date)
    } else onSelect(date)
  }
  const monthText = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
  })
  const weekdayText = new Intl.DateTimeFormat(locale, { weekday: "short" })
  const dayText = new Intl.DateTimeFormat(locale, { dateStyle: "full" })
  const start = startOfWeek(month, { weekStartsOn })
  const days = Array.from(
    {
      length: Math.ceil((month.getDay() + endOfMonth(month).getDate()) / 7) * 7,
    },
    (_, i) => addDays(start, i)
  )
  const current =
    (focused && isSameMonth(focused, month) ? focused : undefined) ??
    [selected, today].find(
      (day) => day && isSameMonth(day, month) && !disabled?.(day)
    ) ??
    days.find((day) => isSameMonth(day, month) && !disabled?.(day)) ??
    month
  function keydown(event: KeyboardEvent<HTMLButtonElement>, day: Date) {
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowDown: 7,
      ArrowUp: -7,
      Home: -((day.getDay() + 7 - weekStartsOn) % 7),
      End: 6 - ((day.getDay() + 7 - weekStartsOn) % 7),
    }
    let next =
      offsets[event.key] === undefined
        ? undefined
        : addDays(day, offsets[event.key])
    if (event.key === "PageUp" || event.key === "PageDown")
      next = addMonths(
        day,
        (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1)
      )
    if (!next) return
    event.preventDefault()
    pendingFocus.current = true
    move(next)
  }
  return (
    <div data-slot="calendar" className="smlee-calendar">
      <div className="smlee-calendar-heading">
        <button
          aria-label="이전 달"
          type="button"
          onClick={() => move(addMonths(month, -1))}
        >
          <ChevronLeft size={21} />
        </button>
        <strong aria-live="polite">{monthText.format(month)}</strong>
        <button
          aria-label="다음 달"
          type="button"
          onClick={() => move(addMonths(month, 1))}
        >
          <ChevronRight size={21} />
        </button>
      </div>
      <table role="grid" aria-label={label} className="smlee-calendar-grid">
        <thead>
          <tr role="row">
            {days.slice(0, 7).map((day) => (
              <th scope="col" role="columnheader" key={day.toISOString()}>
                {weekdayText.format(day)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          onPointerLeave={() => onDayPreview(undefined)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              onDayPreview(undefined)
          }}
        >
          {Array.from({ length: days.length / 7 }, (_, week) => (
            <tr key={week} role="row">
              {days.slice(week * 7, week * 7 + 7).map((day) => {
                if (!isSameMonth(day, month))
                  return <td key={day.toISOString()} role="gridcell" />
                const isStart = !!selected && isSameDay(day, selected)
                const isEnd = !!end && isSameDay(day, end)
                const isSelected = isStart || isEnd
                const previewing =
                  !!range &&
                  !!selected &&
                  !end &&
                  !!previewEnd &&
                  !isBefore(previewEnd, startOfDay(selected))
                const endpoint = end ?? (previewing ? previewEnd : undefined)
                const rangePosition =
                  selected && endpoint && !isSameDay(selected, endpoint)
                    ? bandPosition(
                        day,
                        startOfDay(selected),
                        startOfDay(endpoint)
                      )
                    : undefined
                const middle = rangePosition === "middle" && !previewing
                const isToday = today && isSameDay(day, today)
                const unavailable = disabled?.(day) ?? false
                return (
                  <td
                    key={day.toISOString()}
                    role="gridcell"
                    aria-selected={isSelected || middle}
                  >
                    {rangePosition && (
                      <span
                        aria-hidden
                        data-range-band={rangePosition}
                        data-preview={previewing || undefined}
                      />
                    )}
                    <button
                      type="button"
                      ref={
                        focused && isSameDay(day, focused) ? target : undefined
                      }
                      data-day={day.getDate()}
                      data-date={format(day, "yyyy-MM-dd")}
                      data-chosen={isSelected}
                      tabIndex={isSameDay(day, current) ? 0 : -1}
                      onKeyDown={(e) => keydown(e, day)}
                      onFocus={() => {
                        setFocused(day)
                        onDayPreview(unavailable ? undefined : day)
                      }}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "touch")
                          onDayPreview(unavailable ? undefined : day)
                      }}
                      aria-current={isToday ? "date" : undefined}
                      aria-pressed={isSelected || middle}
                      aria-label={
                        dayText.format(day) +
                        (unavailable
                          ? " " + (disabledReason?.(day) ?? "선택 불가")
                          : "")
                      }
                      aria-disabled={unavailable}
                      onClick={() => {
                        if (!unavailable) select(day)
                      }}
                    >
                      {day.getDate()}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {range && selected && !end && <small>마지막 날짜를 골라 주세요.</small>}
    </div>
  )
}
