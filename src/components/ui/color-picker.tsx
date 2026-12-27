"use client"

import { useId, useState } from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"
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
  "conic-gradient(#b6bdc7 25%,white 0 50%,#b6bdc7 0 75%,white 0) 0 0/10px 10px"

// The ink belongs to the swatch, not to the page's light or dark theme.
export function swatchInk(hex: string) {
  const color = parse(hex)
  if (!color) return "#fff"
  const rgb = solid(color)
  const luminance = [1, 3, 5].reduce((sum, index, i) => {
    const channel =
      (parseInt(rgb.slice(index, index + 2), 16) * color.a +
        (1 - color.a) * [218.5, 222, 227][i]) /
      255
    const linear =
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    return sum + linear * [0.2126, 0.7152, 0.0722][i]
  }, 0)
  return luminance > 0.179 ? "#000" : "#fff"
}

export function ColorSwatch({
  value,
  label = value,
  className,
}: {
  value: string
  label?: string
  className?: string
}) {
  return (
    <span
      role="img"
      aria-label={label}
      data-slot="color-swatch"
      className={cn(
        "relative inline-grid size-7 shrink-0 place-items-stretch overflow-hidden rounded-full align-middle after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-black/15 after:ring-inset dark:after:ring-white/20",
        className
      )}
      style={{ background: hatch }}
    >
      <span style={{ backgroundColor: value }} />
    </span>
  )
}

function ColorThumb({
  color,
  x,
  y = 50,
}: {
  color: string
  x: number
  y?: number
}) {
  return (
    <span
      data-slot="color-thumb"
      aria-hidden
      className="pointer-events-none absolute size-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/.56),0_1px_4px_rgb(0_0_0/.24)] forced-colors:outline"
      style={{
        left: clamp(x) + "%",
        top: clamp(y) + "%",
        background:
          color.startsWith("#") && color.length === 9
            ? "linear-gradient(" + color + "," + color + ")," + hatch
            : color,
      }}
    />
  )
}

export function ColorArea({ value, onValueChange }: ColorProps) {
  const hint = useId()
  function point(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const s = Math.round(
      clamp(((event.clientX - rect.left) * 100) / rect.width)
    )
    const v =
      100 - Math.round(clamp(((event.clientY - rect.top) * 100) / rect.height))
    if (value.s !== s || value.v !== v) onValueChange({ ...value, s, v })
  }
  function followPointer(event: React.PointerEvent<HTMLDivElement>) {
    if (
      event.isPrimary &&
      event.currentTarget.hasPointerCapture(event.pointerId)
    )
      point(event)
  }
  const s = Math.round(clamp(value.s))
  const v = Math.round(clamp(value.v))
  return (
    <div className="grid gap-1.5">
      <div className="p-2.5">
        <div
          data-slot="color-area"
          role="group"
          tabIndex={0}
          aria-label="색상 영역"
          aria-describedby={hint}
          className="relative h-28 cursor-crosshair touch-none rounded-xl ring-1 ring-foreground/10 outline-offset-4 select-none ring-inset focus-visible:outline-2 focus-visible:outline-ring"
          style={{
            backgroundColor: "hsl(" + value.h + " 100% 50%)",
            backgroundImage:
              "linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,transparent)",
          }}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            point(event)
          }}
          onPointerMove={followPointer}
          onPointerUp={followPointer}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 10 : 1
            const ds =
              event.key === "ArrowLeft"
                ? -step
                : event.key === "ArrowRight"
                  ? step
                  : 0
            const dv =
              event.key === "ArrowDown"
                ? -step
                : event.key === "ArrowUp"
                  ? step
                  : 0
            if (!ds && !dv) return
            event.preventDefault()
            onValueChange({
              ...value,
              s: clamp(value.s + ds),
              v: clamp(value.v + dv),
            })
          }}
        >
          <ColorThumb x={value.s} y={100 - value.v} color={solid(value)} />
          <span id={hint} className="sr-only">
            채도 {s}%, 밝기 {v}%. 좌우 키로 채도를, 위아래 키로 밝기를 바꿔요.
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {(["s", "v"] as const).map((channel) => (
          <label
            key={channel}
            className="grid min-w-0 gap-1 text-xs font-medium"
          >
            {channel === "s" ? "채도" : "밝기"}
            <Input
              type="number"
              min={0}
              max={100}
              className="h-8 px-2.5 tabular-nums"
              value={channel === "s" ? s : v}
              onChange={(event) =>
                onValueChange({
                  ...value,
                  [channel]: clamp(Number(event.target.value)),
                })
              }
            />
          </label>
        ))}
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
  const max = hue ? 359 : 100
  const current = Math.round(clamp(hue ? value.h : value.a * 100, max))
  const color = solid(value)
  const label = hue ? "색상" : "불투명도"
  return (
    <label className="grid min-w-0 gap-0.5 text-xs font-medium">
      <span className="flex items-center justify-between">
        {label}
        <span
          aria-hidden
          data-slot="color-channel-value"
          className="text-muted-foreground tabular-nums"
        >
          {current}
          {hue ? "°" : "%"}
        </span>
      </span>
      <span className="relative grid h-7 items-center rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring">
        <input
          aria-label={label}
          aria-valuetext={current + (hue ? "도" : "%")}
          type="range"
          min={0}
          max={max}
          value={current}
          step={1}
          dir="ltr"
          className="absolute inset-0 z-1 m-0 size-full cursor-pointer appearance-none rounded-full opacity-0 [&::-moz-range-thumb]:size-4.5 [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:size-4.5 [&::-webkit-slider-thumb]:appearance-none"
          onChange={(event) =>
            onValueChange({
              ...value,
              [channel]: event.target.valueAsNumber / (hue ? 1 : 100),
            })
          }
        />
        <span
          data-slot="color-track"
          aria-hidden
          className="pointer-events-none relative mx-2.25 h-3 rounded-full ring-1 ring-black/10 ring-inset"
          style={{
            background: hue
              ? "linear-gradient(to right,red,yellow,lime,cyan,blue,magenta,red) 0 0/100.279% 100%"
              : "linear-gradient(to right,transparent," + color + ")," + hatch,
          }}
        >
          <ColorThumb
            x={(current * 100) / max}
            color={hue ? "hsl(" + current + " 100% 50%)" : colorHex(value)}
          />
        </span>
      </span>
    </label>
  )
}

