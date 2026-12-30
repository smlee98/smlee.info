"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
} from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Button } from "@/components/ui/button"
import { DatePicker, TimeField } from "@/components/ui/date-picker"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { AgendaEntry } from "@/components/ui/display"
import { Input } from "@/components/ui/input"

const initial = "2026-12-24"
const example: AgendaEntry[] = [
  {
    id: "meet",
    day: initial,
    title: "배포 전 점검",
    time: "10:00",
    detail: "회의실 A",
    durationMinutes: 30,
  },
  {
    id: "review",
    day: initial,
    title: "디자인 리뷰",
    time: "14:00",
    detail: "작업실",
    durationMinutes: 60,
    tone: "slate",
  },
  {
    id: "plan",
    day: "2026-12-25",
    title: "다음 주 계획",
    time: "11:00",
    detail: "작업실",
    durationMinutes: 30,
  },
]
function minutes(time: string) {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}
function clock(value: number) {
  return [Math.floor(value / 60), value % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":")
}
export default function Example({
  initialEntries = example,
  onAdd,
  onUpdate,
  entry,
}: {
  entry?: "agenda"
  initialEntries?: AgendaEntry[]
  onAdd?: (entry: AgendaEntry) => void | Promise<void>
  onUpdate?: (entry: AgendaEntry) => void | Promise<void>
} = {}) {
  const id = useId()
  const [day, setDay] = useState(initial)
  const week = ["일", "월", "화", "수", "목", "금", "토"]
  const offset = (index: number) =>
    new Date(Date.parse(day + "T12:00:00Z") + index * 86400000)
      .toISOString()
      .slice(0, 10)
  const days = Array.from({ length: 7 }, (_, i) =>
    offset(i - new Date(day + "T12:00:00Z").getUTCDay())
  )
  function moveDay(index: number) {
    setDay(offset(index))
    setInline(undefined)
  }
  const [rows, setRows] = useState(initialEntries)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [time, setTime] = useState("10:00")
  const [editing, setEditing] = useState<AgendaEntry>()
  const returnFocus = useRef<HTMLButtonElement>(null)
  const [end, setEnd] = useState("10:30")
  const duration = minutes(end) - minutes(time)
  const today = rows
    .filter((r) => r.day === day)
    .sort((a, b) => minutes(a.time) - minutes(b.time))
  const gaps = today.flatMap((item, index) => {
    const start = minutes(item.time) + (item.durationMinutes ?? 30)
    const end = today[index + 1] ? minutes(today[index + 1].time) : 1440
    return end - start >= 30 ? [{ start, end }] : []
  })
  const [inline, setInline] = useState<number>()
  const [available, setAvailable] = useState("")
  const [error, setError] = useState("")
  const { pending: busy, run } = useSingleRequest()
  const seq = useRef(0)
  const timeField = useRef<HTMLInputElement>(null)
  const nameField = useRef<HTMLInputElement>(null)
  function conflictAt(start: number) {
    return rows.find(
      (r) =>
        r.day === day &&
        r.id !== editing?.id &&
        start < minutes(r.time) + (r.durationMinutes ?? 30) &&
        start + duration > minutes(r.time)
    )
  }
  function begin(entryId?: string, startAt = "10:00") {
    // The agenda decorates detail with the end time. Edit only the source row.
    const row =
      entryId === undefined
        ? undefined
        : rows.find((item) => item.id === entryId)
    if (entryId !== undefined && !row) return
    setEditing(row)
    setTitle(row?.title ?? "")
    setTime(row?.time ?? startAt)
    setEnd(clock(minutes(row?.time ?? startAt) + (row?.durationMinutes ?? 30)))
    setError("")
    setAvailable("")
    setOpen(true)
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    setAvailable("")
    const start = minutes(time)
    if (!title.trim()) {
      nameField.current?.focus()
      setError("일정 이름을 입력해 주세요.")
      return
    }
    if (!Number.isFinite(duration) || duration <= 0) {
      setError("종료 시간은 시작 시간보다 늦어야 해요.")
      return
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || start + duration > 1440) {
      timeField.current?.focus()
      setError(clock(1440 - duration) + "까지 시작하는 시간을 입력해 주세요.")
      return
    }
    const conflict = conflictAt(start)
    if (conflict) {
      timeField.current?.focus()
      setError("‘" + conflict.title + "’ 일정과 겹쳐요. 시간을 바꿔 주세요.")
      for (let slot = start + 1; slot + duration <= 1440; slot++) {
        if (!conflictAt(slot)) {
          setAvailable(clock(slot))
          break
        }
      }
      return
    }
    const entry: AgendaEntry = {
      ...editing,
      id: editing?.id ?? id + "-" + seq.current++,
      day,
      title: title.trim(),
      time,
      detail: editing ? editing.detail : "작업실",
      durationMinutes: duration,
    }
    const result = await run(() =>
      editing ? onUpdate?.(entry) : onAdd?.(entry)
    )
    if (!result) return
    if (!result.ok) {
      setError("저장하지 못했어요. 다시 시도해 주세요.")
      return
    }
    setRows((before) =>
      editing
        ? before.map((item) => (item.id === entry.id ? entry : item))
        : [...before, entry]
    )
    setOpen(false)
    setInline(undefined)
    toast.success(editing ? "일정을 수정했어요." : "일정을 추가했어요.")
  }
  const editor = (
    <form className="grid gap-4" noValidate onSubmit={save}>
      <label className="grid gap-1.5 font-medium">
        일정 이름
        <Input
          ref={nameField}
          aria-describedby={error && !title.trim() ? id + "-error" : undefined}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            setError("")
          }}
          maxLength={60}
          readOnly={busy}
        />
      </label>
      <TimeField
        label="시작 시간"
        ref={timeField}
        aria-describedby={error && title.trim() ? id + "-error" : undefined}
        value={time}
        onChange={(event) => {
          setTime(event.currentTarget.value)
          setAvailable("")
          setError("")
        }}
        readOnly={busy}
      />
      <label className="grid gap-1.5 font-medium">
        종료 시간
        <Input
          type="time"
          value={end}
          onChange={(e) => {
            setEnd(e.target.value)
            setError("")
            setAvailable("")
          }}
          disabled={busy}
        />
      </label>
      {duration > 0 &&
        today
          .filter(
            (r) =>
              r.id !== editing?.id &&
              minutes(r.time) < minutes(end) &&
              minutes(r.time) + (r.durationMinutes ?? 30) > minutes(time)
          )
          .map((r) => {
            const start = Math.max(minutes(r.time), minutes(time)),
              stop = Math.min(
                minutes(r.time) + (r.durationMinutes ?? 30),
                minutes(end)
              )
            return (
              <div key={r.id} className="grid gap-1 text-sm">
                <span>
                  {r.title} · {clock(start)}~{clock(stop)} 겹침
                </span>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-destructive"
                    style={{
                      marginLeft:
                        ((start - minutes(time)) / duration) * 100 + "%",
                      width: ((stop - start) / duration) * 100 + "%",
                    }}
                  />
                </div>
              </div>
            )
          })}
      {error && (
        <div className="grid justify-items-start gap-2">
          <p
            id={id + "-error"}
            role="alert"
            className="text-sm wrap-anywhere break-keep text-(--ui-error-text,var(--destructive))"
          >
            {error}
          </p>
          {available && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                setTime(available)
                setEnd(clock(minutes(available) + duration))
                timeField.current?.focus()
                setError("")
                setAvailable("")
              }}
            >
              빈 시간 · {available} 선택
            </Button>
          )}
        </div>
      )}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          disabled={busy}
          onClick={() => {
            setOpen(false)
            setInline(undefined)
            requestAnimationFrame(() => returnFocus.current?.focus())
          }}
        >
          취소
        </Button>

        <Button type="submit" loading={busy}>
          일정 저장
        </Button>
      </div>
    </form>
  )
  return (
    <section
      className="mx-auto grid w-full max-w-[36rem] min-w-0 gap-4 py-4 text-sm [&_button]:min-h-11 [&_input]:min-h-11"
      aria-labelledby={id}
      data-block-preview={entry ?? "schedule"}
    >
      <header className="flex flex-wrap items-center gap-2.5">
        <span className="studio-block-icon grid">
          <CalendarDays aria-hidden size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs/4 text-muted-foreground">Studio · 일정</p>
          <h3
            id={id}
            className="text-xl/7 font-semibold tracking-tight break-keep"
          >
            하루 일정
          </h3>
        </div>
        <Dialog
          open={open}
          onOpenChange={(value) => {
            if (busy) return
            if (value) {
              setInline(undefined)
              begin()
            } else setOpen(false)
          }}
        >
          {(!onUpdate || onAdd) && (
            <DialogTrigger asChild>
              <Button
                size="sm"
                type="button"
                variant="secondary"
                aria-label="일정 추가"
                className="@max-[17rem]:size-9 @max-[17rem]:px-0"
              >
                <Plus aria-hidden />
                <span className="@max-[17rem]:hidden">일정 추가</span>
              </Button>
            </DialogTrigger>
          )}
          <DialogContent
            showCloseButton={!busy}
            onCloseAutoFocus={(event) => {
              const button = returnFocus.current
              if (!button?.isConnected) return
              event.preventDefault()
              button.focus()
              returnFocus.current = null
            }}
            onEscapeKeyDown={(e) => {
              if (busy) e.preventDefault()
            }}
          >
            <DialogTitle>{editing ? "일정 수정" : "일정 추가"}</DialogTitle>
            <DialogDescription>
              {day.replaceAll("-", ".")} ·{" "}
              {duration > 0 ? duration + "분 일정" : "시간 확인"}
            </DialogDescription>
            {editor}
          </DialogContent>
        </Dialog>
      </header>
      <div className="min-w-0 @max-[17rem]:[&_nav_input]:text-[13px]! @max-[17rem]:[&_nav>div:first-child]:gap-0 @max-[17rem]:[&_nav>div:first-child]:px-2 @max-[17rem]:[&_nav>div:first-child>div]:gap-0">
        <nav aria-label="날짜 탐색" className="grid gap-3">
          <div className="flex items-center justify-between gap-1">
            <DatePicker
              label=""
              aria-label="일정 날짜"
              value={day}
              timeZone="Asia/Seoul"
              onValueChange={(date) => {
                if (date) {
                  setDay(date)
                  setInline(undefined)
                }
              }}
            />
            <Button
              variant="ghost"
              aria-label="이전 날짜"
              onClick={() => moveDay(-1)}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              variant="ghost"
              aria-label="다음 날짜"
              onClick={() => moveDay(1)}
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((date) => (
              <button
                key={date}
                className="grid justify-items-center rounded-xl px-1 py-2 text-sm ring-ring focus-visible:ring-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                aria-pressed={day === date}
                onClick={() => {
                  setDay(date)
                  setInline(undefined)
                }}
              >
                <span className="text-xs">
                  {week[new Date(date + "T12:00:00Z").getUTCDay()]}
                </span>
                <span className="text-[15px] font-semibold">
                  {Number(date.slice(-2))}
                </span>
              </button>
            ))}
          </div>
        </nav>
        <ol aria-label="일정" className="mt-4 grid gap-1">
          {today.map((item) => (
            <li key={item.id}>
              <div className="flex items-center gap-3 py-3">
                <span className="shrink-0 font-semibold tabular-nums">
                  {item.time}
                </span>
                <div className="grid min-w-0 flex-1 gap-1">
                  <strong className="text-[15px] wrap-anywhere">
                    {item.title}
                  </strong>
                  <span className="text-sm text-muted-foreground">
                    {clock(minutes(item.time) + (item.durationMinutes ?? 30))}
                    까지 · {item.detail}
                  </span>
                </div>
                {(!onAdd || onUpdate) && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={item.title + " 수정"}
                    onClick={(event) => {
                      returnFocus.current = event.currentTarget
                      setInline(undefined)
                      begin(item.id)
                    }}
                  >
                    <Pencil aria-hidden />
                  </Button>
                )}
              </div>{" "}
              {gaps
                .filter(
                  (gap) =>
                    gap.start ===
                    minutes(item.time) + (item.durationMinutes ?? 30)
                )
                .map(({ start, end }) => (
                  <div
                    key={start}
                    className="grid gap-3 border-y border-border/70 py-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-muted-foreground tabular-nums">
                        {clock(start)}–{clock(end)}
                      </span>
                      {(!onUpdate || onAdd) && (
                        <Button
                          variant="ghost"
                          className="text-primary"
                          aria-expanded={inline === start}
                          onClick={(event) => {
                            returnFocus.current = event.currentTarget
                            if (inline === start) {
                              setInline(undefined)
                              return
                            }
                            begin(undefined, clock(start))
                            setInline(start)
                            setOpen(false)
                            requestAnimationFrame(() =>
                              nameField.current?.focus()
                            )
                          }}
                        >
                          빈 시간에 일정 추가
                        </Button>
                      )}
                    </div>
                    {inline === start && editor}
                  </div>
                ))}
            </li>
          ))}
        </ol>
        {!today.length && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            일정이 없어요
          </p>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        작업실 서울 시간 기준이에요.
      </p>
    </section>
  )
}
