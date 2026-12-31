"use client"

import * as React from "react"
import { Minus, Plus } from "lucide-react"

import styles from "./number-field.module.css"

type NumberFieldProps = {
  value: number
  onChange: (value: number) => void
  label: string
  unit: string
  min: number
  max: number
  step?: number
  showStepper?: boolean
}

function NumberField({
  value,
  onChange,
  label,
  unit,
  min,
  max,
  step = 1,
  showStepper = true,
}: NumberFieldProps) {
  const id = React.useId()
  const [draft, setDraft] = React.useState<string>()
  const [invalid, setInvalid] = React.useState(false)
  const [roll, setRoll] = React.useState<{
    from: number
    to: number
    id: number
  }>()
  const input = React.useRef<HTMLInputElement>(null)
  const precision =
    step.toFixed(10).replace(/0+$/, "").split(".")[1]?.length ?? 0
  const format = (n: number) =>
    n.toLocaleString("ko-KR", {
      minimumFractionDigits: precision,
      maximumFractionDigits: 10,
    })
  const parsed = Number(draft?.replaceAll(",", ""))
  const steps = (parsed - min) / step
  const valid =
    draft !== undefined &&
    /^-?(?:\d+|\d{1,3}(?:,\d{3})+|\d*\.\d+)$/.test(draft.trim()) &&
    parsed >= min &&
    parsed <= max &&
    Math.abs(steps - Math.round(steps)) < 1e-8
  const current = valid ? parsed : value
  const display = draft ?? format(value)
  function commit() {
    if (draft === undefined) return
    setInvalid(!valid)
    if (valid) {
      onChange(parsed)
      setDraft(undefined)
    }
  }
  function change(direction: number) {
    const next = Number((current + direction * step).toFixed(10))
    setDraft(undefined)
    setInvalid(false)
    const result = Math.max(min, Math.min(max, next))
    if (result !== value) {
      if (showStepper && result !== current) {
        setRoll((previous) => ({
          from: current,
          to: result,
          id: (previous?.id ?? 0) + 1,
        }))
      }
      onChange(result)
    }
    if (result === min || result === max) input.current?.focus()
  }

  return (
    <div className={styles.field} data-slot="number-field">
      <div className={styles.group} data-invalid={invalid}>
        {showStepper && (
          <button
            type="button"
            aria-label={label + " 줄이기"}
            disabled={current <= min}
            onClick={() => change(-1)}
          >
            <Minus size={20} aria-hidden />
          </button>
        )}
        <div className={styles.value}>
          {showStepper && (
            <div aria-hidden className={styles.window}>
              {roll && roll.to === value && draft === undefined ? (
                <div
                  key={roll.id}
                  className={styles.roll}
                  data-up={roll.to > roll.from}
                  onAnimationEnd={() => setRoll(undefined)}
                >
                  <div>{format(roll.from)}</div>
                  <div>{format(roll.to)}</div>
                </div>
              ) : (
                display
              )}
            </div>
          )}
          <input
            ref={input}
            data-slot="input"
            role="spinbutton"
            aria-label={label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={current}
            aria-valuetext={valid ? display + unit : format(current) + unit}
            aria-invalid={invalid}
            aria-describedby={invalid ? id : undefined}
            inputMode="decimal"
            value={display}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => {
              setRoll(undefined)
              setDraft(event.currentTarget.value)
              setInvalid(false)
            }}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return
              if (event.key === "Enter") {
                event.preventDefault()
                commit()
              } else if (event.key === "Escape") {
                event.preventDefault()
                setDraft(undefined)
                setInvalid(false)
              } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                event.preventDefault()
                change(event.key === "ArrowUp" ? 1 : -1)
              }
            }}
          />
        </div>
        <span aria-hidden>{unit}</span>
        {showStepper && (
          <button
            type="button"
            aria-label={label + " 늘리기"}
            disabled={current >= max}
            onClick={() => change(1)}
          >
            <Plus size={20} aria-hidden />
          </button>
        )}
      </div>
      {invalid && (
        <p role="alert" id={id}>
          {format(min)}~{format(max)}
          {unit} 사이에서 {format(step)}
          {unit} 단위로 입력해 주세요.
        </p>
      )}
    </div>
  )
}

export { NumberField }
