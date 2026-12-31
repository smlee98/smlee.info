"use client"

import { useEffect, useRef, useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Calendar } from "@/features/smlee/components/calendar"
import { RadioGroup } from "@/features/smlee/components/radio-group"

import type { BookingFlowProps } from "./props"

import "./style.css"

type Slot = Awaited<ReturnType<BookingFlowProps["loadSlots"]>>[number]
export function BookingFlow({
  loadSlots,
  timeZone,
  onBook,
  closedWeekdays = [],
}: BookingFlowProps) {
  const [today] = useState(() => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(new Date())
    const read = (type: string) =>
      Number(parts.find((part) => part.type === type)?.value)
    return new Date(read("year"), read("month") - 1, read("day"))
  })
  const [day, setDay] = useState(() => {
    for (let offset = 1; offset <= 7; offset++) {
      const candidate = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + offset
      )
      if (!closedWeekdays.includes(candidate.getDay())) return candidate
    }
    return today
  })
  const [month, setMonth] = useState(day)
  const [slots, setSlots] = useState<Slot[]>([])
  const [selected, setSelected] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [loading, setLoading] = useState(true)
  const [confirmed, setConfirmed] = useState("")
  const [revision, setRevision] = useState(0)
  const closed = closedWeekdays.includes(day.getDay())
  const load = useRef(loadSlots)
  useEffect(() => {
    load.current = loadSlots
  }, [loadSlots])
  function reset() {
    setLoading(true)
    setSlots([])
    setError("")
    setSelected("")
    setConfirmed("")
  }
  useEffect(() => {
    if (closed) return
    const controller = new AbortController()
    load
      .current(day, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setSlots(items)
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("가능한 시간을 불러오지 못했어요.")
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [day, revision, closed])
  const time = new Intl.DateTimeFormat("ko-KR", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
  const slot = slots.find((s) => s.id === selected)
  async function book() {
    if (!slot?.available || pending) return
    setPending(true)
    setError("")
    try {
      if (await onBook(slot.id)) setConfirmed(time.format(slot.start))
      else {
        setSlots((prev) =>
          prev.map((s) =>
            s.id === slot.id
              ? { ...s, available: false, reason: "다른 예약으로 마감" }
              : s
          )
        )
        setSelected("")
        setError("방금 마감됐어요. 다른 시간을 골라 주세요.")
      }
    } catch {
      setError("예약을 확인하지 못했어요. 다시 시도해 주세요.")
    } finally {
      setPending(false)
    }
  }
  return (
    <section className="smlee-block-booking">
      <h2>예약 가능한 시간</h2>
      <div className="smlee-block-booking-layout">
        <Calendar
          label="예약 날짜"
          month={month}
          start={day}
          onMonthChange={setMonth}
          onSelect={(v) => {
            if (!pending) {
              reset()
              setDay(new Date(v))
              setMonth(v)
            }
          }}
          disabled={(date) =>
            pending || date < today || closedWeekdays.includes(date.getDay())
          }
          disabledReason={(date) =>
            date < today
              ? "지난 날짜"
              : closedWeekdays.includes(date.getDay())
                ? "휴무일"
                : "예약 확인 중"
          }
        />
        <div className="smlee-stack">
          <h3>
            {day.toLocaleDateString("ko-KR", {
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
          </h3>
          {closed ? (
            <p role="status">휴무일이에요. 다른 날짜를 골라 주세요.</p>
          ) : loading ? (
            <p role="status">빈 시간을 찾고 있어요.</p>
          ) : confirmed ? (
            <p role="status">{confirmed}에 예약했어요.</p>
          ) : (
            <>
              {slots.length > 0 && (
                <RadioGroup
                  label="예약 시간"
                  hideLabel
                  layout="trailing"
                  value={selected}
                  options={slots.map((s) => ({
                    id: s.id,
                    label: time.format(s.start),
                    note: s.available ? undefined : s.reason || "마감",
                    disabled: pending || !s.available,
                  }))}
                  onChange={(id) => {
                    setSelected(id)
                    setError("")
                  }}
                />
              )}
              {!slots.length && !error && (
                <p>이날은 예약할 수 없어요. 다른 날짜를 골라 주세요.</p>
              )}
              {error && (
                <p role="alert" className="smlee-error">
                  {error}
                </p>
              )}
              {!slots.length && error && (
                <ActionButton
                  variant="secondary"
                  onClick={() => {
                    reset()
                    setRevision((v) => v + 1)
                  }}
                >
                  다시 불러오기
                </ActionButton>
              )}
              {slots.length > 0 && (
                <Button
                  label={
                    slot
                      ? time.format(slot.start) + " 예약하기"
                      : "시간을 골라 주세요"
                  }
                  onPress={book}
                  disabled={pending || !slot}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
