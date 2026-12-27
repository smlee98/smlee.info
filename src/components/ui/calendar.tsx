"use client"

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import {
  addDays,
  addMonths,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { useCalendarDay } from "@/hooks/use-calendar-day"
import { Button } from "@/components/ui/button"

export type DateRange = { from: Date; to?: Date }
type SharedProps = {
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (date: Date) => void
  locale?: string
  timeZone?: string
  onDayPreview?: (day?: Date) => void
  previewEnd?: Date
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  dir?: "ltr" | "rtl"
  disabled?: (date: Date) => boolean
  className?: string
}
type CalendarProps = SharedProps &
  (
    | { mode?: "single"; selected?: Date; onSelect?: (date: Date) => void }
    | {
        mode: "range"
        selected?: DateRange
        onSelect?: (range: DateRange) => void
      }
  )

function bandPosition(day: Date, from: Date, to: Date) {
  const [start, end] = isBefore(to, from) ? [to, from] : [from, to]
  if (isSameDay(start, day)) return "start"
  if (isSameDay(end, day)) return "end"
  return isAfter(day, start) && isBefore(day, end) ? "middle" : undefined
}

export function Calendar(props: CalendarProps) {
  const {
    locale = "ko-KR",
    disabled,
    className,
    weekStartsOn = 0,
    dir = "ltr",
  } = props
  const [initial, setMonth] = useState(
    () =>
      props.defaultMonth ??
      (props.mode === "range" ? props.selected?.from : props.selected)
  )
  const [focused, setFocused] = useState<Date>()
  const target = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef(false)
  // Move only after React has committed the new grid, including across months.
  useLayoutEffect(() => {
    if (!pendingFocus.current) return
    pendingFocus.current = false
    target.current?.focus()
  }, [focused])
  const currentDate = useCalendarDay(props.timeZone)
  const today = currentDate ? parseISO(currentDate) : undefined
  const displayed = props.month ?? initial ?? today
  if (!displayed)
    return (
      <div data-slot="calendar" aria-busy className="h-72 w-full max-w-72" />
    )
  const month = startOfMonth(displayed)
  const selected =
    props.mode === "range" ? props.selected?.from : props.selected

  function move(date: Date) {
    props.onDayPreview?.(undefined)
    setFocused(date)
    if (!isSameMonth(date, month)) {
      setMonth(date)
      props.onMonthChange?.(date)
    }
  }
  function select(date: Date) {
    move(date)
    if (props.mode === "range") {
      const prior = props.selected
      if (!prior || prior.to) props.onSelect?.({ from: date })
      else {
        const from = isBefore(date, prior.from) ? date : prior.from
        const to = isBefore(date, prior.from) ? prior.from : date
        if (disabled)
          for (let day = from; !isAfter(day, to); day = addDays(day, 1))
            if (disabled(day)) {
              props.onSelect?.({ from: date })
              return
            }
        props.onSelect?.({ from, to })
      }
    } else props.onSelect?.(date)
  }
  const monthText = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
  })
  const weekdayText = new Intl.DateTimeFormat(locale, { weekday: "short" })
  const dayText = new Intl.DateTimeFormat(locale, { dateStyle: "full" })
  const start = startOfWeek(month, { weekStartsOn })
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i))
  const current =
    [focused, selected, today].find(
      (day) => day && isSameMonth(day, month) && !disabled?.(day)
    ) ??
    days.find((day) => isSameMonth(day, month) && !disabled?.(day)) ??
    month
  function keydown(event: KeyboardEvent<HTMLButtonElement>, day: Date) {
    const offsets: Record<string, number> = {
      ArrowLeft: dir === "rtl" ? 1 : -1,
      ArrowRight: dir === "rtl" ? -1 : 1,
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
    <div
      data-slot="calendar"
      dir={dir}
      className={cn(
        "w-full max-w-72 rounded-2xl bg-popover p-2.5 text-popover-foreground",
        className
      )}
    >
      <div className="mb-1 flex items-center justify-between">
        <Button
          aria-label="이전 달"
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => move(addMonths(month, -1))}
        >
          <ChevronLeft className="rtl:rotate-180" />
        </Button>
        <span aria-live="polite" className="text-sm font-semibold">
          {monthText.format(month)}
        </span>
        <Button
          aria-label="다음 달"
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => move(addMonths(month, 1))}
        >
          <ChevronRight className="rtl:rotate-180" />
        </Button>
      </div>
      <table className="w-full table-fixed border-collapse text-center text-xs">
        <thead>
          <tr>
            {days.slice(0, 7).map((day) => (
              <th
                scope="col"
                key={day.toISOString()}
                className="h-6 font-medium text-muted-foreground"
              >
                {weekdayText.format(day)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          onPointerLeave={() => props.onDayPreview?.(undefined)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              props.onDayPreview?.(undefined)
          }}
        >
          {Array.from({ length: 6 }, (_, week) => (
            <tr key={week}>
              {days.slice(week * 7, week * 7 + 7).map((day, column) => {
                const range =
                  props.mode === "range" ? props.selected : undefined
                const isStart = !!range && isSameDay(day, range.from)
                const isEnd = !!range?.to && isSameDay(day, range.to)
                const isSelected =
                  props.mode === "range"
                    ? isStart || isEnd
                    : !!props.selected && isSameDay(day, props.selected)
                const middle =
                  !!range?.to &&
                  isAfter(day, range.from) &&
                  isBefore(day, range.to)
                const previewing = !!range && !range.to && !!props.previewEnd
                const endpoint = range?.to ?? props.previewEnd
                const rangePosition =
                  range && endpoint && !isSameDay(range.from, endpoint)
                    ? bandPosition(day, range.from, endpoint)
                    : undefined
                const isToday = today && isSameDay(day, today)
                const unavailable = disabled?.(day) ?? false
                return (
                  <td key={day.toISOString()} className="relative py-0.5">
                    {rangePosition && (
                      <span
                        aria-hidden
                        data-range-band={rangePosition}
                        data-preview={previewing || undefined}
                        className={cn(
                          "pointer-events-none absolute inset-y-0.5 bg-[color-mix(in_srgb,var(--ui-action,var(--primary))_16%,transparent)]",
                          rangePosition === "start"
                            ? "start-1/2 end-0"
                            : rangePosition === "end"
                              ? "start-0 end-1/2"
                              : "inset-x-0",
                          previewing && "opacity-60",
                          column === 0 && "rounded-s-lg",
                          column === 6 && "rounded-e-lg"
                        )}
                      />
                    )}
                    <button
                      type="button"
                      ref={
                        focused && isSameDay(day, focused) ? target : undefined
                      }
                      data-day={format(day, "yyyy-MM-dd")}
                      tabIndex={isSameDay(day, current) ? 0 : -1}
                      onKeyDown={(e) => keydown(e, day)}
                      onFocus={() =>
                        props.onDayPreview?.(unavailable ? undefined : day)
                      }
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "touch")
                          props.onDayPreview?.(unavailable ? undefined : day)
                      }}
                      aria-current={isToday ? "date" : undefined}
                      aria-pressed={isSelected || middle}
                      aria-label={dayText.format(day)}
                      aria-disabled={unavailable}
                      onClick={() => {
                        if (!unavailable) select(day)
                      }}
                      className={cn(
                        "relative mx-auto grid h-8 w-8 max-w-full place-items-center rounded-lg pt-px font-medium tabular-nums transition-colors outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-(--ui-focus,var(--ring)) focus-visible:ring-inset motion-reduce:transition-none pointer-coarse:h-9 pointer-coarse:w-9",
                        unavailable
                          ? "cursor-not-allowed opacity-40"
                          : "cursor-pointer",
                        isSelected
                          ? "bg-(--ui-solid,var(--primary)) font-semibold text-(--ui-action-fg,var(--primary-foreground)) focus-visible:ring-current"
                          : !unavailable && "hover:bg-accent",
                        !isSelected &&
                          !isSameMonth(day, month) &&
                          "text-muted-foreground",
                        isToday &&
                          "after:absolute after:inset-x-0 after:bottom-1 after:mx-auto after:size-[3px] after:rounded-full after:bg-current",
                        isToday &&
                          !isSelected &&
                          "font-semibold text-(--ui-secondary-fg,var(--foreground))"
                      )}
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
    </div>
  )
}
