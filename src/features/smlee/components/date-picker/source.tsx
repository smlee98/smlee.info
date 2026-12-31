// Adapted from src/components/ui/date-picker.tsx
"use client"

import { useId, useRef, useState } from "react"
import { parseISO } from "date-fns"
import { CalendarDays } from "lucide-react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"
import { Calendar } from "@/features/smlee/components/calendar"
import { temporalError } from "@/features/smlee/primitives/temporal"

import { Input } from "./input"
import { Label } from "./label"
import type { DatePickerProps } from "./props"

import "./style.css"

export function parse(parts: string[]) {
  const [year, month, day] = parts
  if (year.length !== 4 || !month || !day) return undefined
  const value = [year, month.padStart(2, "0"), day.padStart(2, "0")].join("-")
  return value && !temporalError("date", value) ? parseISO(value) : undefined
}

function parts(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(String)
}

export function DatePicker({
  start,
  end,
  onChange,
  range,
  min,
  max,
  label,
}: DatePickerProps) {
  const [open, setOpen] = useState(false),
    [month, setMonth] = useState(start),
    [values, setValues] = useState([
      parts(start),
      end ? parts(end) : ["", "", ""],
    ])
  const [first, last] = values.map(parse),
    trigger = useRef<HTMLButtonElement>(null),
    id = useId()
  const blocked = (date: Date) => !!((min && date < min) || (max && date > max))
  const invalid =
    !first ||
    blocked(first) ||
    !!(range && (!last || blocked(last) || last < first))
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  function reset() {
    setValues([parts(start), end ? parts(end) : ["", "", ""]])
    close()
  }
  return (
    <div
      className="smlee-date-picker"
      onKeyDown={(e) => {
        if (e.key === "Escape") reset()
      }}
    >
      <strong>{label}</strong>
      <div className="smlee-date-picker-fields">
        {values.slice(0, range ? 2 : 1).map((row, n) => (
          <div key={n} role="group" aria-label={n ? "종료일" : "시작일"}>
            {row.map((value, i) => (
              <Label key={i}>
                <Input
                  aria-label={
                    (n ? "종료일 " : "시작일 ") + ["연도", "월", "일"][i]
                  }
                  inputMode="numeric"
                  value={value}
                  maxLength={i ? 2 : 4}
                  onChange={(e) => {
                    const next = e.target.value.replace(/\D/g, "")
                    setValues(
                      values.map((v, k) =>
                        k === n ? v.map((p, j) => (j === i ? next : p)) : v
                      )
                    )
                  }}
                  onKeyDown={(e) => {
                    if (!["ArrowUp", "ArrowDown"].includes(e.key)) return
                    e.preventDefault()
                    const next = String(
                      Math.max(
                        1,
                        Number(value) + (e.key === "ArrowUp" ? 1 : -1)
                      )
                    )
                    setValues(
                      values.map((v, k) =>
                        k === n ? v.map((p, j) => (j === i ? next : p)) : v
                      )
                    )
                  }}
                />
                {["년", "월", "일"][i]}
              </Label>
            ))}
          </div>
        ))}
        <ControlButton
          variant="plain"
          type="button"
          ref={trigger}
          aria-label="달력 열기"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => {
            setMonth(first ?? start)
            setOpen(!open)
          }}
        >
          <CalendarDays size={21} />
        </ControlButton>
      </div>
      {open && (
        <div id={id}>
          <Calendar
            label={label}
            month={month}
            onMonthChange={setMonth}
            start={first}
            end={range ? last : undefined}
            range={range}
            disabled={blocked}
            onSelect={(a, b) =>
              setValues([parts(a), b ? parts(b) : ["", "", ""]])
            }
          />
        </div>
      )}
      {invalid ? (
        <p role="alert">
          {range
            ? "시작일과 종료일의 순서와 날짜를 확인해 주세요."
            : "연도와 월에 맞는 날짜를 입력해 주세요."}
        </p>
      ) : range && last && first ? (
        <output>
          {Math.round((last.getTime() - first.getTime()) / 86400000) + 1}일
        </output>
      ) : null}
      <div className="smlee-date-picker-actions">
        <ControlButton variant="plain" type="button" onClick={reset}>
          취소
        </ControlButton>
        <ControlButton
          variant="plain"
          type="button"
          disabled={invalid}
          onClick={() => {
            if (first) {
              onChange(first, range ? last : undefined)
              close()
            }
          }}
        >
          적용
        </ControlButton>
      </div>
    </div>
  )
}
