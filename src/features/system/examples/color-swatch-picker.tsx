"use client"

import { useState } from "react"

import { ColorSwatchPicker } from "@/components/ui/color-picker"

function swatchText(hex: string) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const luminance = channels.reduce(
    (total, channel, i) =>
      total +
      (channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4) *
        [0.2126, 0.7152, 0.0722][i],
    0
  )
  return luminance > 0.179 ? "#000" : "#fff"
}

export default function Example() {
  const [value, select] = useState("#1585ee")
  return (
    <div className="grid justify-items-center gap-4">
      <ColorSwatchPicker value={value} onValueChange={select} />
      <span
        data-preview-color
        className="inline-flex h-10 items-center rounded-[var(--ui-radius-control,10px)] px-4 text-sm font-semibold"
        style={{ backgroundColor: value, color: swatchText(value) }}
      >
        미리보기
      </span>
    </div>
  )
}
