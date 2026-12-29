"use client"

import { useState } from "react"

import { blue, ColorArea } from "@/components/ui/color-picker"
import { ColorReadout } from "@/components/sml/color-readout"

export default function Example() {
  const [value, select] = useState(blue)
  return (
    <div className="w-full max-w-56">
      <ColorArea value={value} onValueChange={select} />
      <ColorReadout value={value} />
    </div>
  )
}
