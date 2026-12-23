"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export type Color = { h: number; s: number; v: number; a: number }
export const blue: Color = { h: 208, s: 94, v: 92, a: 1 }
const clamp = (value: number, max = 100) =>
  Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0
function solid({ h, s, v }: Color) {
  h = Number.isFinite(h) ? ((h % 360) + 360) % 360 : 0
  s = clamp(s)
  v = clamp(v)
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
export function colorHex(color: Color) {
  const alpha = clamp(color.a, 1)
  return (
    solid(color) +
    (alpha < 1
      ? Math.round(alpha * 255)
          .toString(16)
          .padStart(2, "0")
      : "")
  )
}
function parse(text: string): Color | null {
  let raw = text.trim().replace(/^#/, "")
  if (/^[0-9a-f]{3,4}$/i.test(raw))
    raw = Array.from(raw)
      .map((ch) => ch + ch)
      .join("")
  if (!/^(?:[0-9a-f]{6}|[0-9a-f]{8})$/i.test(raw)) return null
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
  return { h: hue * 60, s: max ? (delta / max) * 100 : 0, v: max * 100, a }
}
type ColorProps = { value: Color; onValueChange: (value: Color) => void }
const hatch =
  "conic-gradient(#d4d4d8 25%,white 0 50%,#d4d4d8 0 75%,white 0) 0 0/8px 8px"

export function ColorSwatch({
  value,
  label = value,
}: {
  value: string
  label?: string
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className="inline-grid size-7 place-items-stretch overflow-hidden rounded-full border border-black/10"
      style={{ background: hatch }}
    >
      <span style={{ backgroundColor: value }} />
    </span>
  )
}
export function ColorArea({ value, onValueChange }: ColorProps) {
  function point(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    onValueChange({
      ...value,
      s: Math.round(clamp(((event.clientX - rect.left) / rect.width) * 100)),
      v:
        100 -
        Math.round(clamp(((event.clientY - rect.top) / rect.height) * 100)),
    })
  }
  return (
    <div className="grid gap-2">
      <div
        role="group"
        tabIndex={0}
        aria-label="색상 영역. 좌우 키로 채도, 위아래 키로 밝기를 바꿔요."
        className="relative h-28 touch-none rounded-xl shadow-inner focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{
          backgroundColor: `hsl(${value.h} 100% 50%)`,
          backgroundImage:
            "linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,transparent)",
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          point(e)
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 1
          const ds =
            e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0
          const dv =
            e.key === "ArrowDown" ? -step : e.key === "ArrowUp" ? step : 0
          if (!ds && !dv) return
          e.preventDefault()
          onValueChange({
            ...value,
            s: clamp(value.s + ds),
            v: clamp(value.v + dv),
          })
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e)
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_#0008]"
          style={{ left: value.s + "%", top: 100 - value.v + "%" }}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs">
          채도
          <Input
            type="number"
            min={0}
            max={100}
            value={Math.round(value.s)}
            onChange={(e) =>
              onValueChange({
                ...value,
                s: Math.max(0, Math.min(100, +e.target.value)),
              })
            }
          />
        </label>
        <label className="text-xs">
          밝기
          <Input
            type="number"
            min={0}
            max={100}
            value={Math.round(value.v)}
            onChange={(e) =>
              onValueChange({
                ...value,
                v: Math.max(0, Math.min(100, +e.target.value)),
              })
            }
          />
        </label>
      </div>
    </div>
  )
}
export function ColorSlider({
  value,
  onValueChange,
  channel = "h",
}: ColorProps & { channel?: "h" | "a" }) {
  const hue = channel === "h"
  const color = solid(value)
  return (
    <label className="grid gap-1 text-xs">
      {hue ? "색상" : "투명도"}
      <input
        className="block h-5 w-full cursor-pointer appearance-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow-sm"
        type="range"
        min={0}
        max={hue ? 359 : 100}
        step={1}
        value={hue ? Math.round(value.h) : Math.round(value.a * 100)}
        aria-valuetext={
          hue ? Math.round(value.h) + "도" : Math.round(value.a * 100) + "%"
        }
        style={{
          background: hue
            ? "linear-gradient(to right,red,yellow,lime,cyan,blue,magenta,red)"
            : `linear-gradient(to right,transparent,${color}),${hatch}`,
        }}
        onChange={(e) =>
          onValueChange({
            ...value,
            [channel]: hue ? +e.target.value : +e.target.value / 100,
          })
        }
      />
    </label>
  )
}
export function ColorField({ value, onValueChange }: ColorProps) {
  const hex = colorHex(value)
  const [draft, setDraft] = useState(hex)
  const [editing, setEditing] = useState(false)
  const valid = !!parse(draft)
  return (
    <label className="grid w-full gap-1 text-xs">
      HEX 색상
      <Input
        spellCheck={false}
        maxLength={9}
        value={editing ? draft : hex}
        onFocus={() => {
          setDraft(hex)
          setEditing(true)
        }}
        onBlur={() => setEditing(false)}
        aria-invalid={editing && !valid}
        onChange={(e) => {
          setDraft(e.target.value)
          const result = parse(e.target.value)
          if (result) onValueChange(result)
        }}
      />
    </label>
  )
}
const palette = ["#1585ee", "#7c4fe7", "#299666", "#f5a126", "#e5667a"]
export function ColorSwatchPicker({
  value,
  onValueChange,
  colors = palette,
  label = "색상",
  labels,
  size = "default",
}: {
  value: string
  onValueChange: (value: string) => void
  colors?: readonly string[]
  label?: string
  labels?: Readonly<Record<string, string>>
  size?: "default" | "sm"
}) {
  const name = useId()
  return (
    <fieldset
      data-slot="color-swatch-picker"
      className={
        size === "sm"
          ? "flex min-w-0 items-center gap-2.5 px-1 py-2 sm:gap-3 [&_[role=img]]:size-5"
          : "flex gap-3"
      }
    >
      <legend
        className={size === "sm" ? "sr-only" : "mb-2 text-sm font-medium"}
      >
        {label}
      </legend>
      {colors.map((color) => (
        <label
          key={color}
          title={labels?.[color] ?? color}
          className="relative inline-flex shrink-0 rounded-full transition-shadow has-[:checked]:ring-2 has-[:checked]:ring-foreground has-[:checked]:ring-offset-2 has-[:checked]:ring-offset-background has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 motion-reduce:transition-none dark:ring-1 dark:ring-white/25"
        >
          <input
            type="radio"
            className="absolute -inset-1 size-[calc(100%+8px)] cursor-pointer opacity-0"
            aria-label={labels?.[color] ?? color}
            checked={color === value}
            name={name}
            onChange={() => onValueChange(color)}
          />
          <ColorSwatch value={color} label={labels?.[color]} />
        </label>
      ))}
    </fieldset>
  )
}
export function ColorPicker({ value, onValueChange }: ColorProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline">
          <ColorSwatch value={colorHex(value)} />
          {colorHex(value).toUpperCase()}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="색상 선택"
        collisionPadding={12}
        className="grid max-h-(--radix-popover-content-available-height) w-64 gap-2.5 overflow-y-auto overscroll-contain rounded-[20px]"
      >
        <ColorArea value={value} onValueChange={onValueChange} />
        <ColorSlider value={value} onValueChange={onValueChange} />
        <ColorSlider channel="a" value={value} onValueChange={onValueChange} />
        <ColorField value={value} onValueChange={onValueChange} />
      </PopoverContent>
    </Popover>
  )
}
