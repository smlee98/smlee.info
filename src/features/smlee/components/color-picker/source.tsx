// Adapted from src/components/ui/color-picker.tsx
"use client"

import { useId, useRef, useState } from "react"
import { Check, ChevronDown } from "lucide-react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import { Input } from "./input"
import { Label } from "./label"
import type { ColorPickerProps } from "./props"

import "./style.css"

export type Color = { h: number; s: number; v: number; a: number }
const clamp = (value: number, max = 100) =>
  Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0
function solid({ h, s, v }: Color) {
  h = Number.isFinite(h) ? ((h % 360) + 360) % 360 : 0
  s = clamp(s * 100)
  v = clamp(v * 100)
  const f = (offset: number) => {
    const k = (offset + h / 60) % 6
    return Math.round(
      255 * (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)))
    )
  }
  return (
    "#" +
    [f(5), f(3), f(1)].map((n) => n.toString(16).padStart(2, "0")).join("")
  )
}
export function compose(color: Color, includeAlpha: boolean) {
  const alpha = clamp(color.a, 1)
  return (
    solid(color) +
    (includeAlpha
      ? Math.round(alpha * 255)
          .toString(16)
          .padStart(2, "0")
      : "")
  ).toUpperCase()
}
export function channels(text: string): Color {
  let raw = text.trim().replace(/^#/, "")
  if (/^[0-9a-f]{3,4}$/i.test(raw))
    raw = Array.from(raw)
      .map((ch) => ch + ch)
      .join("")
  if (!/^(?:[0-9a-f]{6}|[0-9a-f]{8})$/i.test(raw))
    return { h: 0, s: 0, v: 0, a: 1 }
  const [r, g, b, a = 1] = raw.match(/../g)!.map((c) => parseInt(c, 16) / 255)
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    delta = max - min
  const hue = !delta
    ? 0
    : max === r
      ? ((g - b) / delta + 6) % 6
      : max === g
        ? (b - r) / delta + 2
        : (r - g) / delta + 4
  return { h: hue * 60, s: max ? delta / max : 0, v: max, a }
}

export function ColorPicker({
  value,
  onChange,
  swatches,
  alpha = false,
  label,
}: ColorPickerProps) {
  const [open, setOpen] = useState(false),
    [draft, setDraft] = useState(value),
    [code, setCode] = useState(value),
    [color, setColor] = useState(() => channels(value))
  const trigger = useRef<HTMLButtonElement>(null),
    id = useId()
  const valid =
    /^#[\da-f]{6}$/i.test(code) || (alpha && /^#[\da-f]{8}$/i.test(code))
  function update(next: typeof color) {
    setColor(next)
    const hex = compose(next, alpha)
    setDraft(hex)
    setCode(hex)
  }
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect(),
      clamp = (n: number) => Math.min(1, Math.max(0, n))
    update({
      ...color,
      s: clamp((e.clientX - rect.left) / rect.width),
      v: 1 - clamp((e.clientY - rect.top) / rect.height),
    })
  }
  return (
    <div
      className="smlee-color-picker"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) close()
      }}
    >
      <ControlButton
        variant="plain"
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => {
          setCode(value)
          setDraft(value)
          setColor(channels(value))
          setOpen(!open)
        }}
      >
        <span>{label}</span>
        <i style={{ background: value }} />
        {value}
        <ChevronDown size={18} />
      </ControlButton>
      {open && (
        <div id={id} className="smlee-color-picker-editor">
          <div className="smlee-color-picker-samples">
            {[value, draft].map((hex, n) => (
              <div key={n}>
                <i style={{ background: hex }} />
                {n ? "편집 중" : "기존 색"}
              </div>
            ))}
          </div>
          {swatches && (
            <div className="smlee-color-picker-swatches">
              {swatches.map((hex) => (
                <ControlButton
                  variant="plain"
                  key={hex}
                  type="button"
                  aria-label={hex + " 선택"}
                  aria-pressed={hex.toUpperCase() === draft.toUpperCase()}
                  onClick={() => {
                    setCode(hex)
                    setDraft(hex)
                    setColor(channels(hex))
                  }}
                >
                  <i style={{ background: hex }} />
                  {hex.toUpperCase() === draft.toUpperCase() && (
                    <Check size={16} />
                  )}
                </ControlButton>
              ))}
            </div>
          )}
          <div
            className="smlee-color-picker-plane"
            style={{ backgroundColor: "hsl(" + color.h + " 100% 50%)" }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              move(e)
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e)
            }}
          >
            <i
              aria-hidden
              style={{
                left: color.s * 100 + "%",
                top: (1 - color.v) * 100 + "%",
              }}
            />
          </div>
          {(["h", "s", "v", "a"] as const)
            .filter((key) => key !== "a" || alpha)
            .map((key, i) => {
              const max = key === "h" ? 360 : 100,
                val = Math.round(color[key] * (key === "h" ? 1 : 100))
              return (
                <Label key={key}>
                  <span>
                    {["색상", "채도", "밝기", "불투명도"][i]} {val}
                    {key === "h" ? "도" : "%"}
                  </span>
                  <Input
                    type="range"
                    min={0}
                    max={max}
                    value={val}
                    onChange={(e) =>
                      update({
                        ...color,
                        [key]: e.target.valueAsNumber / (key === "h" ? 1 : 100),
                      })
                    }
                  />
                </Label>
              )
            })}
          <Label>
            색상 코드
            <Input
              className="smlee-color-picker-code"
              value={code}
              aria-invalid={!valid}
              onChange={(e) => {
                const next = e.target.value
                setCode(next)
                if (
                  /^#[\da-f]{6}$/i.test(next) ||
                  (alpha && /^#[\da-f]{8}$/i.test(next))
                ) {
                  setColor(channels(next))
                  setDraft(next)
                }
              }}
            />
          </Label>
          {!valid && (
            <p role="alert">
              # 뒤에 16진수 {alpha ? "6자리나 8자리" : "6자리"}를 입력해 주세요.
            </p>
          )}
          <div className="smlee-color-picker-actions">
            <ControlButton variant="plain" type="button" onClick={close}>
              취소
            </ControlButton>
            <ControlButton
              variant="plain"
              type="button"
              disabled={!valid}
              onClick={() => {
                onChange(draft)
                close()
              }}
            >
              적용
            </ControlButton>
          </div>
        </div>
      )}
    </div>
  )
}
