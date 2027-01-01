"use client"

import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react"
import {
  addDays,
  differenceInCalendarDays,
  format,
  parseISO,
  startOfWeek,
} from "date-fns"

import { Empty, EmptyHeader, EmptyTitle } from "./empty-state"
import styles from "./github-contributions.module.css"

export type Activity = { date: string; count: number | null; level: number }
type GitHubContributionsProps = {
  days: Activity[]
  compact?: boolean
  month?: string
  selectedDate?: string
  onDay?: (activity: Activity) => void
}

const weekdays = ["일", "월", "화", "수", "목", "금", "토"]
const dateText = (day: Activity) => day.date.replaceAll("-", ".")
const countText = (day: Activity) =>
  day.count === null ? "기록 없음" : day.count.toLocaleString("ko-KR") + "건"

function calendar(days: Activity[], compact: boolean) {
  if (!days.length)
    return { cells: [], weeks: 0, months: new Map<number, string>() }
  const ordered = [...days].sort((a, b) => a.date.localeCompare(b.date))
  const last = parseISO(ordered.at(-1)!.date)
  const earliest = parseISO(ordered[0].date)
  const start = compact
    ? new Date(
        Math.max(
          earliest.getTime(),
          addDays(startOfWeek(last), -13 * 7).getTime()
        )
      )
    : earliest
  const first = startOfWeek(start)
  const entries = new Map(ordered.map((day) => [day.date, day]))
  const cells = Array.from(
    { length: differenceInCalendarDays(last, first) + 1 },
    (_, index) => {
      const date = format(addDays(first, index), "yyyy-MM-dd")
      return index < start.getDay()
        ? undefined
        : (entries.get(date) ?? { date, count: null, level: 0 })
    }
  )
  const weeks = Math.ceil(cells.length / 7)
  const months = new Map<number, string>()
  cells.forEach((day, i) => {
    if (!day || (i !== start.getDay() && !day.date.endsWith("-01"))) return
    const week = Math.floor(i / 7)
    if (week < weeks - 1) months.set(week, Number(day.date.slice(5, 7)) + "월")
  })
  return { cells, weeks, months }
}

