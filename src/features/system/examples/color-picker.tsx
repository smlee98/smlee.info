"use client"

import { useState } from "react"

import { blue, ColorPicker } from "@/components/ui/color-picker"

export default function Example() {
  const [value, select] = useState(blue)
  return <ColorPicker value={value} onValueChange={select} />
}
