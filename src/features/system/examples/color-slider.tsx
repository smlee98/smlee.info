"use client"

import { useState } from "react"

import {
  blue,
  colorHex,
  ColorSlider,
  ColorSwatch,
} from "@/components/ui/color-picker"

export default function Example() {
  const [value, select] = useState(blue)
  return (
    <div className="w-full max-w-56">
      <div className="grid gap-3">
        <ColorSlider value={value} onValueChange={select} />
        <ColorSlider channel="a" value={value} onValueChange={select} />
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        <ColorSwatch value={colorHex(value)} label="선택한 색상" />
        <output aria-live="off" className="font-mono tabular-nums">
          {colorHex(value).toUpperCase()}
        </output>
      </div>
    </div>
  )
}
