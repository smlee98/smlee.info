"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { CalendarDays, Plus } from "lucide-react"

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
    detail: "10:00 – 10:30 · 회의실 A",
    durationMinutes: 30,
  },
  {
    id: "review",
    day: initial,
    title: "디자인 리뷰",
    time: "14:00",
    detail: "14:00 – 15:00 · 작업실",
    durationMinutes: 60,
    tone: "slate",
  },
  {
    id: "plan",
    day: "2026-12-25",
    title: "다음 주 계획",
    time: "11:00",
    detail: "11:00 – 11:30 · 작업실",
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
}: {
  initialEntries?: AgendaEntry[]
  onAdd?: (entry: AgendaEntry) => void | Promise<void>
} = {}) {
  const id = useId()
  const [day, setDay] = useState(initial)
  const [rows, setRows] = useState(initialEntries)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [time, setTime] = useState("10:00")
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const seq = useRef(0)
  const lock = useRef(false)
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (lock.current) return
    const start = minutes(time)
    if (!title.trim()) {
      setError("일정 이름을 입력해 주세요.")
      return
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || start > 1410) {
      setError("23:30 이전에 시작하는 시간을 입력해 주세요.")
      return
    }
    const conflict = rows.find(
      (r) =>
        r.day === day &&
        start < minutes(r.time) + (r.durationMinutes ?? 30) &&
        start + 30 > minutes(r.time)
    )
    if (conflict) {
      setError("‘" + conflict.title + "’ 일정과 겹쳐요. 시간을 바꿔 주세요.")
      return
    }
    const entry = {
      id: id + "-" + seq.current++,
      day,
      title: title.trim(),
      time,
      detail: time + " – " + clock(start + 30) + " · 작업실",
      durationMinutes: 30,
    }
    lock.current = true
    setBusy(true)
    try {
      await onAdd?.(entry)
      setRows([...rows, entry])
      setOpen(false)
      setNotice(entry.title + " 일정을 추가했어요.")
    } catch {
      setError("저장하지 못했어요. 다시 시도해 주세요.")
    } finally {
      lock.current = false
      setBusy(false)
    }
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
            if (!busy) {
              setOpen(value)
              if (value) {
                setTitle("")
                setTime("10:00")
                setError("")
              }
            }
          }}
        >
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
          <DialogContent
            onEscapeKeyDown={(e) => {
              if (busy) e.preventDefault()
            }}
          >
            <DialogTitle>일정 추가</DialogTitle>
            <DialogDescription>
              {day.replaceAll("-", ".")} · 30분 일정이에요.
            </DialogDescription>
            <form className="grid gap-4" noValidate onSubmit={save}>
              <label className="grid gap-1.5 font-medium">
                일정 이름
                <Input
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
                value={time}
                onChange={(event) => {
                  setTime(event.currentTarget.value)
                  setError("")
                }}
                readOnly={busy}
              />
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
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
          rows={rows}
          day={day}
          onDayChange={(value) => {
            setDay(value)
            setNotice("")
          }}
        />
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-1">
        <p
          role="status"
          className="min-w-0 flex-1 text-xs break-keep text-muted-foreground"
        >
          {notice || "작업실 서울 시간 기준이에요."}
        </p>
      </footer>
    </section>
  )
}
