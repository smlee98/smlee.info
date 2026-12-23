"use client"

import { useState } from "react"

import { blue, ColorField } from "@/components/ui/color-picker"

export default function Example() {
  const [value, select] = useState(blue)
  return (
    <div className="w-full max-w-56">
      <ColorField value={value} onValueChange={select} />
    </div>
  )
}
