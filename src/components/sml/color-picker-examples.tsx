"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  blue,
  ColorArea,
  ColorField,
  colorHex,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorSwatchPicker,
  swatchInk,
  type Color,
} from "@/components/ui/color-picker"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { PropertyTable } from "@/components/ui/table"
import { ColorReadout } from "@/components/sml/color-readout"

function Sample({ color }: { color: string }) {
  return (
    <div
      className="grid min-h-16 place-items-center rounded-2xl px-4 text-lg font-semibold"
      style={{ backgroundColor: color, color: swatchInk(color) }}
    >
      오늘의 기록
    </div>
  )
}
export function ColorExample() {
  const [value, select] = useState(blue)
  const [palette, setPalette] = useState<Color[]>([])
  return (
    <div className="grid justify-items-center gap-2">
      <Sample color={colorHex(value)} />
      <ColorPicker commitMode="confirm" value={value} onValueChange={select} />
      <div className="flex items-center gap-1">
        {palette.map((color) => (
          <Button
            key={colorHex(color)}
            aria-label={colorHex(color) + " 색상 선택"}
            variant="ghost"
            size="icon"
            onClick={() => select(color)}
          >
            <ColorSwatch value={colorHex(color)} />
          </Button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          disabled={palette.some(
            (color) => colorHex(color) === colorHex(value)
          )}
          onClick={() => setPalette((prev) => [...prev.slice(-3), value])}
        >
          견본에 저장
        </Button>
      </div>
    </div>
  )
}

export function AreaExample() {
  const [value, select] = useState(blue)
  return (
    <div className="w-full max-w-64">
      <div className="group relative">
        <ColorArea value={value} onValueChange={select} />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 opacity-0 group-has-[[data-slot=color-area]:active]:opacity-100"
        >
          <ColorSwatch value={colorHex(value)} className="size-9" />
        </span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        <span
          className="size-10 rounded-xl"
          style={{ background: colorHex(value) }}
        />
        <ColorReadout value={value} />
      </div>
    </div>
  )
}

export function HexExample() {
  const [value, select] = useState(blue)
  return (
    <div className="w-full max-w-64">
      <Sample color={colorHex(value)} />
      <ColorField value={value} onValueChange={select} />
    </div>
  )
}

export function ChannelsExample() {
  const [value, select] = useState(blue)
  return (
    <div className="w-full max-w-64">
      <Sample color={colorHex(value)} />
      <div className="mt-3 grid gap-3">
        <ColorSlider value={value} onValueChange={select} />
        <ColorSlider channel="a" value={value} onValueChange={select} />
      </div>
      <ColorReadout value={value} />
    </div>
  )
}

export function SwatchExample() {
  const [selected, setSelected] = useState("#076CEA")
  return (
    <div className="grid w-full max-w-64 grid-cols-2 gap-x-4 gap-y-3">
      <div className="col-span-2">
        <Sample color={selected} />
      </div>
      {["#076CEA", "#FFFFFF"].map((base, index) =>
        [base, base + "99"].map((value, alpha) => (
          <button
            type="button"
            key={value}
            aria-pressed={selected === value}
            onClick={() => setSelected(value)}
            className="grid justify-items-center gap-1 rounded-xl p-2 focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-muted"
          >
            <ColorSwatch
              value={value}
              className="mb-0.5 size-10"
              label={
                (alpha ? "반투명 " : "불투명 ") + (index ? "흰색" : "파랑")
              }
            />
            <span className="text-xs font-medium">
              {alpha ? "60%" : "100%"}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {value}
            </span>
          </button>
        ))
      )}
    </div>
  )
}

export function PaletteExample() {
  const [value, select] = useState("#1585ee")
  const ink = swatchInk(value)
  const style = { backgroundColor: value, color: ink }
  return (
    <div className="grid justify-items-center gap-4">
      <Sample color={value} />
      <ColorSwatchPicker value={value} onValueChange={select} />
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            data-preview-color
            style={style}
          >
            미리보기
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label="색 조합 미리보기" className="w-56 gap-3">
          <p className="rounded-xl p-3 text-lg font-semibold" style={style}>
            오늘의 기록
          </p>
          <dl className="grid grid-cols-[1fr_auto] gap-1 text-xs">
            <dt className="text-muted-foreground">배경색</dt>
            <dd className="font-mono">{value.toUpperCase()}</dd>
            <dt className="text-muted-foreground">글자색</dt>
            <dd>{ink === "#fff" ? "흰색" : "검정"}</dd>
          </dl>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export function CellColorExample() {
  const [colors, setColors] = useState([blue, { h: 262, s: 68, v: 83, a: 1 }])
  return (
    <PropertyTable
      subject="팀"
      property="레이블 색상"
      rows={["디자인", "개발"].map((label, i) => ({
        label,
        control: (
          <div className="grid gap-1">
            <span
              className="rounded-lg px-2 py-1 text-center text-[13px]"
              style={{
                background: colorHex(colors[i]),
                color: swatchInk(colorHex(colors[i])),
              }}
            >
              {label}팀
            </span>
            <ColorPicker
              label={label + " 레이블 색상"}
              value={colors[i]}
              onValueChange={(next) =>
                setColors((prev) =>
                  prev.map((color, row) => (row === i ? next : color))
                )
              }
            />
          </div>
        ),
      }))}
    />
  )
}
