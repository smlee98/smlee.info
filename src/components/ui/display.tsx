"use client"

import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  MapPin,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { useCalendarDay } from "@/hooks/use-calendar-day"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { DatePicker } from "@/components/ui/date-picker"

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ui-focus,var(--ring))]"
export function ActionBar({
  count,
  children,
  onClear,
}: {
  count: number
  children: ReactNode
  onClear: () => void
}) {
  if (!count) return null
  return (
    <div
      role="group"
      aria-label="일괄 작업"
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-popover p-2"
    >
      <span
        role="status"
        className="px-1 text-sm font-medium whitespace-nowrap tabular-nums"
      >
        {count}개 선택
      </span>
      {children}
      <Button variant="ghost" size="sm" onClick={onClear}>
        해제
      </Button>
    </div>
  )
}
export function EmptyState({
  title,
  description,
  action,
  icon = <CircleHelp />,
}: {
  title: string
  description: string
  action?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 rounded-2xl p-4 text-center">
      <span
        className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground [&_svg]:size-5"
        aria-hidden
      >
        {icon}
      </span>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  )
}
export type AgendaEntry = {
  id: string
  day: string
  time: string
  title: string
  detail?: string
  durationMinutes?: number
  tone?: "blue" | "mint" | "violet" | "amber" | "slate"
}
function shiftDay(day: string, amount: number) {
  const date = new Date(day + "T00:00:00Z")
  if (Number.isNaN(date.valueOf())) return day
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}

const agendaTones = {
  blue: "[--event-color:var(--ui-action,var(--primary))]",
  slate:
    "[--event-color:var(--color-slate-500)] dark:[--event-color:var(--color-slate-400)]",
  mint: "[--event-color:var(--color-emerald-500)]",
  violet: "[--event-color:var(--color-violet-500)]",
  amber: "[--event-color:var(--color-amber-500)]",
}

function minutesOf(time: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time)
  return match ? Number(match[1]) * 60 + Number(match[2]) : undefined
}

function agendaSlots(rows: AgendaEntry[]) {
  const dated = rows
    .flatMap((entry) => {
      const minute = minutesOf(entry.time)
      if (minute === undefined) return []
      const duration = entry.durationMinutes ?? 60
      return [
        {
          entry,
          minute,
          end: Math.min(
            1440,
            minute + Math.max(15, Number.isFinite(duration) ? duration : 60)
          ),
          lane: 0,
          lanes: 1,
        },
      ]
    })
    .sort((a, b) => a.minute - b.minute || b.end - a.end)
  let interval: typeof dated = []
  let ends: number[] = []
  let groupEnd = -1
  for (const slot of dated) {
    if (slot.minute >= groupEnd) {
      for (const item of interval) item.lanes = ends.length
      interval = []
      ends = []
    }
    const free = ends.findIndex((end) => end <= slot.minute)
    slot.lane = free === -1 ? ends.length : free
    ends[slot.lane] = slot.end
    groupEnd = Math.max(groupEnd, slot.end)
    interval.push(slot)
  }
  for (const item of interval) item.lanes = ends.length
  return dated
}

type AgendaNavigation = {
  day: string
  onDayChange: (value: string) => void
  today?: string
  timeZone?: string
  locale: string
  toolbar?: ReactNode
}

function agendaDate(
  locale: string,
  value: string,
  options: Intl.DateTimeFormatOptions
) {
  return new Date(value + "T00:00:00Z").toLocaleDateString(locale, {
    timeZone: "UTC",
    ...options,
  })
}

