"use client"

import * as React from "react"
import { ChevronsUpDown, Clock } from "lucide-react"

import styles from "./time-field.module.css"

type TimeFieldProps = {
  label: string
  value: string
  onChange: (time: string) => void
  hourCycle?: 12 | 24
  min?: string
  max?: string
  minuteStep?: number
}

type Part = "hour" | "minute"
type ClockParts = { hour: string; minute: string; afternoon: boolean }

const pad = (value: number) => String(value).padStart(2, "0")

function minutesOf(time: string) {
  const [hour, minute] = time.split(":").map(Number)
  return hour * 60 + minute
}

function formatTime(total: number) {
  return pad(Math.floor(total / 60)) + ":" + pad(total % 60)
}

function minuteSlot(total: number, step: number, round: "up" | "down") {
  const minute = total % 60
  const hour = total - minute
  const index =
    round === "up" ? Math.ceil(minute / step) : Math.floor(minute / step)
  return hour + Math.min(60, index * step)
}

function splitTime(value: string, hourCycle: 12 | 24): ClockParts {
  const [hour, minute] = value.split(":")
  return {
    hour: hourCycle === 12 ? pad(Number(hour) % 12 || 12) : hour,
    minute,
    afternoon: Number(hour) >= 12,
  }
}

function combineTime(parts: ClockParts, hourCycle: 12 | 24) {
  const hour = Number(parts.hour)
  const minute = Number(parts.minute)
  if (!parts.hour || (hourCycle === 12 ? hour < 1 || hour > 12 : hour > 23))
    return
  if (!parts.minute || minute >= 60) return
  const hour24 =
    hourCycle === 12 ? (hour % 12) + (parts.afternoon ? 12 : 0) : hour
  return hour24 * 60 + minute
}

function TimeField({
  label,
  value,
  onChange,
  hourCycle = 24,
  min = "00:00",
  max = "23:59",
  minuteStep = 1,
}: TimeFieldProps) {
  const id = React.useId()
  const hourRef = React.useRef<HTMLInputElement>(null)
  const minuteRef = React.useRef<HTMLInputElement>(null)
  const periodRef = React.useRef<HTMLButtonElement>(null)
  const [draft, setDraft] = React.useState<ClockParts>()
  const [error, setError] = React.useState("")
  const parts = draft ?? splitTime(value, hourCycle)
  const first = minutesOf(min)
  const last = minutesOf(max)
  const current = combineTime(parts, hourCycle)
  const period = parts.afternoon ? "오후" : "오전"

  function clearDraft() {
    setDraft(undefined)
    setError("")
  }

  function commit(next: ClockParts) {
    const total = combineTime(next, hourCycle)
    let message = ""
    if (total === undefined) {
      message =
        hourCycle === 12
          ? "시는 1부터 12까지, 분은 0부터 59까지 입력해 주세요."
          : "시는 0부터 23까지, 분은 0부터 59까지 입력해 주세요."
    } else if (total < first || total > last) {
      message = min + "부터 " + max + "까지 입력해 주세요."
    } else if ((total % 60) % minuteStep !== 0) {
      message = minuteStep + "분 단위로 입력해 주세요."
    }
    if (message || total === undefined) {
      setDraft(next)
      setError(message)
      return
    }
    clearDraft()
    const time = formatTime(total)
    if (time !== value) onChange(time)
  }

  function changePeriod() {
    commit({ ...parts, afternoon: !parts.afternoon })
  }

  function adjust(part: Part, direction: number) {
    const start = current ?? minutesOf(value)
    const offset = part === "hour" ? 60 : 1
    const bounded = first !== 0 || last !== 1439
    const target = start + direction * offset
    const position = bounded ? Math.max(0, target) : (target + 1440) % 1440
    const next = minuteSlot(position, minuteStep, direction > 0 ? "up" : "down")
    const earliest = minuteSlot(first, minuteStep, "up")
    const latest = minuteSlot(last, minuteStep, "down")
    const result = bounded
      ? Math.min(latest, Math.max(earliest, next))
      : next % 1440
    commit(splitTime(formatTime(result), hourCycle))
  }

  function segment(part: Part) {
    const hour = part === "hour"
    const minValue = hour && hourCycle === 12 ? 1 : 0
    const maxValue = hour ? (hourCycle === 12 ? 12 : 23) : 59
    const number = Number(parts[part])
    return (
      <input
        ref={hour ? hourRef : minuteRef}
        data-slot="input"
        role="spinbutton"
        inputMode="numeric"
        autoComplete="off"
        aria-label={hour ? "시" : "분"}
        aria-valuemin={minValue}
        aria-valuemax={maxValue}
        aria-valuenow={
          parts[part] && number >= minValue && number <= maxValue
            ? number
            : undefined
        }
        aria-valuetext={
          parts[part]
            ? (hour && hourCycle === 12 ? period + " " : "") +
              number +
              (hour ? "시" : "분")
            : undefined
        }
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id : undefined}
        value={parts[part]}
        onFocus={(event) => event.currentTarget.select()}
        onMouseDown={(event) => {
          if (event.button !== 0) return
          event.preventDefault()
          event.currentTarget.focus()
          event.currentTarget.select()
        }}
        onClick={(event) => {
          const input = event.currentTarget
          const value = input.value
          input.select()
          requestAnimationFrame(() => {
            if (document.activeElement === input && input.value === value)
              input.select()
          })
        }}
        onChange={(event) => {
          const digits = event.currentTarget.value
          if (!/^\d{0,2}$/.test(digits)) {
            setError("숫자 두 자리까지 입력해 주세요.")
            return
          }
          setDraft({ ...parts, [part]: digits })
          setError("")
        }}
        onBlur={() => {
          if (draft) commit(draft)
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          const key = event.key
          if (key === "Enter") commit(parts)
          else if (key === "Escape") clearDraft()
          else if (key === "ArrowUp" || key === "ArrowDown") {
            adjust(part, key === "ArrowUp" ? 1 : -1)
          } else if (key === "ArrowLeft" && !hour) hourRef.current?.focus()
          else if (key === "ArrowLeft" && hour && hourCycle === 12)
            periodRef.current?.focus()
          else if ((key === "ArrowRight" || key === ":") && hour)
            minuteRef.current?.focus()
          else return
          event.preventDefault()
          if (
            key === "Enter" ||
            key === "Escape" ||
            key === "ArrowUp" ||
            key === "ArrowDown"
          ) {
            event.currentTarget.select()
          }
        }}
      />
    )
  }

  return (
    <div
      className={styles.field}
      data-slot="time-field"
      role="group"
      aria-label={label}
    >
      <div className={styles.clock} data-invalid={Boolean(error)}>
        {hourCycle === 12 ? (
          <button
            ref={periodRef}
            type="button"
            aria-label={"현재 " + period + ", 오전·오후 바꾸기"}
            onClick={changePeriod}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") hourRef.current?.focus()
              else if (event.key === "ArrowUp" || event.key === "ArrowDown")
                changePeriod()
              else if (event.key === "Escape") clearDraft()
              else return
              event.preventDefault()
            }}
          >
            {period}
            <ChevronsUpDown size={15} aria-hidden />
          </button>
        ) : (
          <Clock className={styles.icon} size={19} aria-hidden />
        )}
        {segment("hour")}
        <span aria-hidden>:</span>
        {segment("minute")}
      </div>
      {error && (
        <p id={id} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export { TimeField }
