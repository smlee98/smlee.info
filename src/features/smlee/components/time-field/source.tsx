// Adapted from src/components/ui/date-picker.tsx
"use client"

import { useId, useMemo, useState } from "react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"
import { temporalError } from "@/features/smlee/primitives/temporal"

import { Input } from "./input"
import { Label } from "./label"
import type { TimeFieldProps } from "./props"

import "./style.css"

const clockParts = (length: number) =>
  Array.from({ length }, (_, i) => String(i).padStart(2, "0"))

const clockMinutes = clockParts(60)
function allowedMinutes(
  hour: number,
  bounds: Parameters<typeof temporalError>[2]
) {
  const value = String(hour).padStart(2, "0")
  return clockMinutes.filter(
    (minute) => !temporalError("time", value + ":" + minute, bounds)
  )
}

export function TimeField({
  value,
  onChange,
  min,
  max,
  minuteStep = 1,
  onReset,
  label,
  hourCycle = 24,
}: TimeFieldProps) {
  const [hour, minute] = value.split(":")
  const [h, setH] = useState(
      hourCycle === 12 ? String(Number(hour) % 12 || 12) : hour
    ),
    [m, setM] = useState(minute),
    [pm, setPm] = useState(Number(hour) >= 12)
  const id = useId(),
    hours = hourCycle === 12 ? (Number(h) % 12) + (pm ? 12 : 0) : Number(h)
  const next = String(hours).padStart(2, "0") + ":" + m.padStart(2, "0")
  const options = useMemo(
    () => allowedMinutes(hours, { min, max, step: minuteStep * 60 }),
    [hours, min, max, minuteStep]
  )
  const invalid =
    !h ||
    !m ||
    Number(h) < (hourCycle === 12 ? 1 : 0) ||
    Number(h) > (hourCycle === 12 ? 12 : 23) ||
    Number(m) > 59 ||
    !options.includes(m.padStart(2, "0"))
  const fields = [
    { title: "시", value: h, set: setH, step: 1 },
    { title: "분", value: m, set: setM, step: minuteStep },
  ]
  return (
    <div className="smlee-time-field">
      <strong>{label}</strong>
      <div className="smlee-time-field-entry">
        {hourCycle === 12 && (
          <NativeSelect
            plain
            aria-label="오전 또는 오후"
            value={pm ? "오후" : "오전"}
            onChange={(e) => setPm(e.target.value === "오후")}
          >
            <NativeSelectOption>오전</NativeSelectOption>
            <NativeSelectOption>오후</NativeSelectOption>
          </NativeSelect>
        )}
        {fields.map((field, i) => (
          <Label key={i}>
            <Input
              aria-label={field.title}
              aria-invalid={invalid}
              aria-describedby={id}
              inputMode="numeric"
              value={field.value}
              maxLength={2}
              onChange={(e) => field.set(e.target.value.replace(/\D/g, ""))}
              onBlur={() => {
                if (field.value) field.set(field.value.padStart(2, "0"))
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault()
                  const n =
                    Number(field.value) +
                    (e.key === "ArrowUp" ? 1 : -1) * field.step
                  field.set(
                    String(
                      Math.max(
                        !i && hourCycle === 12 ? 1 : 0,
                        Math.min(i ? 59 : hourCycle === 12 ? 12 : 23, n)
                      )
                    ).padStart(2, "0")
                  )
                }
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  const inputs = e.currentTarget
                    .closest("div")
                    ?.querySelectorAll("input")
                  inputs?.[i + (e.key === "ArrowLeft" ? -1 : 1)]?.focus()
                }
              }}
            />
            {field.title}
          </Label>
        ))}
      </div>
      <p id={id} role={invalid ? "alert" : undefined}>
        {min}부터 {max}까지 {minuteStep}분 단위로 입력해 주세요.
      </p>
      <div className="smlee-time-field-actions">
        <ControlButton
          variant="plain"
          type="button"
          onClick={() => {
            setH(hourCycle === 12 ? String(Number(hour) % 12 || 12) : hour)
            setM(minute)
            setPm(Number(hour) >= 12)
            onReset?.()
          }}
        >
          초기화
        </ControlButton>
        <ControlButton
          variant="plain"
          type="button"
          disabled={invalid || next === value}
          onClick={() => onChange(next)}
        >
          적용
        </ControlButton>
      </div>
    </div>
  )
}
