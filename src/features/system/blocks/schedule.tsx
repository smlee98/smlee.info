"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { CalendarDays, Pencil, Plus } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Button } from "@/components/ui/button"
import { TimeField } from "@/components/ui/date-picker"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Agenda, type AgendaEntry } from "@/components/ui/display"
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
}: {
  initialEntries?: AgendaEntry[]
  onAdd?: (entry: AgendaEntry) => void | Promise<void>
  onUpdate?: (entry: AgendaEntry) => void | Promise<void>
} = {}) {
  const id = useId()
  const [day, setDay] = useState(initial)
  const [rows, setRows] = useState(initialEntries)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [time, setTime] = useState("10:00")
  const [editing, setEditing] = useState<AgendaEntry>()
  const returnFocus = useRef<HTMLButtonElement>(null)
  const duration = editing?.durationMinutes ?? 30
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
  function begin(entryId?: string) {
    // The agenda decorates detail with the end time. Edit only the source row.
    const row =
      entryId === undefined
        ? undefined
        : rows.find((item) => item.id === entryId)
    if (entryId !== undefined && !row) return
    setEditing(row)
    setTitle(row?.title ?? "")
    setTime(row?.time ?? "10:00")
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
    toast.success(editing ? "일정을 수정했어요." : "일정을 추가했어요.")
  }
  return (
    <section
      className="studio-block studio-block-padded grid max-w-[26rem] gap-5 text-sm"
      aria-labelledby={id}
      data-block-preview="schedule"
    >
      <header className="flex flex-wrap items-center gap-2.5">
        <span className="studio-block-icon grid">
          <CalendarDays aria-hidden size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs/4 text-muted-foreground">Studio · 일정</p>
          <h3
            id={id}
            className="text-base/5 font-semibold tracking-tight break-keep"
          >
            팀 캘린더
          </h3>
        </div>
        <Dialog
          open={open}
          onOpenChange={(value) => {
            if (busy) return
            if (value) begin()
            else setOpen(false)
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
              {day.replaceAll("-", ".")} · {duration}분 일정이에요.
            </DialogDescription>
            <form className="grid gap-4" noValidate onSubmit={save}>
              <label className="grid gap-1.5 font-medium">
                일정 이름
                <Input
                  ref={nameField}
                  aria-describedby={
                    error && !title.trim() ? id + "-error" : undefined
                  }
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
                aria-describedby={
                  error && title.trim() ? id + "-error" : undefined
                }
                value={time}
                onChange={(event) => {
                  setTime(event.currentTarget.value)
                  setAvailable("")
                  setError("")
                }}
                readOnly={busy}
              />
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
                <DialogClose asChild>
                  <Button type="button" variant="ghost" disabled={busy}>
                    취소
                  </Button>
                </DialogClose>
                <Button type="submit" loading={busy}>
                  일정 저장
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </header>
      <div className="min-w-0 @max-[17rem]:[&_nav_input]:text-[13px]! @max-[17rem]:[&_nav>div:first-child]:gap-0 @max-[17rem]:[&_nav>div:first-child]:px-2 @max-[17rem]:[&_nav>div:first-child>div]:gap-0">
        <Agenda
          rows={rows.map((entry) => ({
            ...entry,
            detail: [
              clock(minutes(entry.time) + (entry.durationMinutes ?? 30)) +
                "까지",
              entry.detail,
            ]
              .filter(Boolean)
              .join(" · "),
          }))}
          day={day}
          onDayChange={setDay}
          timeZone="Asia/Seoul"
          renderEntryAction={
            onAdd && !onUpdate
              ? undefined
              : (entry) => (
                  <Button
                    type="button"
                    aria-label={entry.title + " 수정"}
                    variant="ghost"
                    size="icon-sm"
                    className="-my-1 -me-1 self-center text-muted-foreground"
                    onClick={(e) => {
                      returnFocus.current = e.currentTarget
                      begin(entry.id)
                    }}
                  >
                    <Pencil aria-hidden />
                  </Button>
                )
          }
        />
      </div>
      <p className="text-xs text-muted-foreground">
        작업실 서울 시간 기준이에요.
      </p>
    </section>
  )
}
