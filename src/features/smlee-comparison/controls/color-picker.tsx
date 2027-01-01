"use client"

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react"
import { Check, ChevronDown } from "lucide-react"

import { Button } from "./button"
import styles from "./color-picker.module.css"
import { Input } from "./input"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { Slider } from "./slider"

type Color = { hex: string; alpha: number }
type HSV = { h: number; s: number; v: number }
const choices = [
  ["파랑", "#0084FF"],
  ["초록", "#008459"],
  ["노랑", "#FFB800"],
  ["빨강", "#DB3241"],
]
const validHex = /^#[0-9a-f]{6}$/i
const clamp = (n: number) => Math.max(0, Math.min(100, n))

function revealError(message: HTMLSpanElement | null) {
  message?.scrollIntoView({ block: "nearest" })
}

function toHsv(hex: string, hue = 0): HSV {
  const [r, g, b] = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255
  )
  const max = Math.max(r, g, b),
    d = max - Math.min(r, g, b)
  const sector =
    max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return {
    h: d ? (sector * 60 + 360) % 360 : hue,
    s: max ? (100 * d) / max : 0,
    v: max * 100,
  }
}
function toHex({ h, s, v }: HSV) {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round(
      ((255 * v) / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)))
    )
      .toString(16)
      .padStart(2, "0")
  }
  return ("#" + channel(5) + channel(3) + channel(1)).toUpperCase()
}
function Swatch({ color }: { color: Color }) {
  return (
    <span className={styles.swatch} aria-hidden>
      <span
        style={{ backgroundColor: color.hex, opacity: color.alpha / 100 }}
      />
    </span>
  )
}

function ColorArea({
  hsv,
  onChange,
}: {
  hsv: HSV
  onChange: (next: HSV) => void
}) {
  const start = useRef<HSV | null>(null)
  function move(event: PointerEvent<HTMLDivElement>) {
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect()
    onChange({
      ...hsv,
      s: clamp(((event.clientX - left) / width) * 100),
      v: clamp(((top + height - event.clientY) / height) * 100),
    })
  }
  return (
    <div
      className={styles.area}
      role="slider"
      tabIndex={0}
      aria-label="채도와 밝기"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(hsv.s)}
      aria-valuetext={
        "채도 " + Math.round(hsv.s) + "%, 밝기 " + Math.round(hsv.v) + "%"
      }
      style={{ backgroundColor: "hsl(" + hsv.h + " 100% 50%)" }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        event.preventDefault()
        event.currentTarget.focus({ preventScroll: true })
        event.currentTarget.setPointerCapture(event.pointerId)
        start.current = hsv
        move(event)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event)
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          move(event)
          start.current = null
        }
      }}
      onPointerCancel={() => {
        if (start.current) onChange(start.current)
        start.current = null
      }}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 10 : 1
        const delta = {
          ArrowLeft: [-step, 0],
          ArrowRight: [step, 0],
          ArrowUp: [0, step],
          ArrowDown: [0, -step],
        }[event.key]
        if (!delta && event.key !== "Home" && event.key !== "End") return
        event.preventDefault()
        onChange({
          ...hsv,
          s: delta ? clamp(hsv.s + delta[0]) : event.key === "Home" ? 0 : 100,
          v: delta ? clamp(hsv.v + delta[1]) : hsv.v,
        })
      }}
    >
      <span
        aria-hidden
        className={styles.thumb}
        style={{
          left: hsv.s + "%",
          top: 100 - hsv.v + "%",
          backgroundColor: toHex(hsv),
        }}
      />
    </div>
  )
}

