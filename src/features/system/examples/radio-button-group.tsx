"use client"

import { useState } from "react"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function Example() {
  const [cycle, setCycle] = useState("월간")
  return (
    <div className="grid gap-2">
      <RadioGroup
        value={cycle}
        onValueChange={setCycle}
        aria-label="결제 주기"
        name="cycle"
        className="flex gap-1.5"
      >
        {["월간", "연간"].map((item) => (
          <label
            key={item}
            className="flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs has-[[data-state=checked]]:bg-accent"
          >
            <RadioGroupItem value={item} />
            {item}
          </label>
        ))}
      </RadioGroup>
      <output className="text-center text-sm text-muted-foreground tabular-nums">
        {cycle === "월간" ? "월 12,000원" : "월 9,900원"}
      </output>
    </div>
  )
}
