"use client"

import { useState } from "react"

import { blue, ColorPicker } from "@/components/ui/color-picker"

export default function Example() {
  const [value, setValue] = useState(blue)
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-card px-3 py-1.5">
      <span className="text-sm">레이블 색상</span>
      <ColorPicker value={value} onValueChange={setValue} />
    </div>
  )
}