export function ColorPicker({
  value,
  onChange,
  mode = "color",
}: {
  value: Color
  onChange: (value: Color) => void
  mode?: "color" | "code" | "opacity"
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)
  const [previousValue, setPreviousValue] = useState(value)
  const [hsv, setHsv] = useState(() => toHsv(value.hex))
  const [code, setCode] = useState(value.hex)
  const composing = useRef(false)
  const staged = mode === "opacity"
  const current = staged ? draft : value
  const valid = validHex.test(code)
  if (previousValue.hex !== value.hex || previousValue.alpha !== value.alpha) {
    setPreviousValue(value)
    setDraft(value)
    if (code.toUpperCase() !== value.hex) setCode(value.hex)
    setHsv((previous) =>
      toHex(previous) === value.hex ? previous : toHsv(value.hex, previous.h)
    )
  }
  function change(next: Color) {
    setDraft(next)
    if (!staged) onChange(next)
  }
  function pick(next: HSV) {
    const hex = toHex(next)
    setHsv(next)
    setCode(hex)
    change({ ...current, hex })
  }
  function type(text: string) {
    setCode(text)
    if (composing.current || !validHex.test(text)) return
    const hex = text.toUpperCase()
    setHsv(toHsv(hex, hsv.h))
    change({ ...current, hex })
  }
  function show(next: boolean) {
    setOpen(next)
    setDraft(value)
    setCode(value.hex)
    setHsv((previous) =>
      toHex(previous) === value.hex ? previous : toHsv(value.hex, previous.h)
    )
  }
  return (
    <Popover open={open} onOpenChange={show}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="tool"
          className={styles.trigger}
          aria-label={
            "색상 선택 " +
            value.hex +
            (staged ? " 불투명도 " + value.alpha + "%" : "")
          }
        >
          <Swatch color={value} />
          <span>
            {value.hex}
            {staged && " · " + value.alpha + "%"}
          </span>
          <ChevronDown size={16} aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="색상 선택기"
        className={styles.panel}
        onEscapeKeyDown={(event) => {
          if (composing.current) event.preventDefault()
        }}
      >
        <div className={styles.controls}>
          <div className={styles.palette} role="group" aria-label="색상 표본">
            {choices.map(([name, hex]) => (
              <Button
                type="button"
                variant="tool"
                key={hex}
                aria-label={name}
                aria-pressed={hex === current.hex}
                onClick={() => type(hex)}
              >
                <span style={{ backgroundColor: hex }}>
                  {hex === current.hex && <Check size={20} aria-hidden />}
                </span>
              </Button>
            ))}
          </div>
          {mode !== "code" && (
            <>
              <ColorArea hsv={hsv} onChange={pick} />
              <Slider
                className={styles.hue}
                aria-label="색상"
                aria-valuetext={Math.round(hsv.h) + "도"}
                min={0}
                max={360}
                value={[Math.round(hsv.h)]}
                onValueChange={([h]) => pick({ ...hsv, h })}
              />
            </>
          )}
          {staged && (
            <>
              <div className={styles.opacity}>
                <span>불투명도</span>
                <output>{draft.alpha}%</output>
              </div>
              <Slider
                className={styles.alpha}
                style={{ "--color": draft.hex } as CSSProperties}
                aria-label="불투명도"
                aria-valuetext={draft.alpha + "%"}
                value={[draft.alpha]}
                onValueChange={([alpha]) => setDraft({ ...draft, alpha })}
              />
            </>
          )}
          <div className={styles.code}>
            <label htmlFor={id}>색상 코드</label>
            <div>
              <Swatch color={current} />
              <Input
                id={id}
                value={code}
                aria-invalid={!valid}
                aria-describedby={!valid ? id + "-error" : undefined}
                autoComplete="off"
                spellCheck={false}
                onCompositionStart={() => {
                  composing.current = true
                }}
                onCompositionEnd={(event) => {
                  composing.current = false
                  type(event.currentTarget.value)
                }}
                onChange={(event) => type(event.target.value)}
                onBlur={() => {
                  if (valid) setCode(code.toUpperCase())
                }}
              />
            </div>
            {!valid && (
              <span ref={revealError} role="alert" id={id + "-error"}>
                # 뒤에 16진수 6자리를 입력해 주세요.
              </span>
            )}
          </div>
        </div>
        {staged && (
          <div className={styles.actions}>
            <Button
              type="button"
              variant="weak"
              color="dark"
              size="md"
              onClick={() => show(false)}
            >
              취소
            </Button>
            <Button
              type="button"
              variant="fill"
              color="dark"
              size="md"
              disabled={!valid}
              onClick={() => {
                onChange(draft)
                show(false)
              }}
            >
              적용
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
