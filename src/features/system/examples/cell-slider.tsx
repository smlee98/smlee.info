"use client"

import { useState } from "react"

import { Slider } from "@/components/ui/slider"

export default function Example() {
  const [value, setValue] = useState([55])
  return (
    <div className="flex w-full max-w-64 items-center gap-2.5 rounded-xl border bg-card px-3 py-1 text-sm">
      <span className="shrink-0">완성도</span>
      <Slider labels={["완성도"]} value={value} onValueChange={setValue} />
      <output className="w-9 shrink-0 text-right tabular-nums">
        {value[0]}%
      </output>
    </div>
  )
}
