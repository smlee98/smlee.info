"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { ActionButton } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { Input } from "@/features/smlee/components/input"
import { TimeField } from "@/features/smlee/components/time-field"

import type { ScheduleFlowProps } from "./props"

import "./style.css"

function dayKey(day: Date) {
  return day.toDateString()
}
function move(day: Date, days: number) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + days)
}
function clock(day: Date) {
  return day.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
}
function at(day: Date, time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    hours,
    minutes
  )
}
export function ScheduleFlow({
  events,
  date,
  onDate,
  onAdd,
  onDone,
}: ScheduleFlowProps) {
  const [title, setTitle] = useState("")
  const [start, setStart] = useState("10:00")
  const [end, setEnd] = useState("11:00")
  const [hide, setHide] = useState(false)
  const [edit, setEdit] = useState(false)
  const [weekly, setWeekly] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const current = events
    .filter((e) => dayKey(e.start) === dayKey(date))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
  const visible = current.filter((e) => !hide || !e.done)
  const days = Array.from({ length: 7 }, (_, i) =>
    move(date, i - ((date.getDay() + 6) % 7))
  )
  const begin = at(date, start),
    finish = at(date, end)
  const overlap = current.find((e) => e.start < finish && begin < e.end)
  const warning =
    begin >= finish
      ? "종료 시각을 시작보다 늦게 정해 주세요."
      : overlap
        ? overlap.title + " 일정과 시간이 겹쳐요."
        : ""
  async function add() {
    if (pending || warning || !title.trim()) return
    setPending(true)
    setError("")
    try {
      await onAdd(title.trim(), begin, finish)
      setTitle("")
      setEdit(false)
    } catch {
      setError("일정을 추가하지 못했어요. 다시 시도해 주세요.")
    } finally {
      setPending(false)
    }
  }
  return (
    <section className="smlee-block-schedule">
      <div className="smlee-block-schedule-heading">
        <ActionButton
          variant="icon"
          aria-label="전날"
          disabled={pending}
          onClick={() => onDate(move(date, -1))}
        >
          <ChevronLeft aria-hidden />
        </ActionButton>
        <h2>
          {date.toLocaleDateString("ko-KR", {
            month: "long",
            day: "numeric",
            weekday: "long",
          })}
        </h2>
        <ActionButton
          variant="icon"
          aria-label="다음 날"
          disabled={pending}
          onClick={() => onDate(move(date, 1))}
        >
          <ChevronRight aria-hidden />
        </ActionButton>
      </div>
      <div className="smlee-row">
        <ActionButton variant="secondary" onClick={() => setWeekly((v) => !v)}>
          {weekly ? "하루 보기" : "주간 보기"}
        </ActionButton>
        <Checkbox label="완료 숨기기" checked={hide} onChange={setHide} />
      </div>
      {weekly && (
        <div className="smlee-block-schedule-week">
          {days.map((day) => (
            <ActionButton
              variant="plain"
              key={dayKey(day)}
              aria-pressed={dayKey(day) === dayKey(date)}
              disabled={pending}
              onClick={() => onDate(day)}
            >
              <b>
                {day.toLocaleDateString("ko-KR", { weekday: "short" })}{" "}
                {day.getDate()}일
              </b>
              <span>
                {
                  events.filter(
                    (e) => dayKey(e.start) === dayKey(day) && (!hide || !e.done)
                  ).length
                }
                건
              </span>
            </ActionButton>
          ))}
        </div>
      )}
      {visible.map((e) => (
        <div className="smlee-block-schedule-event" key={e.id}>
          <span>
            {clock(e.start)} – {clock(e.end)}
          </span>
          <Checkbox
            label={e.title}
            checked={e.done}
            completed={e.done}
            onChange={(done) => onDone(e.id, done)}
          />
        </div>
      ))}
      {!visible.length && (
        <p className="smlee-muted">
          {current.length
            ? "완료한 일정만 있어요."
            : "이날 등록한 일정이 없어요."}
        </p>
      )}
      <ActionButton
        variant="secondary"
        disabled={pending}
        onClick={() => setEdit((v) => !v)}
      >
        {edit ? "입력 접기" : "일정 추가"}
      </ActionButton>
      {edit && (
        <>
          <Input
            label="일정 이름"
            value={title}
            onChange={setTitle}
            readOnly={pending}
          />
          <div className="smlee-block-schedule-hours">
            <TimeField
              label="시작"
              value={start}
              onChange={setStart}
              min="00:00"
              max="23:59"
            />
            <TimeField
              label="종료"
              value={end}
              onChange={setEnd}
              min="00:00"
              max="23:59"
            />
          </div>
          {(warning || error) && (
            <p role="alert" className="smlee-error">
              {warning || error}
            </p>
          )}
          <ActionButton
            disabled={!title.trim() || !!warning || pending}
            onClick={() => void add()}
          >
            일정 저장
          </ActionButton>
        </>
      )}
    </section>
  )
}
