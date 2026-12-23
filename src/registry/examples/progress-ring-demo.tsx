"use client"

import { useState } from "react"

import { ProgressRing } from "@/registry/transformed/components/progress-ring"

export default function ProgressRingDemo() {
  const [value, setValue] = useState(68)

  return (
    <div className="flex flex-col items-center gap-4">
      <ProgressRing value={value} />
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        진행률
        <input
          className="accent-blue-600"
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(event) => setValue(Number(event.currentTarget.value))}
        />
      </label>
    </div>
  )
}
