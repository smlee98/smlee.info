"use client"

import { useState } from "react"

import { Slider } from "@/components/ui/slider"

export default function Example({
  step = 1,
  disabled = false,
}: { step?: 1 | 2 | 5 | 10; disabled?: boolean } = {}) {
  const [selection, setValues] = useState([20, 68])
  const lower = Math.min(100 - step, Math.round(selection[0] / step) * step)
  const values = [
    lower,
    Math.max(lower + step, Math.round(selection[1] / step) * step),
  ]
  return (
    <div className="grid w-full max-w-56 gap-1.5">
      <div className="flex justify-between text-sm">
        <span className="inline-flex items-center gap-2">
          밝기 범위
          <span
            aria-hidden
            className="flex overflow-hidden rounded-full ring-1 ring-foreground/10"
          >
            {values.map((light, index) => (
              <span
                key={index}
                className="h-4 w-2"
                style={{ backgroundColor: "hsl(213 90% " + light + "%)" }}
              />
            ))}
          </span>
        </span>
        <output className="text-muted-foreground tabular-nums">
          {values.join("–")}%
        </output>
      </div>
      <Slider
        step={step}
        minStepsBetweenThumbs={1}
        formatValueText={(value) => value + "%"}
        disabled={disabled}
        value={values}
        onValueChange={setValues}
        labels={["최소 밝기", "최대 밝기"]}
      />
    </div>
  )
}