// Keep the user's spelling and caret while typing. Only a complete hex code
// can change the controlled color or be committed by a surrounding editor.
function useColorInput({ value, onValueChange }: ColorProps) {
  const hex = colorHex(value)
  const [edit, setEdit] = useState<{ raw: string; basis: string } | null>(null)
  if (edit && edit.basis !== hex) setEdit(null)
  const text = edit?.basis === hex ? edit.raw : hex
  const invalid = !parse(text)
  const reset = () => setEdit(null)
  function change(raw: string) {
    const color = parse(raw)
    setEdit({ raw, basis: color ? colorHex(color) : hex })
    if (color) onValueChange(color)
  }
  return { hex, text, invalid, change, reset }
}

function HexInput({
  state,
  swatch = false,
}: {
  state: ReturnType<typeof useColorInput>
  swatch?: boolean
}) {
  const id = useId()
  return (
    <div className="grid w-full min-w-0 gap-1">
      <label htmlFor={id} className="text-xs font-medium">
        HEX 색상
      </label>
      <div className="relative flex items-center">
        {swatch && (
          <ColorSwatch
            value={state.hex}
            label={"선택한 색상 " + state.hex.toUpperCase()}
            className="pointer-events-none absolute start-2.5 size-5.5"
          />
        )}
        <Input
          id={id}
          dir="ltr"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={state.text}
          className={cn(
            "scroll-my-1 font-mono tabular-nums",
            swatch && "ps-10"
          )}
          aria-invalid={state.invalid}
          aria-describedby={state.invalid ? id + "-error" : undefined}
          onBlur={() => {
            if (!state.invalid) state.reset()
          }}
          onChange={(e) => state.change(e.target.value)}
        />
      </div>
      {state.invalid && (
        <p id={id + "-error"} className="text-xs text-destructive">
          #0084FF처럼 입력해 주세요.
        </p>
      )}
    </div>
  )
}

export function ColorField(props: ColorProps) {
  const input = useColorInput(props)
  return <HexInput state={input} swatch />
}

