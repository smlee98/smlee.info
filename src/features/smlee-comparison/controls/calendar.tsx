"use client"

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react"
import {
  addDays,
  addMonths,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  setMonth,
  setYear,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "./button"
import styles from "./calendar.module.css"

export type DateRange = { from: Date; to?: Date }

type CalendarProps = {
  label?: string
  disabled?: (day: Date) => boolean
  min?: Date
  max?: Date
  defaultMonth?: Date
  autoFocus?: boolean
} & (
  | { mode?: "single"; selected?: Date; onSelect: (day: Date) => void }
  | {
      mode: "range"
      selected?: DateRange
      onSelect: (range: DateRange) => void
    }
)

const weekdays = ["일", "월", "화", "수", "목", "금", "토"]
const months = Array.from({ length: 12 }, (_, index) => index)
const subscribe = () => () => {}
const getToday = () => startOfDay(new Date()).getTime()
const validYear = (year: number) => year >= 1 && year <= 9999

function keyboardDate(day: Date, event: KeyboardEvent<HTMLButtonElement>) {
  switch (event.key) {
    case "ArrowLeft":
      return addDays(day, -1)
    case "ArrowRight":
      return addDays(day, 1)
    case "ArrowUp":
      return addDays(day, -7)
    case "ArrowDown":
      return addDays(day, 7)
    case "Home":
      return startOfWeek(day)
    case "End":
      return endOfWeek(day)
    case "PageUp":
      return addMonths(day, event.shiftKey ? -12 : -1)
    case "PageDown":
      return addMonths(day, event.shiftKey ? 12 : 1)
  }
}

function MonthPicker({
  date,
  onChoose,
  onCancel,
}: {
  date: Date
  onChoose: (day: Date) => void
  onCancel: () => void
}) {
  const [year, setYearText] = useState(String(date.getFullYear()))
  const [finished, setFinished] = useState(false)
  const errorId = useId()
  const input = useRef<HTMLInputElement>(null)
  const valid = validYear(Number(year))
  const invalid = finished && !valid
  useLayoutEffect(() => {
    input.current?.focus()
    input.current?.select()
  }, [])

  function choose(month: number) {
    if (valid) onChoose(setMonth(setYear(date, Number(year)), month))
  }

  return (
    <div
      className={styles.picker}
      data-calendar-months=""
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault()
          event.stopPropagation()
          onCancel()
        }
      }}
    >
      <div className={styles.header}>
        <Button
          type="button"
          size="icon-sm"
          aria-label="이전 연도"
          disabled={!valid || Number(year) === 1}
          onClick={() => setYearText(String(Number(year) - 1))}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <div className={styles.year}>
          <input
            ref={input}
            aria-label="연도"
            aria-invalid={invalid}
            aria-describedby={invalid ? errorId : undefined}
            value={year}
            inputMode="numeric"
            maxLength={4}
            onChange={(event) => {
              setYearText(event.target.value.replace(/\D/g, ""))
              setFinished(false)
            }}
            onBlur={() => setFinished(true)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return
              if (event.key === "Enter") {
                event.preventDefault()
                setFinished(true)
                choose(date.getMonth())
              }
            }}
          />
          년
        </div>
        <Button
          type="button"
          size="icon-sm"
          aria-label="다음 연도"
          disabled={!valid || Number(year) === 9999}
          onClick={() => setYearText(String(Number(year) + 1))}
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>
      {invalid && (
        <span role="alert" id={errorId} className={styles.error}>
          1년부터 9999년까지 입력해 주세요.
        </span>
      )}
      <div className={styles.months}>
        {months.map((month) => (
          <button
            key={month}
            type="button"
            disabled={!valid}
            aria-pressed={
              Number(year) === date.getFullYear() && month === date.getMonth()
            }
            onClick={() => choose(month)}
          >
            {month + 1}월
          </button>
        ))}
      </div>
      <button className={styles.cancel} type="button" onClick={onCancel}>
        취소
      </button>
    </div>
  )
}

