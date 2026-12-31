// Adapted from src/components/ui/number-field.tsx
"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { Minus, Plus } from "lucide-react"

import { ActionButton as Button } from "@/features/smlee/components/button"

import { Input } from "./input"
import { Label } from "./label"
import type { NumberFieldProps } from "./props"

import "./style.css"

export function Stepper({
  direction,
  disabled,
  onStep,
}: {
  direction: "up" | "down"
  disabled: boolean
  onStep: (direction: "up" | "down") => void
}) {
  const adjust = useRef(onStep)

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const repeated = useRef(false)
  function cancel() {
    clearTimeout(timer.current)
    timer.current = undefined
  }
  useLayoutEffect(() => {
    adjust.current = onStep
    if (disabled) cancel()
  }, [onStep, disabled])
  useEffect(() => {
    const stop = () => clearTimeout(timer.current)
    window.addEventListener("blur", stop)
    return () => {
      stop()
      window.removeEventListener("blur", stop)
    }
  }, [])

  const interactions = {
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
      const direction =
        event.currentTarget.dataset.direction === "up" ? "up" : "down"
      repeated.current = false
      if (event.button !== 0 || !event.isPrimary) return
      cancel()
      const hold = () => {
        repeated.current = true
        adjust.current(direction)
        timer.current = setTimeout(hold, 85)
      }
      timer.current = setTimeout(hold, 360)
    },
    onPointerLeave: cancel,
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (event.detail === 0 || !repeated.current)
        adjust.current(
          event.currentTarget.dataset.direction === "up" ? "up" : "down"
        )
      repeated.current = false
    },
  }

  const increase = direction === "up"
  return (
    <Button
      variant="plain"
      type="button"
      data-direction={direction}
      aria-label={increase ? "늘리기" : "줄이기"}
      disabled={disabled}
      {...interactions}
    >
      {increase ? <Plus size={19} /> : <Minus size={19} />}
    </Button>
  )
}

export function NumberField({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  unit,
  label,
  showStepper,
}: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null),
    id = useId()
  const focusTarget = useRef<HTMLInputElement | null>(null)
  useLayoutEffect(() => {
    const element = focusTarget.current
    if (element === document.activeElement) element?.select()
    focusTarget.current = null
  }, [draft])
  const invalid =
    draft !== null &&
    (!draft.trim() ||
      !Number.isFinite(Number(draft)) ||
      Number(draft) < min ||
      Number(draft) > max)
  function adjust(direction: number) {
    const next = Math.min(
      max,
      Math.max(min, Number((value + step * direction).toFixed(10)))
    )
    setDraft(null)
    if (next !== value) onChange(next)
  }
  function accept() {
    if (draft === null || invalid) return
    onChange(Number(draft))
    setDraft(null)
  }
  return (
    <div className="smlee-number-field">
      <Label htmlFor={id}>{label}</Label>
      <div>
        {showStepper && (
          <Stepper
            direction="down"
            disabled={value <= min}
            onStep={() => adjust(-1)}
          />
        )}
        <Input
          id={id}
          inputMode="decimal"
          role="spinbutton"
          aria-valuenow={value}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          aria-valuetext={value + (unit || "")}
          aria-invalid={invalid}
          aria-describedby={invalid ? id + "-error" : undefined}
          value={
            draft ??
            value.toLocaleString("ko-KR", { maximumFractionDigits: 10 })
          }
          onFocus={(event) => {
            if (draft !== null) return
            focusTarget.current = event.currentTarget
            setDraft(String(value))
          }}
          onBlur={accept}
          onChange={(e) => setDraft(e.target.value.replaceAll(",", ""))}
          onKeyDown={(e) => {
            if (e.key === "Escape") setDraft(null)
            if (e.key === "Enter") {
              e.preventDefault()
              accept()
            }
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault()
              adjust(e.key === "ArrowUp" ? 1 : -1)
            }
          }}
        />
        {unit && <span>{unit}</span>}
        {showStepper && (
          <Stepper
            direction="up"
            disabled={value >= max}
            onStep={() => adjust(1)}
          />
        )}
      </div>
      {invalid && (
        <p id={id + "-error"} role="alert">
          {Number.isFinite(min) && Number.isFinite(max)
            ? min + "부터 " + max + "까지 입력해 주세요."
            : "허용 범위의 숫자를 입력해 주세요."}
        </p>
      )}
    </div>
  )
}
