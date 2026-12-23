"use client"

import { useState, type KeyboardEvent } from "react"
import {
  addDays,
  addMonths,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type DateRange = { from: Date; to?: Date }
type SharedProps = {
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (date: Date) => void
  locale?: string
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
      (props.mode === "range" ? props.selected?.from : props.selected) ??
      new Date()
  )
  const [focused, setFocused] = useState<Date>()
  const month = startOfMonth(props.month ?? initial)
  const current = focused && isSameMonth(focused, month) ? focused : month
  function move(date: Date) {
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
  const local = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, options).format(date)
  const start = startOfWeek(month, { weekStartsOn })
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i))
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
    const grid = event.currentTarget.closest("[data-slot=calendar]")
    move(next)
    const nextButton = () =>
      grid?.querySelector<HTMLElement>(
        '[data-day="' + format(next!, "yyyy-MM-dd") + '"]'
      )
    requestAnimationFrame(() => nextButton()?.focus())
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
          {local(month, { year: "numeric", month: "long" })}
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
      <table className="w-full table-fixed text-center text-xs">
        <thead>
          <tr>
            {days.slice(0, 7).map((day) => (
              <th
                scope="col"
                key={day.toISOString()}
                className="h-6 font-medium text-muted-foreground"
              >
                {local(day, { weekday: "short" })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, week) => (
            <tr key={week}>
              {days.slice(week * 7, week * 7 + 7).map((day) => {
                const isSelected =
                  props.mode === "range"
                    ? !!props.selected &&
                      (isSameDay(day, props.selected.from) ||
                        (!!props.selected.to &&
                          isSameDay(day, props.selected.to)))
                    : !!props.selected && isSameDay(day, props.selected)
                const middle =
                  props.mode === "range" &&
                  props.selected?.to &&
                  isAfter(day, props.selected.from) &&
                  isBefore(day, props.selected.to)
                return (
                  <td
                    key={day.toISOString()}
                    className={middle ? "bg-accent" : undefined}
                  >
                    <button
                      type="button"
                      data-day={format(day, "yyyy-MM-dd")}
                      tabIndex={isSameDay(day, current) ? 0 : -1}
                      onKeyDown={(e) => keydown(e, day)}
                      aria-current={
                        isSameDay(day, new Date()) ? "date" : undefined
                      }
                      aria-pressed={isSelected || Boolean(middle)}
                      aria-label={local(day, { dateStyle: "full" })}
                      aria-disabled={disabled?.(day) ?? false}
                      onClick={() => {
                        if (!disabled?.(day)) select(day)
                      }}
                      className={cn(
                        "mx-auto grid size-7 place-items-center rounded-lg outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))] aria-disabled:opacity-40",
                        !isSameMonth(day, month) && "text-muted-foreground",
                        isSelected &&
                          "bg-[var(--ui-action,var(--primary))] text-[var(--ui-action-fg,var(--primary-foreground))] hover:bg-[var(--ui-action,var(--primary))]"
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