const defaults: Readonly<Record<string, string>> = {
  "#1585ee": "파랑",
  "#7c4fe7": "보라",
  "#299666": "초록",
  "#f5a126": "주황",
  "#e5667a": "분홍",
}
const palette = Object.keys(defaults)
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
  const compact = size === "sm"
  return (
    <fieldset
      data-slot="color-swatch-picker"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-3",
        compact && "gap-2.5 px-1 py-2 sm:gap-3"
      )}
    >
      <legend className={compact ? "sr-only" : "mb-2 text-sm font-medium"}>
        {label}
      </legend>
      {colors.map((color) => {
        const text = labels?.[color] ?? defaults[color] ?? color
        return (
          <label
            key={color}
            title={text}
            className="relative inline-grid shrink-0 cursor-pointer place-items-center rounded-full outline-offset-[3px] transition-transform duration-(--ui-enter) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--ui-focus,var(--ring))] motion-safe:active:scale-95 motion-reduce:transition-none"
          >
            <input
              type="radio"
              className="absolute -inset-1 z-1 size-[calc(100%+8px)] cursor-pointer opacity-0"
              aria-label={text}
              checked={color === value}
              name={name}
              onChange={() => onValueChange(color)}
            />
            <span aria-hidden className="grid place-items-center">
              <ColorSwatch
                value={color}
                className={compact ? "size-5" : "size-7.5"}
              />
              {value === color && (
                <Check
                  aria-hidden
                  data-slot="swatch-check"
                  strokeWidth={3}
                  style={{ color: swatchInk(color) }}
                  className={cn(
                    "pointer-events-none absolute motion-safe:animate-in motion-safe:duration-(--ui-enter) motion-safe:zoom-in-75 motion-safe:fade-in",
                    compact ? "size-3.5" : "size-4.5"
                  )}
                />
              )}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

function ColorComparison({ before, after }: { before: Color; after: Color }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {[before, after].map((color, i) => {
        const hex = colorHex(color).toUpperCase()
        return (
          <div key={i} className="flex min-w-0 items-center gap-2">
            <span aria-hidden className="inline-flex">
              <ColorSwatch value={hex} className="size-6.5" />
            </span>
            <span className="grid gap-0.5 text-xs">
              <span className="text-muted-foreground">
                {i === 0 ? "기존 색" : "새 색"}
              </span>
              <span
                data-slot="color-comparison"
                className="font-mono text-[11px] font-medium"
              >
                {hex}
              </span>
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function ColorPicker({
  value,
  onValueChange,
  label,
  commitMode = "immediate",
}: ColorProps & { label?: string; commitMode?: "immediate" | "confirm" }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Color | null>(null)
  const confirm = commitMode === "confirm"
  const current = confirm ? (draft ?? value) : value
  const change = confirm ? setDraft : onValueChange
  const code = colorHex(value).toUpperCase()
  const input = useColorInput({ value: current, onValueChange: change })
  function update(color: Color) {
    input.reset()
    change(color)
  }
  function commit() {
    if (!open || !confirm || input.invalid) return
    // Different hues can share the same HEX at zero brightness or saturation.
    if (
      draft &&
      (["h", "s", "v", "a"] as const).some(
        (channel) => draft[channel] !== value[channel]
      )
    )
      onValueChange(draft)
    setOpen(false)
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setDraft(null)
          input.reset()
        }
        setOpen(next)
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="mx-auto max-w-full gap-2 px-3 text-[13px] tabular-nums pointer-coarse:min-h-11"
          aria-label={label ? label + " " + code : code}
        >
          <ColorSwatch value={code} className="size-6" />
          <span className="truncate">{code}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="색상 선택"
        collisionPadding={12}
        className="w-[18.5rem] gap-0 overflow-hidden rounded-[20px] p-0"
      >
        <div className="grid min-h-0 scroll-py-3 grid-cols-[minmax(0,1fr)] gap-2.5 overflow-y-auto overscroll-contain p-4 pt-3">
          <ColorArea value={current} onValueChange={update} />
          <ColorSlider value={current} onValueChange={update} />
          <ColorSlider channel="a" value={current} onValueChange={update} />
          <HexInput state={input} swatch={!confirm} />
          {confirm && <ColorComparison before={value} after={current} />}
        </div>
        {confirm && (
          <div className="flex shrink-0 justify-end gap-1.5 border-t border-border/70 px-3 py-2.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              취소
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={commit}
              disabled={input.invalid}
            >
              적용
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