export function GitHubContributions({
  days,
  compact = false,
  month,
  selectedDate,
  onDay,
}: GitHubContributionsProps) {
  const [active, setActive] = useState<string>()
  const [hover, setHover] = useState<string>()
  const [picked, setSelected] = useState<string>()
  const selected = selectedDate ?? picked
  const viewport = useRef<HTMLDivElement>(null)
  const moving = useRef(false)
  const { cells, weeks, months } = useMemo(
    () => calendar(days, compact),
    [days, compact]
  )
  const tip = useRef<HTMLOutputElement>(null)
  const lastDate = cells.at(-1)?.date
  const inMonth = useMemo(
    () =>
      cells.filter((day) => day && (!month || day.date.slice(5, 7) === month)),
    [cells, month]
  )
  const chosen = cells.find((day) => day?.date === selectedDate)
  const current =
    cells.find((day) => day?.date === active) ??
    chosen ??
    inMonth.at(-1) ??
    cells.at(-1)
  const detail =
    hover === chosen?.date
      ? undefined
      : cells.find((day) => day?.date === hover)
  const total = inMonth.reduce((sum, day) => sum + (day?.count ?? 0), 0)
  const firstIndex = cells.findIndex(Boolean)
  useLayoutEffect(() => {
    const box = viewport.current
    if (!box) return
    const target = box.querySelector<HTMLButtonElement>("button[tabindex='0']")
    if (target && month)
      box.scrollLeft = target.offsetLeft - box.clientWidth / 2
    else box.scrollLeft = box.scrollWidth
    const labels = box.querySelectorAll<HTMLElement>("[data-month-label]")
    function showWholeMonths() {
      if (!box) return
      const left = box.scrollLeft
      const right = left + box.clientWidth
      for (const label of labels) {
        const start = label.offsetLeft
        label.style.visibility =
          start >= left && start + label.offsetWidth <= right
            ? "visible"
            : "hidden"
      }
    }
    showWholeMonths()
    const observer = new ResizeObserver(showWholeMonths)
    observer.observe(box)
    for (const label of labels) observer.observe(label)
    box.addEventListener("scroll", showWholeMonths)
    return () => {
      observer.disconnect()
      box.removeEventListener("scroll", showWholeMonths)
    }
  }, [lastDate, month, months])
  useLayoutEffect(() => {
    if (!moving.current) return
    moving.current = false
    const button = viewport.current?.querySelector<HTMLButtonElement>(
      "button[tabindex='0']"
    )
    button?.focus()
  }, [current?.date])

  useLayoutEffect(() => {
    const box = viewport.current
    const label = tip.current
    if (!box || !label || !detail) return
    const cell = box.querySelector<HTMLButtonElement>(
      '[data-date="' + detail.date + '"]'
    )
    if (!cell) return
    function place() {
      if (!box || !label || !cell) return
      const bounds = box.getBoundingClientRect()
      const rect = cell.getBoundingClientRect()
      const x = rect.left + rect.width / 2 - bounds.left
      label.hidden = x < 0 || x > bounds.width
      label.style.left =
        Math.max(
          0,
          Math.min(x - label.offsetWidth / 2, bounds.width - label.offsetWidth)
        ) + "px"
      label.style.top =
        (rect.top < label.offsetHeight + 12
          ? rect.bottom - bounds.top + 6
          : rect.top - bounds.top - label.offsetHeight - 6) + "px"
    }
    place()
    box.addEventListener("scroll", place)
    window.addEventListener("resize", place)
    return () => {
      box.removeEventListener("scroll", place)
      window.removeEventListener("resize", place)
    }
  }, [detail])
  const navigate = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
      if (event.key === "Escape") {
        setHover(undefined)
        return
      }
      const next = {
        ArrowDown: i + 1,
        ArrowUp: i - 1,
        ArrowRight: i + 7,
        ArrowLeft: i - 7,
        Home: event.ctrlKey ? firstIndex : i - (i % 7),
        End: event.ctrlKey ? cells.length - 1 : i + 6 - (i % 7),
      }[event.key]
      if (next === undefined) return
      event.preventDefault()
      const target =
        cells[Math.max(firstIndex, Math.min(next, cells.length - 1))]
      if (!target || target.date === current?.date) return
      moving.current = true
      setActive(target.date)
      setHover(target.date)
    },
    [cells, current?.date, firstIndex]
  )
  const grid = useMemo(
    () => (
      <div
        role="grid"
        aria-label="날짜별 활동"
        className={styles.grid}
        onBlur={(event) => {
          if (
            selectedDate &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            setActive(undefined)
        }}
      >
        {weekdays.map((weekday, row) => (
          <div key={weekday} role="row" className={styles.row}>
            {Array.from({ length: weeks }, (_, week) => {
              const index = week * 7 + row
              const day = cells[index]
              return day ? (
                <div
                  key={day.date}
                  role="gridcell"
                  aria-selected={selected === day.date}
                >
                  <button
                    type="button"
                    data-date={day.date}
                    data-level={day.level}
                    data-muted={
                      (!!month && day.date.slice(5, 7) !== month) || undefined
                    }
                    data-missing={day.count === null || undefined}
                    aria-label={
                      dateText(day) + " " + weekday + "요일 " + countText(day)
                    }
                    tabIndex={current?.date === day.date ? 0 : -1}
                    onKeyDown={(event) => navigate(event, index)}
                    onFocus={() => {
                      setActive(day.date)
                      setHover(day.date)
                    }}
                    onBlur={() => setHover(undefined)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setHover(day.date)
                    }}
                    onPointerLeave={() => setHover(undefined)}
                    onClick={() => {
                      setActive(day.date)
                      setHover(day.date)
                      setSelected(day.date)
                      onDay?.(day)
                    }}
                  />
                </div>
              ) : (
                <span key={week} aria-hidden />
              )
            })}
          </div>
        ))}
      </div>
    ),
    [cells, weeks, current, selected, onDay, navigate, month, selectedDate]
  )
  if (!current)
    return (
      <Empty role="status">
        <EmptyHeader>
          <EmptyTitle>활동 기록이 없어요</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  return (
    <figure
      data-picture
      data-slot="github-contributions"
      aria-label="GitHub 활동"
      className={styles.graph}
      data-compact={compact}
      data-short={!!selectedDate || undefined}
    >
      <div className={styles.viewport} ref={viewport}>
        <div className={styles.calendar} style={{ width: weeks * 14 - 2 }}>
          <div className={styles.months} aria-hidden>
            {Array.from(months, ([week, label]) => (
              <span key={week} data-month-label style={{ left: week * 14 }}>
                {label}
              </span>
            ))}
          </div>
          {grid}
        </div>
      </div>
      {chosen ? (
        <figcaption className={styles.chosen} aria-live="polite">
          {dateText(chosen)} · <strong>{countText(chosen)}</strong>
        </figcaption>
      ) : (
        !compact && (
          <figcaption className={styles.caption}>
            <span>
              {month
                ? Number(month) + "월"
                : cells.length - firstIndex + "일간"}{" "}
              <strong>{total.toLocaleString("ko-KR")}건</strong>
            </span>
            <span
              className={styles.legend}
              aria-label="활동량 낮음부터 높음까지"
            >
              낮음
              {[0, 1, 2, 3, 4].map((level) => (
                <span key={level} data-level={level} aria-hidden />
              ))}
              높음
            </span>
          </figcaption>
        )
      )}
      {!compact && (
        <output ref={tip} className={styles.detail} aria-live="polite">
          {detail && (
            <span>
              {dateText(detail)} · {countText(detail)}
            </span>
          )}
        </output>
      )}
    </figure>
  )
}