export function Calendar(props: CalendarProps) {
  const { label = "날짜 선택", defaultMonth, disabled, autoFocus } = props
  const min = props.min && startOfDay(props.min)
  const max = props.max && startOfDay(props.max)
  const today = useSyncExternalStore(subscribe, getToday, () => null)
  const range = props.mode === "range" ? props.selected : undefined
  const selected = props.mode === "range" ? range?.from : props.selected
  const from = selected && startOfDay(selected)
  const to = range?.to && startOfDay(range.to)
  const anchor =
    from ?? defaultMonth ?? (today !== null ? new Date(today) : undefined)
  const [cursor, setCursor] = useState<Date>()
  const [picking, setPicking] = useState(false)
  const [hover, setHover] = useState<Date>()
  const [error, setError] = useState(false)
  const active = cursor ?? anchor
  const dayRef = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLButtonElement>(null)
  const request = useRef<"day" | "heading" | undefined>(
    autoFocus ? "day" : undefined
  )

  useLayoutEffect(() => {
    const target =
      request.current === "heading" ? heading.current : dayRef.current
    if (request.current && target) {
      target.focus()
      if (target.closest('[data-slot="popover-content"][data-range="true"]')) {
        // The popover measures its available height after the first focus.
        requestAnimationFrame(() => {
          if (document.activeElement === target)
            target.scrollIntoView({ block: "nearest" })
        })
      }
      request.current = undefined
    }
  })

  if (!active) return <div className={styles.calendar} data-slot="calendar" />
  const month = startOfMonth(active)
  const title = format(month, "yyyy년 M월")
  const first = startOfWeek(month)
  const waiting = props.mode === "range" && from && !to

  function move(day: Date, focus = false) {
    if (!validYear(day.getFullYear())) return
    if (focus) request.current = "day"
    setCursor(day)
    setHover(undefined)
    setError(false)
  }

  function canChoose(day: Date) {
    return (
      validYear(day.getFullYear()) &&
      (!min || day >= min) &&
      (!max || day <= max) &&
      !disabled?.(day)
    )
  }

  function choose(day: Date) {
    if (!canChoose(day)) return
    move(day, true)
    if (props.mode !== "range") {
      props.onSelect(day)
      return
    }
    if (!waiting || !from) {
      props.onSelect({ from: day })
      return
    }
    const next = day < from ? { from: day, to: from } : { from, to: day }
    if (disabled) {
      for (
        let date = addDays(next.from, 1);
        date < next.to;
        date = addDays(date, 1)
      ) {
        if (disabled(date)) {
          setError(true)
          return
        }
      }
    }
    props.onSelect(next)
  }

  function keyDown(day: Date, event: KeyboardEvent<HTMLButtonElement>) {
    const target = keyboardDate(day, event)
    if (!target) return
    event.preventDefault()
    move(target, true)
  }

  const preview =
    waiting && from && hover && !disabled && !isSameDay(from, hover)
  const rangeStart = preview && hover < from ? hover : from
  const rangeEnd = preview ? (hover > from ? hover : from) : to

  function renderDay(day: Date) {
    const available = canChoose(day)
    const outside = !isSameMonth(day, month)
    const start = from && isSameDay(day, from)
    const end = to && isSameDay(day, to)
    const between = from && to && day > from && day < to
    const selectedDay = !!(start || end || between)
    const band =
      rangeStart &&
      rangeEnd &&
      rangeStart < rangeEnd &&
      day >= rangeStart &&
      day <= rangeEnd
    const focused = isSameDay(day, active!)
    const dayName =
      format(day, "yyyy년 M월 d일") + " " + weekdays[day.getDay()] + "요일"
    return (
      <div
        key={day.getTime()}
        role="gridcell"
        aria-selected={selectedDay}
        data-range={
          band
            ? isSameDay(day, rangeStart)
              ? "start"
              : isSameDay(day, rangeEnd)
                ? "end"
                : "middle"
            : undefined
        }
        data-preview={(band && preview) || undefined}
      >
        <button
          ref={focused ? dayRef : undefined}
          className={styles.day}
          type="button"
          data-day={format(day, "yyyy-MM-dd")}
          aria-label={dayName}
          aria-current={day.getTime() === today ? "date" : undefined}
          aria-disabled={!available || undefined}
          data-outside={outside || undefined}
          data-selected={start || end || undefined}
          tabIndex={focused ? 0 : -1}
          onKeyDown={(event) => keyDown(day, event)}
          onFocus={() => {
            if (waiting && !disabled) setHover(available ? day : undefined)
          }}
          onPointerEnter={(event) => {
            if (waiting && !disabled && event.pointerType === "mouse")
              setHover(available ? day : undefined)
          }}
          onClick={() => choose(day)}
        >
          <span>{day.getDate()}</span>
        </button>
      </div>
    )
  }

  return (
    <div
      className={styles.calendar}
      data-slot="calendar"
      role="group"
      aria-label={label}
    >
      {picking ? (
        <MonthPicker
          date={active}
          onChoose={(date) => {
            setPicking(false)
            move(date, true)
          }}
          onCancel={() => {
            request.current = "heading"
            setPicking(false)
          }}
        />
      ) : (
        <>
          <div className={styles.header}>
            <Button
              type="button"
              size="icon-sm"
              aria-label="이전 달"
              disabled={!validYear(addMonths(active, -1).getFullYear())}
              onClick={() => move(addMonths(active, -1))}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <button
              type="button"
              ref={heading}
              className={styles.title}
              aria-label={title + " 월과 연도 선택"}
              onClick={() => setPicking(true)}
            >
              <span aria-live="polite">{title}</span>
              <ChevronDown size={16} aria-hidden />
            </button>
            <Button
              type="button"
              size="icon-sm"
              aria-label="다음 달"
              disabled={!validYear(addMonths(active, 1).getFullYear())}
              onClick={() => move(addMonths(active, 1))}
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
          <div
            className={styles.grid}
            role="grid"
            aria-label={title}
            aria-multiselectable={props.mode === "range" || undefined}
            onPointerLeave={() => setHover(undefined)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setHover(undefined)
            }}
          >
            <div role="row" className={styles.weekdays}>
              {weekdays.map((day) => (
                <span key={day} role="columnheader" aria-label={day + "요일"}>
                  {day}
                </span>
              ))}
            </div>
            <div role="presentation" className={styles.weeks}>
              {Array.from({ length: 6 }, (_, week) => (
                <div key={week} role="row" className={styles.week}>
                  {weekdays.map((_, column) =>
                    renderDay(addDays(first, week * 7 + column))
                  )}
                </div>
              ))}
            </div>
          </div>
          <span className={error ? styles.error : styles.sr} role="status">
            {error
              ? "선택할 수 없는 날짜가 포함돼 있어요."
              : waiting
                ? "마지막 날짜를 선택해 주세요."
                : ""}
          </span>
        </>
      )}
    </div>
  )
}
