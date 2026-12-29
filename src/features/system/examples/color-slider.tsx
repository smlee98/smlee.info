"use client"

import { useState } from "react"

import { blue, ColorSlider } from "@/components/ui/color-picker"
import { ColorReadout } from "@/components/sml/color-readout"

export default function Example() {
  const [value, select] = useState(blue)
  return (
    <div className="w-full max-w-56">
      <div className="grid gap-3">
        <ColorSlider value={value} onValueChange={select} />
        <ColorSlider channel="a" value={value} onValueChange={select} />
      </div>
      <ColorReadout value={value} />
    </div>
  )
}