function weekOf(day: string) {
  const selected = new Date(day + "T00:00:00Z")
  const monday = shiftDay(day, -((selected.getUTCDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => shiftDay(monday, index))
}

function AgendaHeader({
  day,
  onDayChange,
  locale,
  toolbar,
  today,
  timeZone,
  weekly = false,
}: AgendaNavigation & { weekly?: boolean }) {
  const id = useId()
  const week = weekOf(day)
  const step = weekly ? 7 : 1

  return (
    <nav aria-label={weekly ? "주간 탐색" : "날짜 탐색"}>
      <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-1 @min-[34rem]/agenda:px-5 @min-[34rem]/agenda:pt-4">
        <div className="flex min-w-0 flex-1 items-center gap-1">
          {weekly ? (
            <h2 className="me-2 truncate text-lg font-semibold tracking-tight">
              {agendaDate(locale, day, { year: "numeric", month: "long" })}
            </h2>
          ) : (
            <div className="me-auto w-36 min-w-0 @min-[34rem]/agenda:me-2">
              <DatePicker
                label=""
                className="h-9 rounded-lg border-transparent bg-transparent ps-1 text-base font-semibold tracking-tight hover:bg-muted md:text-base"
                value={day}
                onValueChange={(next) => {
                  if (next) onDayChange(next)
                }}
                aria-label="일정 날짜"
                timeZone={timeZone}
                locale={locale}
              />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={weekly ? "이전 주" : "이전 날짜"}
            onClick={() => onDayChange(shiftDay(day, -step))}
          >
            <ChevronLeft className="rtl:rotate-180" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={weekly ? "다음 주" : "다음 날짜"}
            onClick={() => onDayChange(shiftDay(day, step))}
          >
            <ChevronRight className="rtl:rotate-180" />
          </Button>
        </div>
        {toolbar}
      </div>
      <div
        className={cn(
          "grid grid-cols-7",
          weekly
            ? "ms-14 me-5 mb-3"
            : "mx-2 border-b border-border/60 pb-1 @min-[34rem]/agenda:mx-5"
        )}
      >
        {week.map((value) => (
          <button
            type="button"
            id={id + value}
            key={value}
            aria-label={agendaDate(locale, value, {
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
            aria-pressed={value === day}
            tabIndex={value === day ? 0 : -1}
            data-agenda-day={value}
            aria-current={today === value ? "date" : undefined}
            className="group flex min-w-0 flex-col items-center gap-1 rounded-lg py-1.5 text-xs text-muted-foreground outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            onClick={() => onDayChange(value)}
            onKeyDown={(event) => {
              const rtl =
                getComputedStyle(event.currentTarget).direction === "rtl"
                  ? -1
                  : 1
              const next =
                event.key === "ArrowRight"
                  ? shiftDay(value, rtl)
                  : event.key === "ArrowLeft"
                    ? shiftDay(value, -rtl)
                    : event.key === "Home"
                      ? week[0]
                      : event.key === "End"
                        ? week[6]
                        : event.key === "ArrowUp"
                          ? shiftDay(value, -7)
                          : event.key === "ArrowDown"
                            ? shiftDay(value, 7)
                            : null
              if (!next) return
              event.preventDefault()
              onDayChange(next)
              const button = document.getElementById(id + next)
              if (button) button.focus()
              else
                requestAnimationFrame(() =>
                  document.getElementById(id + next)?.focus()
                )
            }}
          >
            <span>{agendaDate(locale, value, { weekday: "short" })}</span>
            <span
              className={cn(
                "relative grid size-7 place-items-center rounded-full text-sm font-semibold text-foreground tabular-nums transition-colors group-hover:bg-muted motion-reduce:transition-none",
                value === today &&
                  "after:absolute after:bottom-0.5 after:mx-auto after:size-[3px] after:rounded-full after:bg-current",
                value === day &&
                  "bg-[var(--ui-solid,var(--primary))] text-[var(--ui-action-fg,var(--primary-foreground))] group-hover:bg-[var(--ui-solid,var(--primary))]"
              )}
            >
              {agendaDate(locale, value, { day: "numeric" }).replace(/일$/, "")}
            </span>
          </button>
        ))}
      </div>
    </nav>
  )
}

function AgendaWeek({
  rows,
  ...navigation
}: AgendaNavigation & { rows: AgendaEntry[] }) {
  const { day, locale } = navigation
  const week = weekOf(day)
  const columns = week.map((value) => ({
    value,
    slots: agendaSlots(rows.filter((entry) => entry.day === value)),
  }))
  const slots = columns.flatMap((column) => column.slots)
  const first =
    Math.floor(Math.min(480, ...slots.map((slot) => slot.minute)) / 60) * 60
  const last =
    Math.ceil(Math.max(1080, ...slots.map((slot) => slot.end)) / 60) * 60
  const span = last - first
  const step = span > 720 ? 180 : 120
  const times = Array.from(
    { length: Math.floor(span / step) + 1 },
    (_, i) => first / 60 + (i * step) / 60
  )
  if (times.at(-1) !== last / 60) times.push(last / 60)
  const pixelsPerMinute = 0.56
  const heights = { height: span * pixelsPerMinute }
  const position = (minute: number) => (100 * (minute - first)) / span + "%"

  return (
    <section
      data-slot="agenda-week"
      aria-label="주간 시간표"
      className="hidden pb-5 @min-[34rem]/agenda:block"
    >
      <AgendaHeader {...navigation} weekly />
      <div className="me-5 grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-e border-border/40">
        <div style={heights} aria-hidden className="relative">
          {times.map((hour) => (
            <time
              key={hour}
              style={{ top: position(hour * 60) }}
              className="absolute end-3 -translate-y-1/2 text-[11px] text-muted-foreground tabular-nums"
            >
              {String(hour).padStart(2, "0")}:00
            </time>
          ))}
        </div>
        {columns.map(({ value, slots }) => (
          <section
            key={value}
            style={heights}
            aria-label={agendaDate(locale, value, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
            data-selected={value === day || undefined}
            className="relative min-w-0 border-s border-border/40 data-selected:bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_4%,transparent)]"
          >
            {times.map((hour) => (
              <span
                key={hour}
                aria-hidden
                style={{ top: position(hour * 60) }}
                className="pointer-events-none absolute inset-x-0 border-t border-border/60"
              />
            ))}
            <ul className="absolute inset-0 list-none">
              {slots.map(({ entry, minute, end, lane, lanes }) => (
                <li
                  key={entry.id}
                  style={{
                    insetInlineStart: `calc(${(lane / lanes) * 100}% + 3px)`,
                    width: `calc(${100 / lanes}% - 6px)`,
                    top: position(minute),
                    height: (100 * (end - minute)) / span + "%",
                  }}
                  title={[entry.time, entry.title, entry.detail]
                    .filter(Boolean)
                    .join(" · ")}
                  className={cn(
                    "absolute flex flex-col justify-center overflow-hidden rounded-md bg-[color-mix(in_oklab,var(--event-color)_11%,var(--popover))] px-1.5 text-[11px] leading-snug before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:rounded-full before:bg-[var(--event-color)] @min-[48rem]/agenda:px-2.5 @min-[48rem]/agenda:text-[13px] dark:bg-[color-mix(in_oklab,var(--event-color)_17%,var(--popover))]",
                    agendaTones[entry.tone ?? "blue"]
                  )}
                >
                  <strong className="block shrink-0 truncate font-semibold tracking-tight">
                    {entry.title}
                  </strong>
                  <time
                    dateTime={entry.time}
                    className={cn(
                      "shrink-0 text-[11px] text-foreground/65 tabular-nums",
                      (end - minute) * pixelsPerMinute < 36 && "sr-only"
                    )}
                  >
                    {entry.time}
                  </time>
                  {entry.detail && (
                    <span className="sr-only">{entry.detail}</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {!slots.length && (
        <p
          role="status"
          className="border-t px-3 py-2 text-xs text-muted-foreground"
        >
          이 주에는 표시할 일정이 없어요.
        </p>
      )}
    </section>
  )
}
export function Agenda({
  rows,
  day,
  onDayChange,
  locale = "ko-KR",
  view = "list",
  toolbar,
  timeZone,
  renderEntryAction,
}: {
  rows: AgendaEntry[]
  day?: string
  onDayChange?: (value: string) => void
  locale?: string
  view?: "list" | "week"
  timeZone?: string
  renderEntryAction?: (entry: AgendaEntry) => ReactNode
  toolbar?: ReactNode
}) {
  const today = useCalendarDay(timeZone)
  const canNavigate =
    day && onDayChange && !Number.isNaN(new Date(day + "T00:00:00Z").valueOf())
  const showWeek = view === "week" && canNavigate
  const days = Array.from(new Set(rows.map((row) => row.day))).sort()
  const active = day ? days.filter((entry) => entry === day) : days
  return (
    <section
      className="@container/agenda w-full rounded-2xl border border-border/50 bg-popover"
      aria-label="일정"
    >
      {showWeek && (
        <AgendaWeek
          rows={rows}
          day={day}
          onDayChange={onDayChange}
          today={today}
          timeZone={timeZone}
          locale={locale}
          toolbar={toolbar}
        />
      )}
      <div
        className={showWeek ? "@min-[34rem]/agenda:hidden" : undefined}
        data-slot="agenda-list"
      >
        {canNavigate && (
          <AgendaHeader
            day={day}
            onDayChange={onDayChange}
            today={today}
            timeZone={timeZone}
            locale={locale}
            toolbar={toolbar}
          />
        )}
        {active.length === 0 ? (
          <p
            role="status"
            className="py-10 text-center text-sm text-muted-foreground"
          >
            일정이 없어요
          </p>
        ) : (
          <div className="space-y-3 px-4 pb-2 @min-[34rem]/agenda:px-6">
            {active.map((day) => (
              <section key={day}>
                <h3
                  className={
                    canNavigate ? "sr-only" : "pt-4 text-sm font-semibold"
                  }
                >
                  <time dateTime={day}>
                    {agendaDate(locale, day, {
                      month: "long",
                      day: "numeric",
                      weekday: "short",
                    })}
                  </time>
                </h3>
                <ul className="divide-y divide-border/55">
                  {rows
                    .filter((row) => row.day === day)
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((row) => (
                      <li
                        className="flex items-baseline gap-3 py-3.5 text-sm"
                        key={row.id}
                      >
                        <time
                          dateTime={row.time}
                          className="w-10 shrink-0 text-[13px] text-muted-foreground tabular-nums"
                        >
                          {row.time}
                        </time>
                        <span
                          className={cn(
                            "mt-1.5 size-1.5 shrink-0 self-start rounded-full bg-[var(--event-color)]",
                            agendaTones[row.tone ?? "blue"]
                          )}
                          aria-hidden
                        />
                        <span className="min-w-0 flex-1 wrap-anywhere break-keep">
                          <span className="font-semibold">{row.title}</span>
                          {row.detail && (
                            <span className="mt-0.5 block text-xs text-muted-foreground">
                              {row.detail}
                            </span>
                          )}
                        </span>
                        {renderEntryAction?.(row)}
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
export function Carousel({
  slides,
  label = "캐러셀",
  pagination,
}: {
  slides: {
    id: string
    content: ReactNode
    thumbnail?: ReactNode
    title?: string
  }[]
  label?: string
  pagination?: "banner" | "card"
}) {
  const [current, setCurrent] = useState(0)
  const start = useRef<{ x: number; id: number; time: number } | null>(null)
  const moved = useRef(false)
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const slide = Math.min(current, Math.max(0, slides.length - 1))
  const go = (n: number) =>
    setCurrent(Math.max(0, Math.min(slides.length - 1, n)))
  if (!slides.length) return null
  return (
    <section
      aria-label={label}
      aria-roledescription="캐러셀"
      data-slot="carousel"
      data-pagination={pagination}
      className="relative grid w-full gap-2"
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault()
          go(slide + (e.key === "ArrowRight" ? 1 : -1))
        }
      }}
      tabIndex={0}
    >
      <div
        className="cursor-grab touch-pan-y overflow-hidden active:cursor-grabbing"
        data-slot="carousel-slide"
        data-dragging={dragging || undefined}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(event) => {
          if (moved.current && event.detail) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          // Suppress only the click generated by the preceding drag.
          moved.current = false
          if (
            e.target instanceof Element &&
            e.target.closest(
              "button,input,textarea,select,[contenteditable=true],[role=button]"
            )
          )
            return
          start.current = { x: e.clientX, id: e.pointerId, time: e.timeStamp }
          if (e.target instanceof Element)
            e.target.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (
            start.current?.id !== e.pointerId ||
            (Math.abs(e.clientX - start.current.x) < 5 && !moved.current)
          )
            return
          moved.current = true
          setDragging(true)
          if (
            !matchMedia("(prefers-reduced-motion: reduce)").matches &&
            !e.currentTarget.closest('[data-ui-motion="reduce"]')
          ) {
            setOffset(
              Math.max(
                -e.currentTarget.clientWidth,
                Math.min(
                  e.currentTarget.clientWidth,
                  (e.clientX - start.current.x) *
                    ((slide === 0 && e.clientX > start.current.x) ||
                    (slide === slides.length - 1 && e.clientX < start.current.x)
                      ? 0.22
                      : 1)
                )
              )
            )
          }
        }}
        onPointerUp={(e) => {
          const previous = start.current
          if (previous?.id !== e.pointerId) return
          const distance = Math.abs(e.clientX - previous.x)
          const quickSwipe =
            distance > 35 &&
            distance / Math.max(1, e.timeStamp - previous.time) > 0.55
          if (distance >= (e.currentTarget.clientWidth - 16) / 2 || quickSwipe)
            go(slide + (e.clientX < previous.x ? 1 : -1))
          start.current = null
          setDragging(false)
          setOffset(0)
        }}
        onLostPointerCapture={(event) => {
          if (start.current?.id !== event.pointerId) return
          start.current = null
          setDragging(false)
          setOffset(0)
        }}
      >
        <div
          data-slot="carousel-track"
          className={cn(
            "flex select-none",
            slides.length > 1 && "w-[calc(100%-16px)]"
          )}
          style={{
            transform:
              "translateX(calc(" +
              -slide * 100 +
              "% + " +
              (offset + (slide > 0 && slide === slides.length - 1 ? 24 : 0)) +
              "px))",
          }}
        >
          {slides.map((item, index) => (
            <div
              key={item.id}
              className={cn(
                "min-w-0 shrink-0 basis-full",
                slides.length > 1 && "pe-2"
              )}
              aria-roledescription="슬라이드"
              aria-label={item.title ?? index + 1 + " / " + slides.length}
              aria-hidden={index !== slide || undefined}
              inert={index !== slide || undefined}
            >
              <div className="overflow-hidden rounded-2xl bg-muted">
                {item.content}
              </div>
            </div>
          ))}
        </div>
      </div>
      {pagination && slides.length > 1 && (
        <div data-slot="carousel-dots" role="group" aria-label="슬라이드 위치">
          {slides.map((item, index) => (
            <button
              type="button"
              key={item.id}
              aria-label={item.title ?? index + 1 + "번 슬라이드"}
              aria-current={index === slide ? "true" : undefined}
              onClick={() => go(index)}
            >
              <span />
            </button>
          ))}
        </div>
      )}
      {slides.some((item) => item.thumbnail) && (
        <div
          role="group"
          aria-label="슬라이드로 이동"
          className="flex justify-center gap-1"
        >
          {slides.map((item, index) => (
            <button
              type="button"
              aria-label={item.title ?? index + 1 + "번 슬라이드"}
              aria-current={index === slide ? "true" : undefined}
              onClick={() => go(index)}
              key={item.id}
              className={cn(
                "grid size-8 place-items-center overflow-hidden rounded-lg bg-muted text-xs ring-1 ring-transparent ring-offset-1 ring-offset-background aria-current:ring-[var(--ui-action,var(--primary))]",
                focus
              )}
            >
              {item.thumbnail ?? index + 1}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="이전 장"
          disabled={slide === 0}
          onClick={() => go(slide - 1)}
        >
          <ChevronLeft />
        </Button>
        <span
          aria-live="polite"
          className="text-xs text-muted-foreground tabular-nums"
        >
          {slide + 1} / {slides.length}
        </span>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="다음 장"
          disabled={slide === slides.length - 1}
          onClick={() => go(slide + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </section>
  )
}
export function ItemCard({
  title,
  description,
  media,
  action,
}: {
  title: ReactNode
  description: ReactNode
  media?: ReactNode
  action?: ReactNode
}) {
  return (
    <article
      data-slot="item-card"
      className="flex min-w-0 items-center gap-2.5 rounded-[var(--ui-radius-control,1rem)] border border-border/70 bg-card p-2.5"
    >
      {media && (
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted [&_svg]:size-4">
          {media}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-medium [overflow-wrap:anywhere]">
          {title}
        </h3>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {action}
    </article>
  )
}
export function ItemCardGroup({
  children,
  className,
  ...props
}: ComponentProps<"ul">) {
  return (
    <ul className={cn("grid grid-cols-1 gap-2", className)} {...props}>
      {children}
    </ul>
  )
}

export function KPI({
  label,
  value,
  unit,
  trend,
  previous,
  comparison,
  loading,
}: {
  label: string
  value: number
  unit?: string
  trend?: number
  previous?: number | null
  comparison?: string
  loading?: boolean
}) {
  const format = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 })
  const ratio =
    previous === undefined
      ? trend
      : previous === null || previous === 0
        ? null
        : (100 * (value - previous)) / Math.abs(previous)
  const change =
    ratio != null && Number.isFinite(ratio) ? Math.round(ratio * 10) / 10 : null
  return (
    <Card className="min-w-0 gap-0 py-3">
      <CardContent className="px-3">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p
          aria-busy={loading}
          className="mt-1 flex flex-wrap items-baseline gap-1"
        >
          <strong className="min-w-0 text-2xl font-semibold tracking-tight [overflow-wrap:anywhere] tabular-nums">
            {loading || !Number.isFinite(value) ? "—" : format.format(value)}
          </strong>
          {unit && <span className="text-xs">{unit}</span>}
        </p>
        {ratio !== undefined && !loading && (
          <p className="mt-1 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
            {comparison && <span>{comparison}</span>}
            {change === null ? (
              "비교 불가"
            ) : (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5",
                  change > 0 && "text-emerald-700 dark:text-emerald-300",
                  change < 0 && "text-red-700 dark:text-red-300"
                )}
              >
                {change === 0 ? null : change > 0 ? (
                  <ArrowUpRight size={12} aria-hidden />
                ) : (
                  <ArrowDownRight size={12} aria-hidden />
                )}
                <span>
                  {change > 0 ? "+" : ""}
                  {format.format(Math.abs(change) === 0 ? 0 : change)}%
                </span>
              </span>
            )}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
export function KPIGroup({
  children,
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
export function Timeline({
  events,
  collapsibleDetails = false,
}: {
  collapsibleDetails?: boolean
  events: { id: string; time: string; label: string; detail?: ReactNode }[]
}) {
  return (
    <ol className="grid min-w-0 grid-cols-[fit-content(35%)_1fr] gap-x-3">
      {events.map((event) => (
        <li
          key={event.id}
          className="col-span-2 grid grid-cols-subgrid items-start [overflow-wrap:anywhere]"
        >
          <p className="text-xs leading-5 text-muted-foreground tabular-nums">
            {event.time}
          </p>
          <div className="relative min-w-0 ps-5 pb-4 before:absolute before:start-[3.5px] before:top-2.5 before:-bottom-2.5 before:w-px before:bg-border [li:last-child>&]:pb-0 [li:last-child>&]:before:hidden">
            <span
              data-slot="timeline-dot"
              aria-hidden
              className="absolute start-0 top-1.5 size-2 rounded-full bg-[var(--ui-action,var(--primary))] ring-2 ring-card"
            />
            {collapsibleDetails && event.detail ? (
              <details className="group/entry">
                <summary
                  aria-label={event.time + " " + event.label}
                  className={cn(
                    "-my-1.5 flex min-h-8 cursor-pointer list-none items-center justify-between gap-1 rounded-md py-1.5 text-sm leading-5",
                    focus
                  )}
                >
                  <strong className="font-medium">{event.label}</strong>
                  <ChevronRight
                    className="size-3.5 shrink-0 text-muted-foreground group-open/entry:rotate-90 motion-safe:transition-transform"
                    aria-hidden
                  />
                </summary>
                <div className="mt-1 text-xs leading-5 text-muted-foreground">
                  {event.detail}
                </div>
              </details>
            ) : (
              <>
                <strong className="block text-sm leading-5 font-medium">
                  {event.label}
                </strong>
                {event.detail && (
                  <div className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    {event.detail}
                  </div>
                )}
              </>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
export function Widget({
  title,
  action,
  status = "ready",
  keepContent = false,
  children,
}: {
  title: string
  action?: ReactNode
  status?: "loading" | "ready" | "error"
  keepContent?: boolean
  children: ReactNode
}) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      aria-busy={status === "loading"}
      className="rounded-2xl border border-border/70 bg-popover p-3"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 id={id} className="text-sm font-semibold">
          {title}
        </h3>
        {action}
      </div>
      {(keepContent || status === "ready") && children}
      {status === "loading" ? (
        <p role="status" className="text-sm text-muted-foreground">
          불러오고 있어요…
        </p>
      ) : status === "error" ? (
        <p
          role="alert"
          className="text-sm text-[var(--ui-error-text,var(--destructive))]"
        >
          불러오지 못했어요.
        </p>
      ) : null}
    </section>
  )
}
export function ListView({
  items,
  value,
  onValueChange,
}: {
  items: { id: string; label: string; detail?: string; disabled?: boolean }[]
  value?: string
  onValueChange: (value: string) => void
}) {
  const id = useId()
  if (!items.length)
    return (
      <EmptyState
        title="목록이 비어 있어요"
        description="항목을 추가하면 여기에 보여요."
      />
    )
  return (
    <fieldset
      aria-label="항목 선택"
      className="min-w-0 divide-y divide-border overflow-hidden rounded-2xl border bg-popover"
    >
      {items.map((item) => (
        <label
          key={item.id}
          className={cn(
            "relative flex min-h-11 items-center gap-2.5 bg-clip-padding p-2.5 text-sm transition-colors first:rounded-t-[inherit] last:rounded-b-[inherit] focus-within:ring-2 focus-within:ring-[var(--ui-focus,var(--ring))] focus-within:ring-inset motion-reduce:transition-none",
            item.disabled ? "opacity-50" : "cursor-pointer hover:bg-muted/50",
            value === item.id && "bg-muted"
          )}
        >
          <input
            className="size-4 shrink-0 accent-[var(--ui-solid,var(--ui-action,var(--primary)))]"
            type="radio"
            name={id}
            value={item.id}
            disabled={item.disabled}
            checked={value === item.id}
            onChange={() => onValueChange(item.id)}
          />
          <span className="grid min-w-0 gap-0.5 [overflow-wrap:anywhere]">
            <span>{item.label}</span>
            {item.detail && (
              <span className="text-xs text-muted-foreground">
                {item.detail}
              </span>
            )}
          </span>
        </label>
      ))}
    </fieldset>
  )
}
export type MapPoint = {
  id: string
  label: string
  x: number
  y: number
  description?: string
}
export type MapViewport = { x: number; y: number; zoom: number }
const initialViewport = { x: 0.5, y: 0.5, zoom: 1 }
export function PointMap({
  points,
  image,
  label,
  value,
  onValueChange,
  viewport,
  onViewportChange,
  renderMap,
}: {
  points: MapPoint[]
  image?: ReactNode
  label: string
  value?: string
  onValueChange: (id: string) => void
  viewport?: MapViewport
  onViewportChange?: (value: MapViewport) => void
  renderMap?: (value: MapViewport) => ReactNode
}) {
  const [internal, setInternal] = useState(initialViewport)
  const view = viewport ?? internal
  const { zoom } = view
  const drag = useRef<{
    id: number
    x: number
    y: number
    view: MapViewport
  } | null>(null)
  const selected = points.find((point) => point.id === value)
  function update(latest: MapViewport) {
    const zoom = Math.max(1, Math.min(2.5, latest.zoom))
    const inset = 0.5 / zoom
    const next = {
      zoom,
      x: Math.max(inset, Math.min(1 - inset, latest.x)),
      y: Math.max(inset, Math.min(1 - inset, latest.y)),
    }
    if (!viewport) setInternal(next)
    onViewportChange?.(next)
  }
  function choose(point: MapPoint) {
    onValueChange(point.id)
    update({ ...view, x: point.x, y: point.y })
  }
  return (
    <section aria-label={label} className="space-y-2">
      <div
        role="group"
        tabIndex={0}
        aria-label="지도 이동 및 확대"
        data-slot="map-view"
        className={cn(
          "relative grid h-36 place-items-center overflow-hidden rounded-2xl border bg-muted",
          zoom > 1 && "cursor-grab touch-none active:cursor-grabbing",
          focus
        )}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return
          const delta = 0.085 / zoom
          if (e.key === "ArrowLeft") update({ ...view, x: view.x - delta })
          else if (e.key === "ArrowRight")
            update({ ...view, x: view.x + delta })
          else if (e.key === "ArrowUp") update({ ...view, y: view.y - delta })
          else if (e.key === "ArrowDown") update({ ...view, y: view.y + delta })
          else if (e.key === "+") update({ ...view, zoom: zoom + 0.25 })
          else if (e.key === "-") update({ ...view, zoom: zoom - 0.25 })
          else if (e.key === "Home") update(initialViewport)
          else return
          e.preventDefault()
        }}
        onPointerDown={(e) => {
          if (
            zoom <= 1 ||
            !e.isPrimary ||
            e.button !== 0 ||
            (e.target instanceof Element && e.target.closest("button,a"))
          )
            return
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, view }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const start = drag.current
          if (start?.id !== e.pointerId) return
          const panel = e.currentTarget
          update({
            ...start.view,
            x: start.view.x - (e.clientX - start.x) / panel.clientWidth / zoom,
            y: start.view.y - (e.clientY - start.y) / panel.clientHeight / zoom,
          })
        }}
        onPointerCancel={(e) => {
          if (drag.current?.id === e.pointerId) update(drag.current.view)
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
      >
        <div
          className="relative size-full"
          data-slot="map-layer"
          style={{
            transform: `translate(${(0.5 - view.x) * 100 * zoom}%, ${(0.5 - view.y) * 100 * zoom}%) scale(${zoom})`,
          }}
        >
          {renderMap ? renderMap(view) : image}
          {points.map((point) => (
            <button
              key={point.id}
              type="button"
              aria-label={point.label}
              aria-pressed={value === point.id}
              tabIndex={
                Math.abs(point.x - view.x) * zoom > 0.48 ||
                Math.abs(point.y - view.y) * zoom > 0.48
                  ? -1
                  : 0
              }
              className={cn(
                "absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border bg-popover text-popover-foreground shadow-sm aria-pressed:z-10 aria-pressed:bg-[var(--ui-solid,var(--ui-action,var(--primary)))] aria-pressed:text-[var(--ui-action-fg,var(--primary-foreground))]",
                focus
              )}
              style={{
                left: `${point.x * 100}%`,
                top: `${point.y * 100}%`,
                scale: 1 / zoom,
              }}
              onClick={() => choose(point)}
            >
              <MapPin size={15} />
            </button>
          ))}
        </div>
        {selected &&
          Math.abs(selected.x - view.x) * zoom <= 0.5 &&
          Math.abs(selected.y - view.y) * zoom <= 0.5 && (
            <span
              aria-hidden
              data-slot="map-point-label"
              className="pointer-events-none absolute z-10 max-w-[min(8rem,90%)] -translate-x-1/2 truncate rounded-lg bg-popover px-2 py-1 text-xs font-medium text-popover-foreground shadow-sm"
              style={{
                left:
                  "clamp(min(4.25rem,50%), " +
                  (50 + (selected.x - view.x) * 100 * zoom) +
                  "%, max(50%,100% - 4.25rem))",
                top:
                  "clamp(4px, " +
                  (50 + (selected.y - view.y) * 100 * zoom) +
                  "% + " +
                  ((selected.y - view.y) * zoom < -0.12 ? "19px" : "-43px") +
                  ", 100% - 28px)",
              }}
            >
              {selected.label}
            </span>
          )}
        <div className="absolute right-1 bottom-1 z-10 flex gap-1">
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="축소"
            disabled={zoom <= 1}
            onClick={() => update({ ...view, zoom: zoom - 0.25 })}
          >
            −
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="확대"
            disabled={zoom >= 2.5}
            onClick={() => update({ ...view, zoom: zoom + 0.25 })}
          >
            +
          </Button>
        </div>
      </div>
      <ul className="flex flex-wrap gap-1">
        {points.map((point) => (
          <li key={point.id}>
            <Button
              size="sm"
              variant={point.id === value ? "secondary" : "ghost"}
              aria-pressed={point.id === value}
              onClick={() => choose(point)}
            >
              {point.label}
            </Button>
          </li>
        ))}
      </ul>
      {selected?.description && (
        <p role="status" className="px-1 text-xs text-muted-foreground">
          {selected.description}
        </p>
      )}
    </section>
  )
}
